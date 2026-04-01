// utils/3DModelHelper.js
/**
 * Helper functions for 3D model handling
 */

/**
 * Validates if a URL is a valid GLB model URL
 * @param {string} url - The URL to validate
 * @returns {boolean} - Whether the URL is valid
 */
export const isValidModelUrl = (url) => {
    if (!url) return false
  
    // Check if it's a valid URL
    try {
      new URL(url)
    } catch (e) {
      return false
    }
  
    // Check if it's a GLB file
    return url.toLowerCase().endsWith(".glb")
  }
  
  /**
   * Gets a fallback model URL if the provided one is invalid
   * @returns {string} - A fallback model URL
   */
  export const getFallbackModelUrl = () => {
    return "https://modelviewer.dev/shared-assets/models/Astronaut.glb"
  }
  
  /**
   * Gets a list of default plant models
   * @returns {Array} - Array of model objects with label and URL
   */
  export const getDefaultPlantModels = () => {
    return [
      {
        label: "Gorakhmundi",
        url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/gorakhmundi.glb",
      },
      {
        label: "Turmeric Tree",
        url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/turmeric.glb",
      },
      {
        label: "Ginger Plant",
        url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/ginger.glb",
      },
      {
        label: "Camphor Tree",
        url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/camphor.glb",
      },
      {
        label: "Aloe Vera",
        url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/aloevera.glb",
      },
      { label: "Brahmi", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/brahmi.glb" },
      { label: "Camphor Tree", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/camphorTree.glb" },
      { label: "Giloy", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/giloy.glb" },
      { label: "Ginger", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/ginger.glb" },
       { label: "Gokshura", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/gokshura.glb" },
     { label: "Kalmegh", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/kalmegh.glb" },
{ label: "Mandrake", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/mandrake.glb" },
{ label: "Shankhpushpi", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/shankhpushpi.glb" },
{ label: "Ashwagandha", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/ashwagandha.glb" },
{ label: "Gorakhmundi", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/gorakhmundi.glb" },
{ label: "Turmeric Tree", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/turmeric.glb" },
{ label: "Ginger Plant", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/ginger.glb" },
{ label: "Camphor Tree", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/camphor.glb" },
{ label: "Aloe Vera", url: "https://cdn.jsdelivr.net/gh/Kunalpanche/3dmodels@main/aloevera.glb" }
    ]
  }
  
  /**
   * Finds a default model for a plant by name
   * @param {string} plantName - The name of the plant
   * @returns {string|null} - The model URL or null if not found
   */
  export const findModelByPlantName = (plantName) => {
    if (!plantName) return null
  
    const normalizedName = plantName.toLowerCase()
    const models = getDefaultPlantModels()
  
    // Try to find an exact match
    const exactMatch = models.find((model) => model.label.toLowerCase() === normalizedName)
  
    if (exactMatch) return exactMatch.url
  
    // Try to find a partial match
    const partialMatch = models.find(
      (model) => normalizedName.includes(model.label.toLowerCase()) || model.label.toLowerCase().includes(normalizedName),
    )
  
    return partialMatch ? partialMatch.url : null
  }
  
  /**
   * Checks if a model URL is accessible
   * @param {string} url - The URL to check
   * @returns {Promise<boolean>} - Whether the URL is accessible
   */
  export const checkModelUrlAccessible = async (url) => {
    if (!isValidModelUrl(url)) return false
  
    try {
      const response = await fetch(url, { method: "HEAD" })
      return response.ok
    } catch (error) {
      console.error("Error checking model URL:", error)
      return false
    }
  }
  