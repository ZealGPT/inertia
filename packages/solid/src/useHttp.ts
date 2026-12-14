import {
  CancelToken,
  config,
  Errors,
  ErrorValue,
  FormDataConvertible,
  FormDataErrors,
  FormDataKeys,
  FormDataType,
  FormDataValues,
  hasFiles,
  http,
  HttpCancelledError,
  HttpProgressEvent,
  HttpResponseError,
  mergeDataIntoQueryString,
  Method,
  objectToFormData,
  Progress,
  UrlMethodPair,
  UseFormArguments,
  UseFormTransformCallback,
  UseFormUtils,
  UseFormWithPrecognitionArguments,
  UseHttpSubmitArguments,
  UseHttpSubmitOptions,
} from "@inertiajs/core";
import { cloneDeep } from "es-toolkit";
import {
  NamedInputEvent,
  toSimpleValidationErrors,
  ValidationConfig,
  Validator,
} from "laravel-precognition";
import { type Store } from "solid-js";
import { createCell } from "./reactive";
import useFormState, { SetDataAction } from "./useFormState";

type PrecognitionValidationConfig<TKeys> = ValidationConfig & {
  only?: TKeys[] | Iterable<TKeys> | ArrayLike<TKeys>;
};

/**
 * The object is reactive through getters: read `http.processing`, `http.response` or
 * `http.data.name` where the value is used (JSX, memos, effects) and don't destructure it.
 */
export interface UseHttpProps<TForm extends object, TResponse = unknown> {
  /** A read-only store. Write through `setData()`. */
  readonly data: Store<TForm>;
  readonly isDirty: boolean;
  readonly errors: FormDataErrors<TForm>;
  readonly hasErrors: boolean;
  readonly processing: boolean;
  readonly progress: Progress | null;
  readonly wasSuccessful: boolean;
  readonly recentlySuccessful: boolean;
  readonly response: TResponse | null;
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
  submit: (
    ...args: UseHttpSubmitArguments<TResponse, TForm>
  ) => Promise<TResponse>;
  get: (
    url: string,
    options?: UseHttpSubmitOptions<TResponse, TForm>,
  ) => Promise<TResponse>;
  post: (
    url: string,
    options?: UseHttpSubmitOptions<TResponse, TForm>,
  ) => Promise<TResponse>;
  put: (
    url: string,
    options?: UseHttpSubmitOptions<TResponse, TForm>,
  ) => Promise<TResponse>;
  patch: (
    url: string,
    options?: UseHttpSubmitOptions<TResponse, TForm>,
  ) => Promise<TResponse>;
  delete: (
    url: string,
    options?: UseHttpSubmitOptions<TResponse, TForm>,
  ) => Promise<TResponse>;
  query: (
    url: string,
    options?: UseHttpSubmitOptions<TResponse, TForm>,
  ) => Promise<TResponse>;
  cancel: () => void;
  dontRemember: <K extends FormDataKeys<TForm>>(
    ...fields: K[]
  ) => UseHttpProps<TForm, TResponse>;
  optimistic: (
    callback: (currentData: TForm) => Partial<TForm>,
  ) => UseHttpProps<TForm, TResponse>;
  withAllErrors: () => UseHttpProps<TForm, TResponse>;
  withPrecognition: (
    ...args: UseFormWithPrecognitionArguments
  ) => UseHttpPrecognitiveProps<TForm, TResponse>;
}

export interface UseHttpValidationProps<
  TForm extends object,
  TResponse = unknown,
> {
  invalid: <K extends FormDataKeys<TForm>>(field: K) => boolean;
  setValidationTimeout: (
    duration: number,
  ) => UseHttpPrecognitiveProps<TForm, TResponse>;
  touch: <K extends FormDataKeys<TForm>>(
    field: K | NamedInputEvent | Array<K>,
    ...fields: K[]
  ) => UseHttpPrecognitiveProps<TForm, TResponse>;
  touched: <K extends FormDataKeys<TForm>>(field?: K) => boolean;
  valid: <K extends FormDataKeys<TForm>>(field: K) => boolean;
  validate: <K extends FormDataKeys<TForm>>(
    field?: K | NamedInputEvent | PrecognitionValidationConfig<K>,
    config?: PrecognitionValidationConfig<K>,
  ) => UseHttpPrecognitiveProps<TForm, TResponse>;
  validateFiles: () => UseHttpPrecognitiveProps<TForm, TResponse>;
  readonly validating: boolean;
  validator: () => Validator;
  withAllErrors: () => UseHttpPrecognitiveProps<TForm, TResponse>;
  withoutFileValidation: () => UseHttpPrecognitiveProps<TForm, TResponse>;
  setErrors: (
    errors: FormDataErrors<TForm>,
  ) => UseHttpPrecognitiveProps<TForm, TResponse>;
  forgetError: <K extends FormDataKeys<TForm> | NamedInputEvent>(
    field: K,
  ) => UseHttpPrecognitiveProps<TForm, TResponse>;
}

