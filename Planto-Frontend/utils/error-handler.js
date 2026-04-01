// Error handling utility
export const withErrorHandling = async (
  asyncFunction,
  { toast = null, fallbackMessage = "An error occurred", onError = null, logger = console.error } = {},
) => {
  try {
    return await asyncFunction()
  } catch (error) {
    // Log the error
    logger("Error in withErrorHandling:", error)

    // Show toast if provided
    if (toast) {
      toast({
        title: "Error",
        description: fallbackMessage,
        variant: "destructive",
      })
    }

    // Call custom error handler if provided
    if (onError && typeof onError === "function") {
      onError(error)
    }

    // Return null to indicate failure
    return null
  }
}

export default {
  withErrorHandling,
}
