import apiService from "./apiService"
import geminiService from "./geminiService"

// Mock data for development/testing
const getMockFeaturedPlants = (limit, category) => {
  const plants = []
  for (let i = 1; i <= limit; i++) {
    plants.push({
      id: i,
      name: `Mock Plant ${i}`,
      category: category || "all",
      imageUrl: `https://example.com/plant${i}.jpg`,
      description: `This is a mock plant description for plant ${i}.`,
    })
  }
  return plants
}

const getMockSeasonalPlants = (season, limit) => {
  const plants = []
  for (let i = 1; i <= limit; i++) {
    plants.push({
      id: i,
      name: `Mock Seasonal Plant ${i}`,
      season: season,
      imageUrl: `https://example.com/seasonalplant${i}.jpg`,
      description: `This is a mock seasonal plant description for plant ${i}.`,
    })
  }
  return plants
}

const getMockPlantById = (id) => {
  return {
    id: id,
    name: `Mock Plant ${id}`,
    imageUrl: `https://example.com/plant${id}.jpg`,
    description: `This is a mock plant description for plant ${id}.`,
  }
}

const featuredPlantsService = {
  // Get all featured plants
  getFeaturedPlants: async (limit = 10, page = 1, category = null) => {
    try {
      const params = { limit, page }
      if (category && category !== "all") {
        params.category = category
      }

      const response = await apiService.get("/featured-plants", { params })
      return response.data
    } catch (error) {
      console.error("Error fetching featured plants:", error)

      // For development/testing, return mock data if API fails
      return {
        success: true,
        data: getMockFeaturedPlants(limit, category),
        pagination: {
          total: 20,
          page: page,
          pages: 2,
        },
      }
    }
  },

  // Get seasonal featured plants
  getSeasonalPlants: async (season, limit = 10, page = 1) => {
    try {
      const params = { season, limit, page }
      const response = await apiService.get("/featured-plants/seasonal", { params })
      return response.data
    } catch (error) {
      console.error("Error fetching seasonal plants:", error)

      // For development/testing, return mock data if API fails
      return {
        success: true,
        data: getMockSeasonalPlants(season, limit),
        pagination: {
          total: 12,
          page: page,
          pages: 2,
        },
      }
    }
  },

  // Get a single featured plant by ID
  getFeaturedPlantById: async (id) => {
    try {
      // First try the featured-plants endpoint
      const response = await apiService.get(`/featured-plants/${id}`)
      return response.data
    } catch (error) {
      // If not found in featured plants, try the regular plants endpoint
      try {
        console.log(`Plant not found in featured plants, trying regular plants endpoint for ID: ${id}`)
        const response = await apiService.get(`/plants/${id}`)
        return response.data
      } catch (secondError) {
        // Suppress 404 error logging to avoid noisy error messages
        if (secondError.response && secondError.response.status === 404) {
          console.warn(`Plant with ID ${id} not found in both collections, falling back to Gemini service.`)
        } else {
          console.error("Error fetching plant:", secondError)
        }

        // Try to fallback to geminiService for plant info
        try {
          const plantData = await geminiService.processTextQuery(`Information about plant with ID ${id}`)
          // Ensure consistent response format
          return {
            success: true,
            data: plantData || getMockPlantById(id),
          }
        } catch (geminiError) {
          console.error("Error fetching plant data from Gemini service:", geminiError)
        }

        // For development/testing, return mock data if all fails
        return {
          success: true,
          data: getMockPlantById(id),
        }
      }
    }
  },
}

export default featuredPlantsService
