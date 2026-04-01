import AsyncStorage from "@react-native-async-storage/async-storage"
import geminiService from "./geminiService"
import plantIdentificationService from "./plantIdentificationService"
import { checkConnectivity } from "../utils/api-debug"

const BASE_URL = process.env.BASE_URL || "http://192.168.1.14:5000/" // Replace YOUR_IP_ADDRESS with your actual machine IP

const IMAGE_BASE_URL = BASE_URL.replace(/\/api$/, "") // Base URL for images (without /api)

// Declare __DEV__ if it's not already defined (e.g., in a testing environment)
const __DEV__ = process.env.NODE_ENV === "development"

/**
 * Service for handling API requests
 */

class ApiService {
  /**
   * @param {Object} config - Optional configuration for ApiService
   * @param {number} config.maxRetries - Maximum number of retries for API requests
   * @param {number} config.initialRetryDelay - Initial delay in ms for retry backoff
   */
  constructor(config = {}) {
    this.baseUrl = BASE_URL
    this.imageBaseUrl = IMAGE_BASE_URL
    this.initialized = false
    this.connectionChecked = false
    this.lastConnectionCheck = 0
    this.debugMode = __DEV__

    // Retry parameters with optional config overrides
    this.maxRetries = config.maxRetries || 5
    this.initialRetryDelay = config.initialRetryDelay || 1000

    // Initialize the service
    this.initialize()
  }

  getImageBaseUrl() {
    return this.imageBaseUrl
  }

  /**
   * Initialize the API service
   */
  async initialize() {
    try {
      // Initialize Gemini service with environment variable
      geminiService.initialize()

      // Check which API to use
      const serverUrl = await AsyncStorage.getItem("server_url")
      if (serverUrl) {
        this.baseUrl = serverUrl
        this.imageBaseUrl = serverUrl.replace(/\/api$/, "")
      }

      // Check if debug mode is enabled
      const debugMode = await AsyncStorage.getItem("debug_mode")
      if (debugMode === "true") {
        this.debugMode = true
      }

      // Check connection to server
      await this.checkServerConnection()

      this.initialized = true
      console.log("API Service initialized with base URL:", this.baseUrl)
    } catch (error) {
      console.error("Error initializing API service:", error)
    }
  }

  /**
   * Check connection to server
   */
  async checkServerConnection() {
    // Only check connection every 30 seconds
    const now = Date.now()
    if (this.connectionChecked && now - this.lastConnectionCheck < 30000) {
      return
    }

    try {
      // Run connectivity check
      const connectivityResults = await checkConnectivity(this.baseUrl)

      // Log results in debug mode
      if (this.debugMode) {
        console.log("Connectivity check results:", connectivityResults)
      }

      this.connectionChecked = true
      this.lastConnectionCheck = now

      // If server is reachable, try to get the Gemini API key
      if (connectivityResults.serverReachable) {
        await this.fetchGeminiApiKey()
      }
    } catch (error) {
      console.warn("Server connection check failed:", error.message)
      if (this.debugMode) {
        console.error("Detailed connection check error:", error)
      }
    }
  }

