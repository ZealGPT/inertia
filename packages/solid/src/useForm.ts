import {
  type CancelToken,
  ErrorValue,
  FormDataErrors,
  FormDataKeys,
  FormDataType,
  FormDataValues,
  Method,
  OptimisticCallback,
  Progress,
  RequestPayload,
  router,
  UrlMethodPair,
  UseFormArguments,
  UseFormSubmitArguments,
  UseFormSubmitOptions,
  UseFormTransformCallback,
  UseFormUtils,
  UseFormWithPrecognitionArguments,
  VisitOptions,
} from "@inertiajs/core";
import { cloneDeep } from "es-toolkit";
import type {
  NamedInputEvent,
  PrecognitionPath,
  ValidationConfig,
  Validator,
} from "laravel-precognition";
import { type Store } from "solid-js";
import useFormState, {
  SetDataAction,
  SetDataByKeyValuePair,
  SetDataByMethod,
  SetDataByObject,
} from "./useFormState";

// Re-export types that were moved to useFormState
export {
  SetDataAction,
  SetDataByKeyValuePair,
  SetDataByMethod,
  SetDataByObject,
};

type PrecognitionValidationConfig<TKeys> = ValidationConfig & {
  only?: TKeys[] | Iterable<TKeys> | ArrayLike<TKeys>;
};

/**
 * The form object is reactive through getters: read `form.processing`, `form.errors.name`
 * or `form.data.name` where the value is used (JSX, memos, effects) and don't destructure it.
 */
export interface InertiaFormProps<TForm extends Record<string, any>> {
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
  submit: (...args: UseFormSubmitArguments) => void;
  get: (url: string, options?: UseFormSubmitOptions) => void;
  post: (url: string, options?: UseFormSubmitOptions) => void;
  put: (url: string, options?: UseFormSubmitOptions) => void;
  patch: (url: string, options?: UseFormSubmitOptions) => void;
  delete: (url: string, options?: UseFormSubmitOptions) => void;
  query: (url: string, options?: UseFormSubmitOptions) => void;
  cancel: () => void;
  dontRemember: <K extends FormDataKeys<TForm>>(
    ...fields: K[]
  ) => InertiaFormProps<TForm>;
  optimistic: <TProps>(
    callback: OptimisticCallback<TProps>,
  ) => InertiaFormProps<TForm>;
  withPrecognition: (
    ...args: UseFormWithPrecognitionArguments
  ) => InertiaPrecognitiveFormProps<TForm>;
}

export interface InertiaFormValidationProps<TForm extends Record<string, any>> {
  invalid: <K extends FormDataKeys<TForm>>(field: K) => boolean;
  setValidationTimeout: (
    duration: number,
  ) => InertiaPrecognitiveFormProps<TForm>;
  touch: <K extends FormDataKeys<TForm>>(
    field: K | NamedInputEvent | Array<K>,
    ...fields: K[]
  ) => InertiaPrecognitiveFormProps<TForm>;
  touched: <K extends FormDataKeys<TForm>>(field?: K) => boolean;
  valid: <K extends FormDataKeys<TForm>>(field: K) => boolean;
  validate: <K extends FormDataKeys<TForm> | PrecognitionPath<TForm>>(
    field?: K | NamedInputEvent | PrecognitionValidationConfig<K>,
    config?: PrecognitionValidationConfig<K>,
  ) => InertiaPrecognitiveFormProps<TForm>;
  validateFiles: () => InertiaPrecognitiveFormProps<TForm>;
  readonly validating: boolean;
  validator: () => Validator;
  withAllErrors: () => InertiaPrecognitiveFormProps<TForm>;
  withoutFileValidation: () => InertiaPrecognitiveFormProps<TForm>;
  // Backward compatibility for easy migration from the original Precognition libraries
  setErrors: (
    errors: FormDataErrors<TForm>,
  ) => InertiaPrecognitiveFormProps<TForm>;
  forgetError: <K extends FormDataKeys<TForm> | NamedInputEvent>(
    field: K,
  ) => InertiaPrecognitiveFormProps<TForm>;
}

export type InertiaForm<TForm extends Record<string, any>> =
  InertiaFormProps<TForm>;
export type InertiaPrecognitiveFormProps<TForm extends Record<string, any>> =
  InertiaFormProps<TForm> & InertiaFormValidationProps<TForm>;

export default function useForm<TForm extends FormDataType<TForm>>(
  method: Method | (() => Method),
  url: string | (() => string),
  data: TForm | (() => TForm),
): InertiaPrecognitiveFormProps<TForm>;
export default function useForm<TForm extends FormDataType<TForm>>(
  urlMethodPair: UrlMethodPair | (() => UrlMethodPair),
  data: TForm | (() => TForm),
): InertiaPrecognitiveFormProps<TForm>;
export default function useForm<TForm extends FormDataType<TForm>>(
  rememberKey: string | null | undefined,
  data: TForm | (() => TForm),
): InertiaFormProps<TForm>;
export default function useForm<TForm extends FormDataType<TForm>>(
  data: TForm | (() => TForm),
): InertiaFormProps<TForm>;
export default function useForm<
  TForm extends FormDataType<TForm>,
