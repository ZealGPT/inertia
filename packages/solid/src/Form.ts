import {
  config,
  type FormComponentProps,
  type FormComponentRef,
  FormComponentResetSymbol,
  type FormComponentSlotProps,
  type FormDataConvertible,
  formDataToObject,
  isUrlMethodPair,
  mergeDataIntoQueryString,
  type Method,
  resetFormFields,
  resolveUrlMethodPairComponent,
  UseFormUtils,
  type VisitOptions,
} from "@inertiajs/core";
import { Dynamic, type JSX } from "@solidjs/web";
import { isEqual } from "es-toolkit";
import {
  type NamedInputEvent,
  type ValidationConfig,
} from "laravel-precognition";
import {
  createComponent,
  createContext,
  createEffect,
  createMemo,
  merge,
  omit,
  onSettled,
  useContext,
} from "solid-js";
import { createCell, renderSlot } from "./reactive";
import useForm from "./useForm";

type FormProps<TForm extends object = Record<string, any>> =
  FormComponentProps<TForm> &
    Omit<
      JSX.FormHTMLAttributes<HTMLFormElement>,
      keyof FormComponentProps | "children" | "ref"
    > & {
      /**
       * The slot props are reactive through getters, read them where they are used
       * (`form.processing`, `form.errors.name`) instead of destructuring them.
       */
      children?:
        | JSX.Element
        | ((props: FormComponentSlotProps<TForm>) => JSX.Element);
      /** Receives the form API: `<Form ref={(form) => (api = form)}>` */
      ref?: (form: FormComponentRef<TForm>) => void;
    };

type FormSubmitOptions = Omit<
  VisitOptions,
  "data" | "onPrefetched" | "onPrefetching"
>;
type FormSubmitter = HTMLElement | null;

const formProps = [
  "action",
  "method",
  "headers",
  "queryStringArrayFormat",
  "errorBag",
  "showProgress",
  "transform",
  "optimistic",
  "options",
  "onStart",
  "onProgress",
  "onFinish",
  "onBefore",
  "onCancel",
  "onSuccess",
  "onError",
  "onHttpException",
  "onNetworkError",
  "onFlash",
  "onCancelToken",
  "onSubmitComplete",
  "disableWhileProcessing",
  "cancelOnUnmount",
  "resetOnError",
  "resetOnSuccess",
  "setDefaultsOnSuccess",
  "invalidateCacheTags",
  "validateFiles",
  "validationTimeout",
  "withAllErrors",
  "component",
  "instant",
  "children",
  "ref",
] as const;

// `null` rather than no default, so reading the context outside of a form doesn't throw
const FormContext = createContext<FormComponentRef | null>(null);

