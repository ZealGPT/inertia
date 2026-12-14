import {
  type Errors,
  type ErrorValue,
  type FormDataErrors,
  type FormDataKeys,
  type FormDataValues,
  type Progress,
  router,
  type UrlMethodPair,
  type UseFormTransformCallback,
  UseFormUtils,
  type UseFormWithPrecognitionArguments,
} from "@inertiajs/core";
import { cloneDeep, isEqual } from "es-toolkit";
import { get, has, set } from "es-toolkit/compat";
import {
  createValidator,
  type NamedInputEvent,
  resolveName,
  toSimpleValidationErrors,
  type ValidationConfig,
  type Validator,
} from "laravel-precognition";
import {
  createStore,
  getOwner,
  onCleanup,
  reconcile,
  type Store,
} from "solid-js";
import { config } from ".";
import { createCell } from "./reactive";

export type SetDataByObject<TForm> = (data: Partial<TForm>) => void;
export type SetDataByMethod<TForm> = (
  data: (previousData: TForm) => TForm,
) => void;
export type SetDataByKeyValuePair<TForm> = <K extends FormDataKeys<TForm>>(
  key: K,
  value: FormDataValues<TForm, K>,
) => void;
export type SetDataAction<TForm extends Record<any, any>> =
  SetDataByObject<TForm> &
    SetDataByMethod<TForm> &
    SetDataByKeyValuePair<TForm>;

type PrecognitionValidationConfig<TKeys> = ValidationConfig & {
  only?: TKeys[] | Iterable<TKeys> | ArrayLike<TKeys>;
};

/**
 * The form object is reactive through getters: read `form.processing`, `form.errors.name`
 * or `form.data.name` where the value is used (JSX, memos, effects) and don't destructure it.
 */
export interface FormStateProps<TForm extends object> {
  /** A read-only store. Write through `setData()`. */
  readonly data: Store<TForm>;
  readonly isDirty: boolean;
  readonly errors: FormDataErrors<TForm>;
  readonly hasErrors: boolean;
  readonly processing: boolean;
  readonly progress: Progress | null;
  readonly wasSuccessful: boolean;
  readonly recentlySuccessful: boolean;
  setData: SetDataAction<TForm>;
  transform: (callback: UseFormTransformCallback<TForm>) => void;
  setDefaults: {
    (): void;
    <T extends FormDataKeys<TForm>>(
      field: T,
      value: FormDataValues<TForm, T>,
    ): void;
    (fields: Partial<TForm>): void;
  };
  reset: <K extends FormDataKeys<TForm>>(...fields: K[]) => void;
  clearErrors: <K extends FormDataKeys<TForm>>(...fields: K[]) => void;
  resetAndClearErrors: <K extends FormDataKeys<TForm>>(...fields: K[]) => void;
  setError: {
    <K extends FormDataKeys<TForm>>(field: K, value: ErrorValue): void;
    (errors: FormDataErrors<TForm>): void;
  };
  withPrecognition: (
    ...args: UseFormWithPrecognitionArguments
  ) => FormStateWithPrecognition<TForm>;
}

export interface FormStateValidationProps<TForm extends object> {
  invalid: <K extends FormDataKeys<TForm>>(field: K) => boolean;
  setValidationTimeout: (duration: number) => FormStateWithPrecognition<TForm>;
  touch: <K extends FormDataKeys<TForm>>(
    field: K | NamedInputEvent | Array<K>,
    ...fields: K[]
  ) => FormStateWithPrecognition<TForm>;
  touched: <K extends FormDataKeys<TForm>>(field?: K) => boolean;
  valid: <K extends FormDataKeys<TForm>>(field: K) => boolean;
  validate: <K extends FormDataKeys<TForm>>(
    field?: K | NamedInputEvent | PrecognitionValidationConfig<K>,
    config?: PrecognitionValidationConfig<K>,
  ) => FormStateWithPrecognition<TForm>;
  validateFiles: () => FormStateWithPrecognition<TForm>;
  readonly validating: boolean;
  validator: () => Validator;
  withAllErrors: () => FormStateWithPrecognition<TForm>;
  withoutFileValidation: () => FormStateWithPrecognition<TForm>;
  setErrors: (
    errors: FormDataErrors<TForm>,
  ) => FormStateWithPrecognition<TForm>;
  forgetError: <K extends FormDataKeys<TForm> | NamedInputEvent>(
    field: K,
  ) => FormStateWithPrecognition<TForm>;
}

export type FormState<TForm extends object> = FormStateProps<TForm>;
export type FormStateWithPrecognition<TForm extends object> =
  FormStateProps<TForm> & FormStateValidationProps<TForm>;

