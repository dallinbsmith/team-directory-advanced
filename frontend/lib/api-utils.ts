export const extractErrorMessage = async (
  response: Response,
  fallbackMessage: string,
): Promise<string> => {
  try {
    const text = await response.text();
    try {
      const json = JSON.parse(text);
      if (json.error) return json.error;
      if (json.message) return json.message;
      if (json.detail) return json.detail;
    } catch {
    }
    return text || fallbackMessage;
  } catch (error) {
    console.error("Failed to extract error message from response:", error);
    return fallbackMessage;
  }
};

export const parseErrorMessage = (error: unknown, context?: string): string => {
  const prefix = context ? `${context}: ` : "";

  if (error instanceof Error) {
    return prefix + error.message;
  }

  if (typeof error === "string") {
    return prefix + error;
  }

  if (error && typeof error === "object" && "message" in error) {
    return prefix + String((error as { message: unknown }).message);
  }

  return prefix + "An unexpected error occurred";
};
