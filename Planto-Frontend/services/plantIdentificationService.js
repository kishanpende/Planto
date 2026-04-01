import axios from "axios"

/**
 * Service for plant identification functionality
 */
class PlantIdentificationService {
  constructor() {
    // Set a default API endpoint (you should replace this with your actual API)
    this.apiEndpoint = process.env.PLANT_ID_API_ENDPOINT_ANDROID // For Android emulator
    // this.apiEndpoint = process.env.PLANT_ID_API_ENDPOINT_IOS || "http://localhost:5000/identify" // For iOS simulator or real device
    this.mockMode = true // Enable mock mode for development/testing
  }

  /**
   * Identify a plant from an image URI
   * @param {string} imageUri - The URI of the image to analyze
   * @returns {Promise<Object>} The identification result
   */
  async identifyPlant(imageUri) {
    try {
      if (this.mockMode) {
        return await this.getMockIdentificationResult()
      }

      // Create form data for image upload
      const formData = new FormData()
      formData.append("file", {
        uri: imageUri,
        type: "image/jpeg",
        name: "plant_image.jpg",
      })

      // Make API request
      const response = await axios.post(this.apiEndpoint, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 30000, // 30 second timeout
      })

      if (response.status !== 200) {
        throw new Error(`API request failed with status: ${response.status}`)
      }

      return response.data
    } catch (error) {
      console.error("Plant identification error:", error)

      // Fall back to mock data if API request fails
      return this.getMockIdentificationResult()
    }
  }

  /**
   * Get mock identification result for testing
   * @returns {Promise<Object>} Mock identification result
   */
  async getMockIdentificationResult() {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    return {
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
      isNewDiscovery: Math.random() > 0.7, // Randomly generate new discovery for testing
    }
  }

  /**
   * Set the API endpoint
   * @param {string} endpoint - The API endpoint URL
   */
  setApiEndpoint(endpoint) {
    if (endpoint && typeof endpoint === "string") {
      this.apiEndpoint = endpoint
    }
  }

  /**
   * Enable or disable mock mode
   * @param {boolean} enabled - Whether mock mode should be enabled
   */
  setMockMode(enabled) {
    this.mockMode = !!enabled
  }
}

export default new PlantIdentificationService()