export default function Form<TForm extends object = Record<string, any>>(
  props: FormProps<TForm>,
): JSX.Element {
  let formElement: HTMLFormElement | undefined;
  let defaultData = new FormData();
  const isDirty = createCell(false);

  const action = () => props.action ?? "";
  const transform = (
    data: Record<string, FormDataConvertible>,
  ): Record<string, FormDataConvertible> =>
    props.transform ? props.transform(data as any) : data;

  const resolvedMethod = createMemo<Method>(() => {
    const value = action();

    return isUrlMethodPair(value)
      ? value.method
      : ((props.method ?? "get").toLowerCase() as Method);
  });

  const resolvedComponent = () => {
    if (props.component) {
      return props.component;
    }

    const value = action();

    if (props.instant && isUrlMethodPair(value)) {
      return resolveUrlMethodPairComponent(value);
    }

    return null;
  };

  const getFormData = (submitter?: FormSubmitter): FormData =>
    formElement ? new FormData(formElement, submitter) : new FormData();

  // Convert the FormData to an object because we can't compare two FormData
  // instances directly (which is needed for isDirty), mergeDataIntoQueryString()
  // expects an object, and submitting a FormData instance directly causes problems with nested objects.
  const getData = (
    submitter?: FormSubmitter,
  ): Record<string, FormDataConvertible> =>
    formDataToObject(getFormData(submitter));

  const getUrlAndData = (
    submitter?: FormSubmitter,
  ): [string, Record<string, FormDataConvertible>] => {
    const value = action();

    return mergeDataIntoQueryString(
      resolvedMethod(),
      isUrlMethodPair(value) ? value.url : value,
      getData(submitter),
      props.queryStringArrayFormat ?? "brackets",
    );
  };

  const getTransformedData = (): Record<string, FormDataConvertible> =>
    transform(getUrlAndData()[1]);

  const form = useForm<Record<string, any>>({}).withPrecognition(
    () => resolvedMethod(),
    () => getUrlAndData()[0],
  );

  form.transform(getTransformedData);

  // The options below can change after the form is created, so they are applied by effects
  createEffect(
    () => props.validationTimeout ?? 1500,
    (timeout) => {
      form.setValidationTimeout(timeout);
    },
  );

  createEffect(
    () => props.validateFiles ?? false,
    (validateFiles) => {
      if (validateFiles) {
        form.validateFiles();
      } else {
        form.withoutFileValidation();
      }
    },
  );

  createEffect(
    () => props.withAllErrors ?? config.get("form.withAllErrors"),
    (withAllErrors) => {
      if (withAllErrors) {
        form.withAllErrors();
      }
    },
  );

  const updateDirtyState = (event: Event) => {
    if (
      event.type === "reset" &&
      (event as CustomEvent).detail?.[FormComponentResetSymbol]
    ) {
      // When the form is reset programmatically, prevent native reset behavior
      event.preventDefault();
    }

    isDirty.set(
      event.type === "reset"
        ? false
        : !isEqual(getData(), formDataToObject(defaultData)),
    );
  };

  const formEvents: Array<keyof HTMLElementEventMap> = [
    "input",
    "change",
    "reset",
  ];

  onSettled(() => {
    defaultData = getFormData();

    form.setDefaults(getData());

    formEvents.forEach((e) =>
      formElement?.addEventListener(e, updateDirtyState),
    );

    return () => {
      formEvents.forEach((e) =>
        formElement?.removeEventListener(e, updateDirtyState),
      );

      if (props.cancelOnUnmount) {
        form.cancel();
      }
    };
  });

  const clearErrors = (...names: string[]) => {
    form.clearErrors(...names);

    return form;
  };

  const reset = (...fields: string[]) => {
    if (formElement) {
      resetFormFields(formElement, defaultData, fields);
    }

    form.reset(...fields);
  };

  const resetAndClearErrors = (...fields: string[]) => {
    clearErrors(...fields);
    reset(...fields);
  };

  const maybeReset = (resetOption: boolean | string[] | undefined) => {
    if (!resetOption) {
      return;
    }

    if (resetOption === true) {
      reset();
    } else if (resetOption.length > 0) {
      reset(...resetOption);
    }
  };

  const defaults = () => {
    defaultData = getFormData();
    isDirty.set(false);
  };

  const submit = (submitter?: FormSubmitter) => {
    const [url, data] = getUrlAndData(submitter);
    const formTarget = (
      submitter as HTMLButtonElement | HTMLInputElement | null
    )?.getAttribute("formtarget");

    if (formTarget === "_blank" && resolvedMethod() === "get") {
      window.open(url, "_blank");
      return;
    }

    const optimistic = props.optimistic;

    const submitOptions: FormSubmitOptions = {
      headers: props.headers ?? {},
      queryStringArrayFormat: props.queryStringArrayFormat ?? "brackets",
      errorBag: props.errorBag ?? null,
      showProgress: props.showProgress ?? true,
      invalidateCacheTags: props.invalidateCacheTags ?? [],
      component: resolvedComponent(),
      optimistic: optimistic
        ? (pageProps) => optimistic(pageProps, data as any)
        : undefined,
      onCancelToken: (token) => props.onCancelToken?.(token),
      onBefore: (visit) => props.onBefore?.(visit),
      onStart: (visit) => props.onStart?.(visit),
      onProgress: (progress) => props.onProgress?.(progress),
      onFinish: (visit) => props.onFinish?.(visit),
      onCancel: () => props.onCancel?.(),
      onHttpException: (response) => props.onHttpException?.(response),
      onNetworkError: (error) => props.onNetworkError?.(error),
      onFlash: (flash) => props.onFlash?.(flash),
      onSuccess: async (...args) => {
        const result = await props.onSuccess?.(...args);

        props.onSubmitComplete?.({
          reset,
          defaults,
        });

        maybeReset(props.resetOnSuccess);

        if (props.setDefaultsOnSuccess === true) {
          defaults();
        }

        return result;
      },
      onError(...args) {
        props.onError?.(...args);
        maybeReset(props.resetOnError);
      },
      ...props.options,
    };

    // We need transform because we can't override the default data with different keys (by design)
    form.transform(() => transform(data));
    form.submit(resolvedMethod(), url, submitOptions);

    // Reset the transformer back so the submitter is not used for future submissions
    form.transform(getTransformedData);
  };

  // Getters keep the state reactive wherever the object ends up: the children
  // function, the `ref` callback and `useFormContext()`
  const exposed = {
    get errors() {
      return form.errors;
    },
    get hasErrors() {
      return form.hasErrors;
    },
    get processing() {
      return form.processing;
    },
    get progress() {
      return form.progress;
    },
    get wasSuccessful() {
      return form.wasSuccessful;
    },
    get recentlySuccessful() {
      return form.recentlySuccessful;
    },
    get isDirty() {
      return isDirty();
    },
    clearErrors,
    resetAndClearErrors,
    setError: form.setError,
    reset,
    submit,
    cancel: form.cancel,
    defaults,
    getData,
    getFormData,

    // Precognition
    validator: () => form.validator(),
    get validating() {
      return form.validating;
    },
    valid: form.valid,
    invalid: form.invalid,
    validate: (
      field?: string | NamedInputEvent | ValidationConfig,
      config?: ValidationConfig,
    ) =>
      form.validate(
        ...UseFormUtils.mergeHeadersForValidation(
          field,
          config,
          props.headers ?? {},
        ),
      ),
    touch: form.touch,
    touched: form.touched,
  } as unknown as FormComponentSlotProps;

  props.ref?.(exposed as unknown as FormComponentRef<TForm>);

  const elementProps = {
    component: "form",
    ref: (element: HTMLFormElement) => (formElement = element),
    get action() {
      const value = action();

      return isUrlMethodPair(value) ? value.url : value;
    },
    get method() {
      return resolvedMethod();
    },
    onSubmit: (event: SubmitEvent) => {
      event.preventDefault();
      submit(event.submitter);
    },
    get inert() {
      return (props.disableWhileProcessing ?? false) && form.processing;
    },
    get children() {
      return renderSlot(props.children, exposed);
    },
  };

  return createComponent(FormContext, {
    value: exposed as unknown as FormComponentRef,
    get children() {
      return createComponent(
        Dynamic,
        merge(omit(props, ...formProps), elementProps) as any,
      );
    },
  });
}

export function useFormContext<TForm extends object = Record<string, any>>():
  | FormComponentRef<TForm>
  | undefined {
  return (useContext(FormContext) ?? undefined) as
    | FormComponentRef<TForm>
    | undefined;
}