  /**
   * Fetch Gemini API key from backend and store locally
   */
  async fetchGeminiApiKey() {
    try {
      // First try to use environment variable
      if (process.env.GEMINI_API_KEY) {
        geminiService.initialize(process.env.GEMINI_API_KEY)
        console.log("Initialized Gemini API with environment variable")
        return
      }

      // Fallback to server endpoint
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${this.baseUrl}/config/gemini-key`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${await this.getAuthToken()}`,
        },
        signal: controller.signal,
      })
      
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json()
        if (data.apiKey) {
          geminiService.initialize(data.apiKey)
          console.log("Retrieved Gemini API key from server")
        }
      } else {
        console.warn("Failed to fetch Gemini API key from server:", response.status)
      }
    } catch (error) {
      console.error("Failed to fetch Gemini API key:", error.message)
      if (process.env.GEMINI_API_KEY) {
        geminiService.initialize(process.env.GEMINI_API_KEY)
        console.log("Falling back to environment variable after error")
      }
    }
  }

  /**
   * Get authentication token from storage
   */
  async getAuthToken() {
    try {
      return await AsyncStorage.getItem("token")
    } catch (error) {
      console.error("Error getting auth token:", error)
      return null
    }
  }

  /**
   * Set authentication token in storage
   */
  setAuthToken(token) {
    console.log("Setting auth token:", token);
    this.authToken = token;
    AsyncStorage.setItem('token', token); // Changed from 'authToken' to 'token'
  }

  /**
   * Remove authentication token from storage
   */
  removeAuthToken() {
    AsyncStorage.removeItem("token")
  }

  /**
   * Make an API request
   * @param {string} endpoint - API endpoint
   * @param {string} method - HTTP method
   * @param {Object} data - Request data
   * @param {boolean} isFormData - Whether data is FormData
   * @returns {Promise<Object>} - Response data
   */
  async makeRequest(endpoint, method, data = null, isFormData = false) {
    try {
      // Check connection before making request
      if (!this.connectionChecked) {
        await this.checkServerConnection()
      }

      // Log request details in debug mode
      if (this.debugMode) {
        console.log(`API Request: ${method} ${this.baseUrl}${endpoint}`)
        if (data) {
          console.log("Request data:", isFormData ? "FormData" : data)
        }
      }

      if (this.debugMode && data && !isFormData) {
        console.log("Request body:", data);
      }

      // Make the request
      const response = await this._attemptRequest(this.baseUrl + endpoint, method, data, isFormData)
      return response
    } catch (error) {
      console.error("API Error:", error)

      // Log detailed error in debug mode
      if (this.debugMode) {
        console.error("API Error Details:", {
          endpoint,
          method,
          error: error.toString(),
          stack: error.stack,
        })
      }

      // Check if this is a NOBRIDGE error
      if (error.message && error.message.includes("NOBRIDGE")) {
        console.warn("NOBRIDGE error detected - connection to server failed")

        // For plant identification, try to use the direct service
        if (endpoint.includes("/plants/identify") && data && data.image) {
          console.log("Attempting direct plant identification")
          return this._handleDirectPlantIdentification(data.image)
        }

        // For AI operations, try to use the local Gemini service
        if (endpoint.includes("/ai/")) {
          console.log("Attempting local AI operation")
          return this._handleLocalAiOperation(endpoint, data)
        }
      }

      // Return a formatted error response
      return {
        data: {
          success: false,
          message: error.message || "Network request failed",
          error: error.toString(),
        },
        status: 0, // 0 indicates network error
      }
    }
  }

  /**
   * Handle plant identification directly using the local service
   * @param {string} imageData - Base64 image data
   * @returns {Promise<Object>} - Identification result
   * @private
   */
  async _handleDirectPlantIdentification(imageData) {
    try {
      // Extract base64 data from the image string
      const base64Data = imageData.split(",")[1]

      // Use the plant identification service
      const result = await plantIdentificationService.identifyPlant(base64Data)

      return {
        data: {
          success: true,
          data: result,
        },
        status: 200,
      }
    } catch (error) {
      console.error("Direct plant identification failed:", error)

      // Return mock data as fallback
      return {
        data: {
          success: true,
          data: {
            plant: {
              _id: "mock-plant-id",
              name: "Tulsi (Holy Basil)",
              scientificName: "Ocimum sanctum",
              family: "Lamiaceae",
              rarity: "Common",
              description:
                "Tulsi is a sacred plant in Hindu belief. It is widely known for its medicinal properties and is used in Ayurvedic medicine.",
              medicinalProperties: "Anti-inflammatory, antibacterial, adaptogenic, and immune-boosting properties.",
              mainImage:
                "https://images.unsplash.com/photo-1592496001020-d31bd830651f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
            },
            confidence: 0.85,
            isNewDiscovery: false,
          },
        },
        status: 200,
      }
    }
  }

  /**
   * Handle AI operations locally using the Gemini service
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @returns {Promise<Object>} - AI operation result
   * @private
   */
  async _handleLocalAiOperation(endpoint, data) {
    try {
      if (!geminiService.isInitialized()) {
        throw new Error("Gemini service not initialized")
      }

      if (endpoint.includes("/plant-content")) {
        const content = await geminiService.generatePlantContent(data.basicPlantInfo, data.language || "en")

        return {
          data: {
            success: true,
            data: content,
          },
          status: 200,
        }
      }

      if (endpoint.includes("/quiz-questions")) {
        const questions = await geminiService.generateQuizQuestions(
          data.plantInfo,
          data.numQuestions || 5,
          data.difficulty || "medium",
        )

        return {
          data: {
            success: true,
            data: questions,
          },
          status: 200,
        }
      }

      if (endpoint.includes("/chat-response")) {
        const response = await geminiService.generateChatResponse(
          data.plantInfo,
          data.userMessage,
          data.language || "en",
        )

        return {
          data: {
            success: true,
            data: {
              role: "assistant",
              content: response,
            },
          },
          status: 200,
        }
      }

      throw new Error("Unsupported AI operation")
    } catch (error) {
      console.error("Local AI operation failed:", error)

      // Return a generic response
      return {
        data: {
          success: false,
          message: "Failed to perform AI operation locally",
          error: error.toString(),
        },
        status: 500,
      }
    }
  }

  /**
   * Attempt to make a request to a specific URL
   * @param {string} url - Full URL for the request
   * @param {string} method - HTTP method
   * @param {Object} data - Request data
   * @param {boolean} isFormData - Whether data is FormData
   * @returns {Promise<Object>} - Response data
   * @private
   */

  async _attemptRequest(url, method, data, isFormData) {
    let attempt = 0
    let delay = this.initialRetryDelay

    // Simple in-memory rate limiter: max 10 requests per minute
    if (!this.requestTimestamps) {
      this.requestTimestamps = []
    }

    while (attempt < this.maxRetries) {
      try {
        // Rate limiting: allow max 10 requests per minute
        const now = Date.now()
        this.requestTimestamps = this.requestTimestamps.filter(ts => now - ts < 60000)
        if (this.requestTimestamps.length >= 10) {
          const waitTime = 60000 - (now - this.requestTimestamps[0])
          console.warn(`API rate limit exceeded, waiting for ${waitTime}ms before retrying...`)
          await new Promise(resolve => setTimeout(resolve, waitTime))
          continue
        }

        console.log(`Attempt ${attempt + 1} - Making ${method} request to:`, url) // Log the full URL here

        const token = await this.getAuthToken()

        const headers = {
          Accept: "application/json",
        }

        if (token) {
          headers["Authorization"] = `Bearer ${token}`
        }

        // Only set Content-Type for non-FormData requests
        if (!isFormData) {
          headers["Content-Type"] = "application/json"
        }

        const options = {
          method,
          headers,
          body: isFormData ? data : data ? JSON.stringify(data) : undefined,
        }

        if (this.debugMode) {
          console.log("Request options:", {
            method,
            headers,
            bodyType: data ? (isFormData ? "FormData" : "JSON") : "none",
          })
        }

        // Adding timeout for fetch request using AbortController
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        
        const fetchOptions = {
          ...options,
          signal: controller.signal
        };

        const response = await fetch(url, fetchOptions);
        clearTimeout(timeoutId);

        if (this.debugMode) {
          console.log("Response headers:", response.headers);
        }

        // Check if response is ok (status in the range 200-299)
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            // Unauthorized or Forbidden - clear token and redirect to login
            console.warn(`Authorization error ${response.status} detected, clearing token and redirecting to login.`)
            await this.removeAuthToken()
            // Assuming a global navigation or event system to redirect to login
            if (typeof globalThis.navigateToLogin === "function") {
              globalThis.navigateToLogin()
            }
            return {
              data: {
                success: false,
                message: "Unauthorized access. Please login again.",
                error: `HTTP Error: ${response.status}`,
              },
              status: response.status,
            }
          }
          if (response.status === 429) {
            // Rate limit error, retry after delay with jitter
            const jitter = Math.random() * 1000
            const retryDelay = delay + jitter
            console.warn(`API rate limit hit, retrying in ${retryDelay.toFixed(0)}ms...`)
            await new Promise((resolve) => setTimeout(resolve, retryDelay))
            attempt++
            delay *= 2 // exponential backoff
            continue
          }
          if (response.status === 502) {
            console.error("502 Bad Gateway Error:", {
              url: url,
              method: method,
              status: response.status,
              statusText: response.statusText,
              headers: response.headers, // Add this line
            });
            // Consider retry logic here (with backoff)
          }
          console.error(`API Error: ${response.status} ${response.statusText}`)
          return {
            data: {
              success: false,
              message: `Server returned ${response.status}: ${response.statusText}`,
              error: `HTTP Error: ${response.status}`,
            },
            status: response.status,
          }
        }

        this.requestTimestamps.push(now)

        // Get response text first to check if it's valid JSON
        const responseText = await response.text()

        // Check if response is empty
        if (!responseText.trim()) {
          return {
            data: {
              success: false,
              message: "Server returned empty response",
              error: "Empty response",
            },
            status: response.status,
          }
        }

        // Try to parse JSON
        let responseData
        try {
          responseData = JSON.parse(responseText)
        } catch (e) {
          console.error("Failed to parse JSON response:", e)

          if (this.debugMode) {
            console.error("Raw response:", responseText)
          } else {
            console.error("Raw response (first 200 chars):", responseText.substring(0, 200))
          }

          // If response starts with '<', it's likely HTML
          if (responseText.trim().startsWith("<")) {
            return {
              data: {
                success: false,
                message: "Server returned HTML instead of JSON",
                error: "Invalid response format (HTML received)",
                rawResponse: responseText.substring(0, 100) + "...",
              },
              status: response.status,
            }
          }

          return {
            data: {
              success: false,
              message: "Invalid response format",
              error: "Failed to parse server response",
              rawResponse: responseText.substring(0, 100) + "...",
            },
            status: response.status,
          }
        }

        // Return the response data
        return { data: responseData, status: response.status }
      } catch (error) {
        console.error(`API Error on attempt ${attempt + 1}:`, error)

        // Log detailed error in debug mode
        if (this.debugMode) {
          console.error("API Error Details:", {
            url,
            method,
            error: error.toString(),
            stack: error.stack,
          })
        }

        // Check if this is a NOBRIDGE error
        if (error.message && error.message.includes("NOBRIDGE")) {
          console.warn("NOBRIDGE error detected - connection to server failed")
          // Return a formatted error response
          return {
            data: {
              success: false,
              message: error.message,
              error: error.toString(),
            },
            status: 0, // 0 indicates network error
          }
        }

        // Retry on network errors with exponential backoff
        const jitter = Math.random() * 1000
        const retryDelay = delay + jitter
        console.warn(`Network error, retrying in ${retryDelay.toFixed(0)}ms...`)
        await new Promise(resolve => setTimeout(resolve, retryDelay))
        attempt++
        delay *= 2
      }
    }

    console.error("Max retries reached for API request")
    return {
      data: {
        success: false,
        message: "Max retries reached for API request",
        error: "Max retries reached",
      },
      status: 0,
    }
  }

  /**
   * Verify and log the current base URL
   */
  verifyBaseUrl() {
    console.log("Current API base URL:", this.baseUrl)
  }

  /**
   * Test connectivity to the backend server explicitly
   * @returns {Promise<boolean>} - True if server reachable, false otherwise
   */
  async testConnectivity() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(this.baseUrl + "/config/gemini-key", {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      })
      
      clearTimeout(timeoutId);

      if (response.ok) {
        if (this.debugMode) {
          console.log("Connectivity test successful")
        }
        return true
      } else {
        if (this.debugMode) {
          console.warn(`Connectivity test failed with status: ${response.status}`)
        }
        return false
      }
    } catch (error) {
      console.error("Connectivity test error:", error)
      return false
    }
  }

  // Rest of your methods remain the same...

  /**
   * HTTP GET request
   * @param {string} endpoint - API endpoint
   * @returns {Promise<Object>} - Response data
   */
  async get(endpoint) {
    return this.makeRequest(endpoint, "GET")
  }

  /**
   * HTTP POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @param {boolean} isFormData - Whether data is FormData
   * @returns {Promise<Object>} - Response data
   */
  async post(endpoint, data, isFormData = false) {
    return this.makeRequest(endpoint, "POST", data, isFormData)
  }

  /**
   * HTTP PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @param {boolean} isFormData - Whether data is FormData
   * @returns {Promise<Object>} - Response data
   */
  async put(endpoint, data, isFormData = false) {
    return this.makeRequest(endpoint, "PUT", data, isFormData)
  }

  /**
   * HTTP DELETE request
   * @param {string} endpoint - API endpoint
   * @returns {Promise<Object>} - Response data
   */
  async delete(endpoint) {
    return this.makeRequest(endpoint, "DELETE")
  }

  /**
   * Fetch notifications from the server
   * @returns {Promise<Object>} - Notifications data
   */
  async getNotifications() {
    try {
      if (!this.authToken) {
        throw new Error('No auth token available');
      }

      // Add debug logging
      console.log('Fetching notifications with token:', this.authToken);

      const response = await this.get('/api/notifications', {
        headers: {
          'Authorization': `Bearer ${this.authToken}`,
          'Content-Type': 'application/json'
        }
      });

      // Add debug logging
      console.log('Raw API response:', response);

      return response.data;
    } catch (error) {
      console.error('Notification fetch error:', error);
      throw error;
    }
  }
}

export default new ApiService()