export interface UseFormStateOptions<TForm extends object> {
  data: TForm | (() => TForm);
  rememberKey?: string | null;
  precognitionEndpoint?: (() => UrlMethodPair) | null;
}

export interface UseFormStateReturn<TForm extends object> {
  form: FormState<TForm>;
  /** The latest data, available right after `setData()` without waiting for Solid to flush. */
  getData: () => TForm;
  setDefaults: (defaults: TForm) => void;
  getTransform: () => UseFormTransformCallback<TForm>;
  getPrecognitionEndpoint: () => (() => UrlMethodPair) | null;
  setProcessing: (processing: boolean) => void;
  setProgress: (progress: Progress | null) => void;
  markAsSuccessful: () => void;
  clearErrors: (...fields: string[]) => void;
  setError: (
    fieldOrFields: FormDataKeys<TForm> | FormDataErrors<TForm>,
    maybeValue?: ErrorValue,
  ) => void;
  wasDefaultsCalledInOnSuccess: () => boolean;
  resetDefaultsCalledInOnSuccess: () => void;
  setRememberExcludeKeys: (keys: FormDataKeys<TForm>[]) => void;
  resetBeforeSubmit: () => void;
  finishProcessing: () => void;
  withAllErrors: { enabled: () => boolean; enable: () => void };
  /** Adds reactive getters and methods to the form object. */
  extend: (properties: PropertyDescriptorMap) => void;
}

