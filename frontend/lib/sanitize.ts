const MAX_NAME_LENGTH = 100;

export const sanitizeName = (
  input: string,
  maxLength: number = MAX_NAME_LENGTH,
): string => {
  if (!input) return "";

  return (
    input
      .replace(/<[^>]*>/g, "")
      .replace(/javascript:/gi, "")
      .replace(/on\w+=/gi, "")
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLength)
  );
};

export const validateName = (
  name: string,
  fieldName: string = "Name",
  minLength: number = 1,
  maxLength: number = MAX_NAME_LENGTH,
): string | null => {
  if (!name || name.length < minLength) {
    return `${fieldName} must be at least ${minLength} character${minLength > 1 ? "s" : ""}`;
  }

  if (name.length > maxLength) {
    return `${fieldName} must be less than ${maxLength} characters`;
  }

  if (!/[a-zA-Z0-9]/.test(name)) {
    return `${fieldName} must contain at least one letter or number`;
  }

  return null;
};

export const sanitizeAndValidateName = (
  input: string,
  fieldName: string = "Name",
  minLength: number = 1,
  maxLength: number = MAX_NAME_LENGTH,
): { value: string; error: string | null } => {
  const value = sanitizeName(input, maxLength);
  const error = validateName(value, fieldName, minLength, maxLength);
  return { value, error };
};