export type UseHttp<TForm extends object, TResponse = unknown> = UseHttpProps<
  TForm,
  TResponse
>;
export type UseHttpPrecognitiveProps<
  TForm extends object,
  TResponse = unknown,
> = UseHttpProps<TForm, TResponse> & UseHttpValidationProps<TForm, TResponse>;

export default function useHttp<
  TForm extends FormDataType<TForm>,
  TResponse = unknown,
>(
  method: Method | (() => Method),
  url: string | (() => string),
  data: TForm | (() => TForm),
): UseHttpPrecognitiveProps<TForm, TResponse>;
export default function useHttp<
  TForm extends FormDataType<TForm>,
  TResponse = unknown,
>(
  urlMethodPair: UrlMethodPair | (() => UrlMethodPair),
  data: TForm | (() => TForm),
): UseHttpPrecognitiveProps<TForm, TResponse>;
export default function useHttp<
  TForm extends FormDataType<TForm>,
  TResponse = unknown,
>(
  rememberKey: string | null | undefined,
  data: TForm | (() => TForm),
): UseHttp<TForm, TResponse>;
export default function useHttp<
  TForm extends FormDataType<TForm>,
  TResponse = unknown,
>(data: TForm | (() => TForm)): UseHttp<TForm, TResponse>;
export default function useHttp<
  TForm extends FormDataType<TForm>,
  TResponse = unknown,
>(): UseHttp<TForm, TResponse>;
export default function useHttp<
  TForm extends FormDataType<TForm>,
  TResponse = unknown,