>(): InertiaFormProps<TForm>;
export default function useForm<TForm extends FormDataType<TForm>>(
  ...args: UseFormArguments<TForm>
): InertiaFormProps<TForm> | InertiaPrecognitiveFormProps<TForm> {
  const { rememberKey, data, precognitionEndpoint } =
    UseFormUtils.parseUseFormArguments<TForm>(...args);

  let cancelToken: CancelToken | null = null;
  let pendingOptimisticCallback: OptimisticCallback | null = null;

  const {
    form: baseForm,
    getData,
    setDefaults,
    getTransform,
    getPrecognitionEndpoint,
    setProcessing,
    setProgress,
    markAsSuccessful,
    clearErrors,
    setError,
    wasDefaultsCalledInOnSuccess,
    resetDefaultsCalledInOnSuccess,
    setRememberExcludeKeys,
    resetBeforeSubmit,
    finishProcessing,
  } = useFormState<TForm>({
    data,
    rememberKey,
    precognitionEndpoint,
  });

  const submit = (...args: UseFormSubmitArguments) => {
    const { method, url, options } = UseFormUtils.parseSubmitArguments(
      args,
      getPrecognitionEndpoint(),
    );

    resetDefaultsCalledInOnSuccess();

    const _options: VisitOptions = {
      ...options,
      onCancelToken: (token) => {
        cancelToken = token;

        return options.onCancelToken?.(token);
      },
      onBefore: (visit) => {
        resetBeforeSubmit();

        return options.onBefore?.(visit);
      },
      onStart: (visit) => {
        setProcessing(true);

        return options.onStart?.(visit);
      },
      onProgress: (event) => {
        setProgress(event || null);

        return options.onProgress?.(event);
      },
      onSuccess: async (page) => {
        markAsSuccessful();

        const onSuccess = options.onSuccess
          ? await options.onSuccess(page)
          : null;

        if (!wasDefaultsCalledInOnSuccess()) {
          setDefaults(cloneDeep(getData()));
        }

        return onSuccess;
      },
      onError: (errors) => {
        clearErrors();
        setError(errors as FormDataErrors<TForm>);

        return options.onError?.(errors);
      },
      onCancel: () => {
        return options.onCancel?.();
      },
      onFinish: (visit) => {
        finishProcessing();
        cancelToken = null;

        return options.onFinish?.(visit);
      },
    };

    _options.optimistic =
      _options.optimistic ?? pendingOptimisticCallback ?? undefined;
    pendingOptimisticCallback = null;

    const transformedData = getTransform()(getData()) as RequestPayload;

    if (method === "delete") {
      router.delete(url, { ..._options, data: transformedData });
    } else {
      router[method](url, transformedData, _options);
    }
  };

  // Add useForm-specific methods to the form object
  Object.assign(baseForm, {
    submit,
    get: (url: string, options: VisitOptions = {}) =>
      submit("get", url, options),
    post: (url: string, options: VisitOptions = {}) =>
      submit("post", url, options),
    put: (url: string, options: VisitOptions = {}) =>
      submit("put", url, options),
    patch: (url: string, options: VisitOptions = {}) =>
      submit("patch", url, options),
    delete: (url: string, options: VisitOptions = {}) =>
      submit("delete", url, options),
    query: (url: string, options: VisitOptions = {}) =>
      submit("query", url, options),
    cancel: () => cancelToken?.cancel(),
    dontRemember: <K extends FormDataKeys<TForm>>(...keys: K[]) => {
      setRememberExcludeKeys(keys);

      return form;
    },
    optimistic: <TProps>(callback: OptimisticCallback<TProps>) => {
      pendingOptimisticCallback = callback as OptimisticCallback;

      return form;
    },
  });

  // Cast to the full form type (baseForm now has submit methods)
  const form = baseForm as unknown as InertiaFormProps<TForm>;

  // Wrap withPrecognition to return the correct type with submit methods
  const originalWithPrecognition = baseForm.withPrecognition;
  form.withPrecognition = (
    ...args: UseFormWithPrecognitionArguments
  ): InertiaPrecognitiveFormProps<TForm> => {
    originalWithPrecognition(...args);

    return form as InertiaPrecognitiveFormProps<TForm>;
  };

  return getPrecognitionEndpoint()
    ? (form as InertiaPrecognitiveFormProps<TForm>)
    : form;
}
