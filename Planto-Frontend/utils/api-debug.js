/**
 * Utility for debugging API connection issues
 */

import NetInfo from "@react-native-community/netinfo"
import AsyncStorage from "@react-native-async-storage/async-storage"

/**
 * Check network connectivity and server availability
 * @param {string} serverUrl - Server URL to check
 * @returns {Promise<Object>} - Connectivity status
 */
export const checkConnectivity = async (serverUrl) => {
  const results = {
    networkConnected: false,
    serverReachable: false,
    serverUrl: serverUrl,
    error: null,
    endpoints: {},
    timestamp: new Date().toISOString(),
  }

  try {
    // Check network connectivity
    const netInfo = await NetInfo.fetch()
    results.networkConnected = netInfo.isConnected
    results.networkType = netInfo.type

    if (!netInfo.isConnected) {
      results.error = "No network connection"
      return results
    }

    // Try to ping the server
    try {
      console.log(`Testing connection to: ${serverUrl}/health`)
      const healthResponse = await fetch(`${serverUrl}/health`, {
        method: "GET",
        headers: { Accept: "application/json" },
      })

      results.endpoints.health = {
        status: healthResponse.status,
        ok: healthResponse.ok,
      }

      if (healthResponse.ok) {
        results.serverReachable = true
      }
    } catch (healthError) {
      results.endpoints.health = {
        error: healthError.message,
      }
    }

    // Try a few other key endpoints
    const endpointsToTest = [
      { name: "plants", path: "/plants" },
      { name: "ai", path: "/ai/health" },
      { name: "welcome", path: "/welcome" },
    ]

    for (const endpoint of endpointsToTest) {
      try {
        const response = await fetch(`${serverUrl}${endpoint.path}`, {
          method: "GET",
          headers: { Accept: "application/json" },
        })

        results.endpoints[endpoint.name] = {
          status: response.status,
          ok: response.ok,
        }
      } catch (error) {
        results.endpoints[endpoint.name] = {
          error: error.message,
        }
      }
    }

    // If we couldn't reach the server at all
    if (!results.serverReachable) {
      results.error = "Server unreachable"
    }
  } catch (error) {
    results.error = error.message
  }

  // Save results for debugging
  try {
    const previousResults = await AsyncStorage.getItem("api_debug_results")
    const debugHistory = previousResults ? JSON.parse(previousResults) : []

    // Keep only the last 5 results
    debugHistory.unshift(results)
    if (debugHistory.length > 5) {
      debugHistory.pop()
    }

    await AsyncStorage.setItem("api_debug_results", JSON.stringify(debugHistory))
  } catch (storageError) {
    console.error("Failed to save debug results:", storageError)
  }

  return results
}

/**
 * Get debug history
 * @returns {Promise<Array>} - Debug history
 */
export const getDebugHistory = async () => {
  try {
    const results = await AsyncStorage.getItem("api_debug_results")
    return results ? JSON.parse(results) : []
  } catch (error) {
    console.error("Failed to get debug history:", error)
    return []
  }
}

/**
 * Clear debug history
 */
export const clearDebugHistory = async () => {
  try {
    await AsyncStorage.removeItem("api_debug_results")
  } catch (error) {
    console.error("Failed to clear debug history:", error)
  }
}
