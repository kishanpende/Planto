/**
 * Utility function to handle API errors consistently
 * @param {Error} error - The error object
 * @param {Function} toast - The toast function to display error messages
 * @param {string} defaultMessage - Default message to display if error details are not available
 */
export const handleApiError = (error, toast, defaultMessage = "An error occurred") => {
  console.error("API Error:", error)

  let errorMessage = defaultMessage

  // Check if it's an axios error with response
  if (error.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    const status = error.response.status
    const data = error.response.data

    if (data && data.message) {
      errorMessage = data.message
    } else if (status === 401) {
      errorMessage = "Authentication required. Please log in again."
    } else if (status === 403) {
      errorMessage = "You do not have permission to perform this action."
    } else if (status === 404) {
      errorMessage = "The requested resource was not found."
    } else if (status === 429) {
      errorMessage = "Too many requests. Please try again later."
    } else if (status >= 500) {
      errorMessage = "Server error. Please try again later."
    }
  } else if (error.request) {
    // The request was made but no response was received
    errorMessage = "No response from server. Please check your internet connection."

    // Check for specific network errors
    if (error.message && error.message.includes("Network Error")) {
      errorMessage = "Network error. Please check your internet connection."
    } else if (error.message && error.message.includes("timeout")) {
      errorMessage = "Request timed out. Please try again."
    } else if (error.message && error.message.includes("NOBRIDGE")) {
      errorMessage = "Connection to server failed. Using offline mode."
    }
  } else {
    // Something happened in setting up the request that triggered an Error
    if (error.message) {
      errorMessage = error.message
    }
  }

  // Display toast notification
  toast({
    title: "Error",
    description: errorMessage,
    variant: "destructive",
  })

  return errorMessage
}
