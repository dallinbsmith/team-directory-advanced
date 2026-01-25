export {
  getAccessToken,
  extractErrorMessage,
  authPost,
  authPut,
  authDelete,
} from "./server-fetch";

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export const success = <T>(data: T): ActionResult<T> => ({
  success: true,
  data,
});

export const failure = <T>(error: string): ActionResult<T> => ({
  success: false,
  error,
});