export default function useFormState<TForm extends object>(
  options: UseFormStateOptions<TForm>,
): UseFormStateReturn<TForm> {
  const { data: dataOption, rememberKey } = options;

  const isDataFunction = typeof dataOption === "function";
  const resolveData = () =>
    isDataFunction ? (dataOption as () => TForm)() : dataOption;

  const dataRememberKey = rememberKey ? `${rememberKey}:data` : null;
  const errorsRememberKey = rememberKey ? `${rememberKey}:errors` : null;

  const restoredData = dataRememberKey
    ? (router.restore(dataRememberKey) as TForm | undefined)
    : undefined;
  const restoredErrors = errorsRememberKey
    ? (router.restore(errorsRememberKey) as FormDataErrors<TForm> | undefined)
    : undefined;

  const initialData = cloneDeep(resolveData());

  // Solid only applies writes on the next flush, while the form API has to read its own
  // writes right away (`setData()` followed by `post()`). The plain objects below are the
  // source of truth, the store and the signals mirror them for rendering.
  let defaults = cloneDeep(initialData);
  let currentData =
    restoredData !== undefined
      ? cloneDeep({ ...initialData, ...restoredData })
      : cloneDeep(initialData);

  const [data, setDataStore] = createStore<TForm>(
    cloneDeep(currentData) as any,
  );
  const isDirty = createCell(!isEqual(currentData, defaults));
  const errors = createCell((restoredErrors ?? {}) as FormDataErrors<TForm>);
  const processing = createCell(false);
  const progress = createCell<Progress | null>(null);
  const wasSuccessful = createCell(false);
  const recentlySuccessful = createCell(false);
  const validating = createCell(false);
  const touchedFields = createCell<string[]>([]);
  const validFields = createCell<string[]>([]);

  let transform: UseFormTransformCallback<TForm> = (data) => data;
  let precognitionEndpoint = options.precognitionEndpoint ?? null;
  let validator: Validator | null = null;
  let withAllErrors: boolean | null = null;
  let recentlySuccessfulTimeoutId: ReturnType<typeof setTimeout> | undefined;
  let defaultsCalledInOnSuccess = false;
  let rememberExcludeKeys: FormDataKeys<TForm>[] = [];

  const withAllErrorsEnabled = () =>
    withAllErrors ?? config.get("form.withAllErrors");

  const rememberData = () => {
    if (!dataRememberKey) {
      return;
    }

    if (rememberExcludeKeys.length > 0) {
      const filtered = { ...currentData } as Record<string, unknown>;
      rememberExcludeKeys.forEach((key) => delete filtered[key as string]);
      router.remember(filtered, dataRememberKey);
    } else {
      router.remember(currentData, dataRememberKey);
    }
  };

  const syncDirty = () => isDirty.set(!isEqual(currentData, defaults));

  const commitData = (next: TForm) => {
    currentData = next;

    // The store reconciles in place, so bindings to fields that did not change (and the
    // rows of a `<For>` over an array field) are left alone
    setDataStore((state) => {
      reconcile(cloneDeep(next), null)(state);
    });

    syncDirty();
    rememberData();
  };

  const commitDefaults = (next: TForm) => {
    defaults = next;
    syncDirty();
  };

  const commitErrors = (next: FormDataErrors<TForm>) => {
    errors.set(next);

    if (errorsRememberKey) {
      router.remember(next, errorsRememberKey);
    }
  };

  const setData = (
    keyOrData: FormDataKeys<TForm> | Function | Partial<TForm>,
    maybeValue?: unknown,
  ) => {
    if (typeof keyOrData === "string") {
      commitData(set(cloneDeep(currentData), keyOrData, maybeValue));
    } else if (typeof keyOrData === "function") {
      commitData(keyOrData(currentData));
    } else {
      commitData(keyOrData as TForm);
    }
  };

  const setDefaults = (
    fieldOrFields?: FormDataKeys<TForm> | Partial<TForm>,
    maybeValue?: unknown,
  ) => {
    if (isDataFunction) {
      throw new Error(
        "You cannot call `defaults()` when using a function to define your form data.",
      );
    }

    defaultsCalledInOnSuccess = true;

    if (typeof fieldOrFields === "undefined") {
      commitDefaults(cloneDeep(currentData));
    } else {
      commitDefaults(
        typeof fieldOrFields === "string"
          ? set(cloneDeep(defaults), fieldOrFields, maybeValue)
          : Object.assign(cloneDeep(defaults), fieldOrFields),
      );
    }

    validator?.defaults(defaults as Record<string, unknown>);
  };

  const reset = (...fields: string[]) => {
    const clonedData = cloneDeep(isDataFunction ? resolveData() : defaults);
    const keys = (fields as Array<FormDataKeys<TForm>>).filter((key) =>
      has(clonedData, key),
    );

    if (fields.length === 0) {
      if (isDataFunction) {
        defaults = cloneDeep(clonedData);
      }

      commitData(clonedData);
    } else {
      if (isDataFunction) {
        const newDefaults = cloneDeep(defaults);
        keys.forEach((key) => set(newDefaults, key, get(clonedData, key)));
        defaults = newDefaults;
      }

      commitData(
        keys.reduce(
          (carry, key) => set(carry, key, get(clonedData, key)),
          cloneDeep(currentData),
        ),
      );
    }

    validator?.reset(...fields);
  };

  const setError = (
    fieldOrFields: FormDataKeys<TForm> | FormDataErrors<TForm>,
    maybeValue?: ErrorValue,
  ) => {
    const newErrors = {
      ...errors.peek(),
      ...(typeof fieldOrFields === "string"
        ? { [fieldOrFields]: maybeValue }
        : fieldOrFields),
    } as FormDataErrors<TForm>;

    commitErrors(newErrors);
    validator?.setErrors(newErrors as Errors);
  };

  const clearErrors = (...fields: string[]) => {
    const current = errors.peek() as Errors;

    commitErrors(
      Object.keys(current).reduce(
        (carry, field) => ({
          ...carry,
          ...(fields.length > 0 && !fields.includes(field)
            ? { [field]: current[field] }
            : {}),
        }),
        {},
      ) as FormDataErrors<TForm>,
    );

    if (validator) {
      if (fields.length === 0) {
        validator.setErrors({});
      } else {
        fields.forEach(validator.forgetError);
      }
    }
  };

  const resetAndClearErrors = (...fields: string[]) => {
    reset(...fields);
    clearErrors(...fields);
  };

  const markAsSuccessful = () => {
    clearErrors();
    wasSuccessful.set(true);
    recentlySuccessful.set(true);

    recentlySuccessfulTimeoutId = setTimeout(
      () => recentlySuccessful.set(false),
      config.get("form.recentlySuccessfulDuration"),
    );
  };

  const resetBeforeSubmit = () => {
    wasSuccessful.set(false);
    recentlySuccessful.set(false);
    clearTimeout(recentlySuccessfulTimeoutId);
  };

  const finishProcessing = () => {
    processing.set(false);
    progress.set(null);
  };

  if (getOwner()) {
    onCleanup(() => clearTimeout(recentlySuccessfulTimeoutId));
  }

  const form = {
    get data() {
      return data;
    },
    get isDirty() {
      return isDirty();
    },
    get errors() {
      return errors();
    },
    get hasErrors() {
      return Object.keys(errors()).length > 0;
    },
    get processing() {
      return processing();
    },
    get progress() {
      return progress();
    },
    get wasSuccessful() {
      return wasSuccessful();
    },
    get recentlySuccessful() {
      return recentlySuccessful();
    },
    setData,
    transform: (callback: UseFormTransformCallback<TForm>) => {
      transform = callback;
    },
    setDefaults,
    reset,
    setError,
    clearErrors,
    resetAndClearErrors,
  } as unknown as FormState<TForm>;

  const tap = <T>(value: T, callback: (value: T) => unknown): T => {
    callback(value);
    return value;
  };

  const withPrecognition = (
    ...args: UseFormWithPrecognitionArguments
  ): FormStateWithPrecognition<TForm> => {
    precognitionEndpoint = UseFormUtils.createWayfinderCallback(...args);

    const precognitiveForm = form as FormStateWithPrecognition<TForm>;

    if (validator) {
      return precognitiveForm;
    }

    const newValidator = createValidator(
      (client) => {
        const { method, url } = precognitionEndpoint!();
        const transformedData = cloneDeep(transform(currentData)) as Record<
          string,
          unknown
        >;

        return client[method](url, transformedData);
      },
      cloneDeep(defaults as Record<string, unknown>),
    );

    validator = newValidator;

    newValidator
      .on("validatingChanged", () => validating.set(newValidator.validating()))
      .on("validatedChanged", () => validFields.set(newValidator.valid()))
      .on("touchedChanged", () => touchedFields.set(newValidator.touched()))
      .on("errorsChanged", () => {
        const validationErrors = withAllErrorsEnabled()
          ? newValidator.errors()
          : toSimpleValidationErrors(newValidator.errors());

        commitErrors(validationErrors as FormDataErrors<TForm>);
        validFields.set(newValidator.valid());
      });

    Object.defineProperties(form, {
      validating: {
        get: () => validating(),
        enumerable: true,
        configurable: true,
      },
    });

    Object.assign(form, {
      validator: () => validator!,
      valid: (field: string) => validFields().includes(field),
      invalid: (field: string) => field in errors(),
      touched: (field?: string) =>
        typeof field === "string"
          ? touchedFields().includes(field)
          : touchedFields().length > 0,
      withoutFileValidation: () =>
        tap(precognitiveForm, () => validator?.withoutFileValidation()),
      touch: (
        field:
          | FormDataKeys<TForm>
          | NamedInputEvent
          | Array<FormDataKeys<TForm>>,
        ...fields: FormDataKeys<TForm>[]
      ) => {
        if (Array.isArray(field)) {
          validator?.touch(field);
        } else if (typeof field === "string") {
          validator?.touch([field, ...fields]);
        } else {
          validator?.touch(field);
        }

        return precognitiveForm;
      },
      withAllErrors: () => tap(precognitiveForm, () => (withAllErrors = true)),
      setValidationTimeout: (duration: number) =>
        tap(precognitiveForm, () => validator?.setTimeout(duration)),
      validateFiles: () =>
        tap(precognitiveForm, () => validator?.validateFiles()),
      validate: (
        field?: string | NamedInputEvent | ValidationConfig,
        config?: ValidationConfig,
      ) => {
        if (typeof field === "object" && !("target" in field)) {
          config = field;
          field = undefined;
        }

        if (field === undefined) {
          validator!.validate(config);
        } else {
          const fieldName = resolveName(field);
          const transformedData = transform(currentData) as Record<
            string,
            unknown
          >;

          validator!.validate(
            fieldName,
            get(transformedData, fieldName),
            config,
          );
        }

        return precognitiveForm;
      },
      setErrors: (errors: FormDataErrors<TForm>) =>
        tap(precognitiveForm, () => setError(errors)),
      forgetError: (field: FormDataKeys<TForm> | NamedInputEvent) =>
        tap(precognitiveForm, () =>
          clearErrors(resolveName(field as string | NamedInputEvent)),
        ),
    });

    return precognitiveForm;
  };

  form.withPrecognition = withPrecognition;

  if (precognitionEndpoint) {
    form.withPrecognition(precognitionEndpoint);
  }

  return {
    form,
    getData: () => currentData,
    setDefaults: commitDefaults,
    getTransform: () => transform,
    getPrecognitionEndpoint: () => precognitionEndpoint,
    setProcessing: processing.set,
    setProgress: progress.set,
    markAsSuccessful,
    clearErrors,
    setError,
    wasDefaultsCalledInOnSuccess: () => defaultsCalledInOnSuccess,
    resetDefaultsCalledInOnSuccess: () => {
      defaultsCalledInOnSuccess = false;
    },
    setRememberExcludeKeys: (keys) => {
      rememberExcludeKeys = keys;
      rememberData();
    },
    resetBeforeSubmit,
    finishProcessing,
    withAllErrors: {
      enabled: withAllErrorsEnabled,
      enable: () => {
        withAllErrors = true;
      },
    },
    extend: (properties) => Object.defineProperties(form, properties),
  };
}
