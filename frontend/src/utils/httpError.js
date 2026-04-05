export const getApiErrorMessage = (
  error,
  fallback = "Something went wrong",
) => {
  if (!error) return fallback;

  if (typeof error === "string") return error;

  if (error?.response?.data?.message) return error.response.data.message;

  const validationErrors = error?.response?.data?.errors;
  if (Array.isArray(validationErrors) && validationErrors.length) {
    return validationErrors.map((item) => item.message || item).join(", ");
  }

  if (error?.message) return error.message;

  return fallback;
};
