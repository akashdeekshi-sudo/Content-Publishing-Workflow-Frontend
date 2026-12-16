/**
 * Normalizes Axios / Spring Boot ApiErrorResponse errors into clear user-facing messages.
 * Backend ApiErrorResponse shape: { timestamp, status, error, message }
 */
export function extractApiError(error, fallbackMessage = 'Something went wrong. Please try again.') {
  if (!error) return fallbackMessage;

  if (error.response) {
    const { status, data } = error.response;
    const serverMessage =
      data && typeof data === 'object' && typeof data.message === 'string' && data.message.trim()
        ? data.message.trim()
        : null;

    if (serverMessage) {
      return serverMessage;
    }

    if (status === 401) return 'Your session has expired or credentials are invalid.';
    if (status === 403) return 'Access denied. You do not have permission to perform this action.';
    if (status === 404) return 'The requested resource was not found.';
    if (status === 409) return 'This action conflicts with the current content status.';
    if (status >= 500) return 'The server encountered an unexpected error. Please try again later.';
  }

  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }

  if (error.request && !error.response) {
    return 'Unable to reach the backend server. Please ensure the API server is running.';
  }

  if (typeof error.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }

  return fallbackMessage;
}