>(
  ...args: UseFormArguments<TForm>
): UseHttp<TForm, TResponse> | UseHttpPrecognitiveProps<TForm, TResponse> {
  const { rememberKey, data, precognitionEndpoint } =
    UseFormUtils.parseUseFormArguments<TForm>(...args);

  let abortController: AbortController | null = null;
  let pendingOptimisticCallback:
    | ((currentData: TForm) => Partial<TForm>)
    | null = null;
  const response = createCell<TResponse | null>(null);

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
    withAllErrors,
    extend,
  } = useFormState<TForm>({
    data,
    rememberKey,
    precognitionEndpoint,
  });

  extend({
    response: { get: () => response(), enumerable: true, configurable: true },
  });

  const submit = async (
    method: Method,
    url: string,
    options: UseHttpSubmitOptions<TResponse, TForm>,
  ): Promise<TResponse> => {
    const onBefore = options.onBefore?.();

    if (onBefore === false) {
      return Promise.reject(new Error("Request cancelled by onBefore"));
    }

    resetDefaultsCalledInOnSuccess();
    resetBeforeSubmit();

    const controller = new AbortController();
    abortController = controller;

    const cancelToken: CancelToken = {
      cancel: () => controller.abort(),
    };

    options.onCancelToken?.(cancelToken);

    options.optimistic =
      options.optimistic ?? pendingOptimisticCallback ?? undefined;
    pendingOptimisticCallback = null;

    let snapshot: TForm | undefined;

    if (options.optimistic) {
      snapshot = cloneDeep(getData());
      const optimisticData = options.optimistic(cloneDeep(snapshot));

      if (optimisticData) {
        baseForm.setData((current: TForm) => ({
          ...current,
          ...optimisticData,
        }));
      }
    }

    setProcessing(true);
    options.onStart?.();

    const transformedData = getTransform()(getData());
    const useFormData = hasFiles(
      transformedData as Record<string, FormDataConvertible>,
    );

    let requestUrl = url;
    let requestData: FormData | string | undefined;
    let contentType: string | undefined;

    if (method === "get") {
      const [urlWithParams] = mergeDataIntoQueryString(
        method,
        url,
        transformedData as Record<string, FormDataConvertible>,
      );
      requestUrl = urlWithParams;
    } else {
      if (useFormData) {
        requestData = objectToFormData(
          transformedData as Record<string, FormDataConvertible>,
          new FormData(),
          null,
          config.get("form.forceIndicesArrayFormatInFormData")
            ? "indices"
            : "brackets",
        );
      } else {
        requestData = JSON.stringify(transformedData);
        contentType = "application/json";
      }
    }

    try {
      const httpResponse = await http.getClient().request({
        method,
        url: requestUrl,
        data: requestData,
        headers: {
          Accept: "application/json",
          ...(contentType ? { "Content-Type": contentType } : {}),
          ...options.headers,
        },
        signal: controller.signal,
        onUploadProgress: (event: HttpProgressEvent) => {
          setProgress(event);
          options.onProgress?.(event);
        },
      });

      const responseData = (
        httpResponse.data ? JSON.parse(httpResponse.data) : null
      ) as TResponse;

      if (httpResponse.status >= 200 && httpResponse.status < 300) {
        markAsSuccessful();
        response.set(responseData);

        options.onSuccess?.(responseData, httpResponse);

        if (!wasDefaultsCalledInOnSuccess()) {
          setDefaults(cloneDeep(getData()));
        }

        return responseData;
      }

      throw new HttpResponseError(
        `Request failed with status ${httpResponse.status}`,
        httpResponse,
        url,
      );
    } catch (error: unknown) {
      if (snapshot) {
        const previous = snapshot;

        baseForm.setData((current: TForm) => ({ ...current, ...previous }));
      }

      if (error instanceof HttpResponseError) {
        if (error.response.status === 422) {
          const responseData = JSON.parse(error.response.data);
          const validationErrors = responseData.errors || {};
          const processedErrors = (
            withAllErrors.enabled()
              ? validationErrors
              : toSimpleValidationErrors(validationErrors)
          ) as FormDataErrors<TForm>;

          clearErrors();
          setError(processedErrors);
          options.onError?.(processedErrors as Errors);

          return undefined as TResponse;
        }

        options.onHttpException?.(error.response);

        throw error;
      }

      if (
        error instanceof HttpCancelledError ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        options.onCancel?.();

        throw new HttpCancelledError("Request was cancelled", url);
      }

      options.onNetworkError?.(
        error instanceof Error ? error : new Error("Unknown error"),
      );

      throw error;
    } finally {
      finishProcessing();

      if (abortController === controller) {
        abortController = null;
      }

      options.onFinish?.();
    }
  };

  const createSubmitMethod =
    (method: Method) =>
    (
      url: string,
      options: UseHttpSubmitOptions<TResponse, TForm> = {},
    ): Promise<TResponse> =>
      submit(method, url, options);

  // Add useHttp-specific methods to the form object
  Object.assign(baseForm, {
    submit: (...args: UseHttpSubmitArguments<TResponse, TForm>) => {
      const parsed = UseFormUtils.parseSubmitArguments(
        args as any,
        getPrecognitionEndpoint(),
      );

      return submit(
        parsed.method,
        parsed.url,
        parsed.options as UseHttpSubmitOptions<TResponse, TForm>,
      );
    },
    get: createSubmitMethod("get"),
    post: createSubmitMethod("post"),
    put: createSubmitMethod("put"),
    patch: createSubmitMethod("patch"),
    delete: createSubmitMethod("delete"),
    query: createSubmitMethod("query"),
    cancel: () => abortController?.abort(),
    dontRemember: <K extends FormDataKeys<TForm>>(...keys: K[]) => {
      setRememberExcludeKeys(keys);

      return form;
    },
    optimistic: (callback: (currentData: TForm) => Partial<TForm>) => {
      pendingOptimisticCallback = callback;

      return form;
    },
    withAllErrors: () => {
      withAllErrors.enable();

      return form;
    },
  });

  const form = baseForm as unknown as UseHttp<TForm, TResponse>;

  // Wrap withPrecognition to return the correct type
  const originalWithPrecognition = baseForm.withPrecognition;
  form.withPrecognition = (
    ...args: UseFormWithPrecognitionArguments
  ): UseHttpPrecognitiveProps<TForm, TResponse> => {
    originalWithPrecognition(...args);

    // Precognition installs its own withAllErrors(), restore the one that returns this object
    Object.assign(form, {
      withAllErrors: () => {
        withAllErrors.enable();

        return form;
      },
    });

    return form as UseHttpPrecognitiveProps<TForm, TResponse>;
  };

  return getPrecognitionEndpoint()
    ? (form as UseHttpPrecognitiveProps<TForm, TResponse>)
    : form;
}
