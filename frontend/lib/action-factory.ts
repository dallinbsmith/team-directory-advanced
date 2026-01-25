import { revalidatePath } from "next/cache";
import {
  ActionResult,
  authPost,
  authPut,
  authDelete,
  extractErrorMessage,
  success,
  failure,
} from "./server-actions";

type RevalidatePaths = string | string[];

const revalidatePaths = (paths: RevalidatePaths) => {
  const pathArray = Array.isArray(paths) ? paths : [paths];
  pathArray.forEach((path) => revalidatePath(path));
};

export const createPostAction = <TRequest, TResponse>(
  path: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
) => {
  return async (data: TRequest): Promise<ActionResult<TResponse>> => {
    try {
      const res = await authPost(path, data);

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      const result = await res.json();
      revalidatePaths(revalidate);
      return success(result);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};

export const createPostActionVoid = (
  path: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
) => {
  return async (): Promise<ActionResult<void>> => {
    try {
      const res = await authPost(path);

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      revalidatePaths(revalidate);
      return success(undefined);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};

export const createPutAction = <TRequest, TResponse>(
  pathTemplate: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
) => {
  return async (
    id: number,
    data: TRequest,
  ): Promise<ActionResult<TResponse>> => {
    try {
      const path = pathTemplate.replace(":id", id.toString());
      const res = await authPut(path, data);

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      const result = await res.json();
      revalidatePaths(revalidate);
      return success(result);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};

export const createDeleteAction = (
  pathTemplate: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
) => {
  return async (id: number): Promise<ActionResult<void>> => {
    try {
      const path = pathTemplate.replace(":id", id.toString());
      const res = await authDelete(path);

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      revalidatePaths(revalidate);
      return success(undefined);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};

export const createDeleteByStringAction = (
  pathTemplate: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
) => {
  return async (identifier: string): Promise<ActionResult<void>> => {
    try {
      const path = pathTemplate.replace(
        ":id",
        encodeURIComponent(identifier),
      );
      const res = await authDelete(path);

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      revalidatePaths(revalidate);
      return success(undefined);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};

export const createPostWithIdVoidAction = <TRequest>(
  pathTemplate: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
) => {
  return async (id: number, data: TRequest): Promise<ActionResult<void>> => {
    try {
      const path = pathTemplate.replace(":id", id.toString());
      const res = await authPost(path, data);

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      revalidatePaths(revalidate);
      return success(undefined);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};

export const createPostWithIdAction = <TRequest, TResponse>(
  pathTemplate: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
) => {
  return async (id: number, data: TRequest): Promise<ActionResult<TResponse>> => {
    try {
      const path = pathTemplate.replace(":id", id.toString());
      const res = await authPost(path, data);

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      const result = await res.json();
      revalidatePaths(revalidate);
      return success(result);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};

export const createPostWithIdNoBodyAction = (
  pathTemplate: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
) => {
  return async (id: number): Promise<ActionResult<void>> => {
    try {
      const path = pathTemplate.replace(":id", id.toString());
      const res = await authPost(path);

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      revalidatePaths(revalidate);
      return success(undefined);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};

export const createDeleteWithTwoIdsAction = (
  pathTemplate: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
) => {
  return async (id1: number, id2: number): Promise<ActionResult<void>> => {
    try {
      const path = pathTemplate
        .replace(":id1", id1.toString())
        .replace(":id2", id2.toString());
      const res = await authDelete(path);

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      revalidatePaths(revalidate);
      return success(undefined);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};

export const createPostSimpleAction = <TResponse>(
  path: string,
  errorMessage: string,
  revalidate: RevalidatePaths,
  bodyBuilder: (input: string) => unknown,
) => {
  return async (input: string): Promise<ActionResult<TResponse>> => {
    try {
      const res = await authPost(path, bodyBuilder(input));

      if (!res.ok) {
        const error = await extractErrorMessage(res, errorMessage);
        return failure(error);
      }

      const result = await res.json();
      revalidatePaths(revalidate);
      return success(result);
    } catch (e) {
      console.error(`${errorMessage}:`, e);
      return failure(e instanceof Error ? e.message : errorMessage);
    }
  };
};
