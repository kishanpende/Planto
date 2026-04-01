/**
 * Utility for handling API errors
 */

/**
 * Parse API error response
 * @param {Error} error - Error object
 * @returns {Object} - Parsed error information
 */
export const parseApiError = (error) => {
    // Default error information
    const errorInfo = {
      message: "An unexpected error occurred",
      code: "UNKNOWN_ERROR",
      status: 500,
      details: null,
    }
  
    try {
      // Check if error has a response property (axios error)
      if (error.response) {
        const { status, data } = error.response
  
        errorInfo.status = status
  
        // Extract error message from response data
        if (data) {
          if (typeof data === "string") {
            errorInfo.message = data
          } else if (data.message) {
            errorInfo.message = data.message
          } else if (data.error) {
            errorInfo.message = typeof data.error === "string" ? data.error : "API Error"
          }
  
          // Extract error code if available
          if (data.code) {
            errorInfo.code = data.code
          } else if (status === 404) {
            errorInfo.code = "NOT_FOUND"
          } else if (status === 401) {
            errorInfo.code = "UNAUTHORIZED"
          } else if (status === 403) {
            errorInfo.code = "FORBIDDEN"
          } else if (status >= 400 && status < 500) {
            errorInfo.code = "BAD_REQUEST"
          } else if (status >= 500) {
            errorInfo.code = "SERVER_ERROR"
          }
  
          // Extract additional details if available
          if (data.details) {
            errorInfo.details = data.details
          }
        }
      } else if (error.request) {
        // Request was made but no response received (network error)
        errorInfo.message = "Network error - no response received"
        errorInfo.code = "NETWORK_ERROR"
        errorInfo.status = 0
      } else if (error.message && error.message.includes("NOBRIDGE")) {
        // Special handling for NOBRIDGE errors
        errorInfo.message = "Connection to server failed"
        errorInfo.code = "NOBRIDGE_ERROR"
        errorInfo.status = 0
        errorInfo.details =
          "The app could not establish a connection to the server. This may be due to network issues or server unavailability."
      } else {
        // Something else happened while setting up the request
        errorInfo.message = error.message || "Unknown error occurred"
      }
    } catch (parseError) {
      console.error("Error parsing API error:", parseError)
      // Keep default error info
    }
  
    return errorInfo
  }
  
  /**
   * Format error for display to user
   * @param {Object} errorInfo - Parsed error information
   * @returns {Object} - User-friendly error message and title
   */
  export const formatErrorForUser = (errorInfo) => {
    let userMessage = errorInfo.message
    let title = "Error"
  
    // Make error messages more user-friendly
    switch (errorInfo.code) {
      case "NETWORK_ERROR":
        title = "Connection Error"
        userMessage = "Unable to connect to the server. Please check your internet connection and try again."
        break
      case "NOBRIDGE_ERROR":
        title = "Connection Error"
        userMessage = "Unable to connect to the server. Please check your internet connection and try again."
        break
      case "UNAUTHORIZED":
        title = "Authentication Error"
        userMessage = "Your session has expired. Please log in again."
        break
      case "FORBIDDEN":
        title = "Access Denied"
        userMessage = "You do not have permission to perform this action."
        break
      case "NOT_FOUND":
        title = "Not Found"
        userMessage = "The requested resource was not found."
        break
      case "SERVER_ERROR":
        title = "Server Error"
        userMessage = "The server encountered an error. Please try again later."
        break
      default:
        // Use the parsed message
        break
    }
  
    return { title, message: userMessage }
  }
  
  /**
   * Handle API error and show appropriate toast notification
   * @param {Error} error - Error object
   * @param {Function} toast - Toast function
   * @param {string} customMessage - Optional custom message
   */
  export const handleApiError = (error, toast, customMessage = null) => {
    const errorInfo = parseApiError(error)
    const { title, message } = formatErrorForUser(errorInfo)
  
    toast({
      title: title,
      description: customMessage || message,
      variant: "destructive",
    })
  
    // Log the error for debugging
    console.error("API Error:", {
      originalError: error,
      parsedError: errorInfo,
    })
  
    return errorInfo
  }
  