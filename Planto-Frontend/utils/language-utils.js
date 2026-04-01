// Supported languages
export const SUPPORTED_LANGUAGES = [
    { code: "en", name: "English", nativeName: "English" },
    { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
    { code: "mr", name: "Marathi", nativeName: "मराठी" },
    { code: "te", name: "Telugu", nativeName: "తెలుగు" },
    { code: "bn", name: "Bengali", nativeName: "বাংলা" },
  ]
  
  // Get language display name
  export const getLanguageDisplay = (languageCode) => {
    const language = SUPPORTED_LANGUAGES.find((lang) => lang.code === languageCode)
    return language ? language.nativeName : "English"
  }
  
  // Get language code for voice recognition
  export const getVoiceLanguageCode = (languageCode) => {
    switch (languageCode) {
      case "hi":
        return "hi-IN"
      case "mr":
        return "mr-IN"
      case "te":
        return "te-IN"
      case "bn":
        return "bn-IN"
      default:
        return "en-US"
    }
  }
  
  // Get placeholder text based on language
  export const getSearchPlaceholder = (languageCode) => {
    switch (languageCode) {
      case "hi":
        return "पौधों की खोज करें..."
      case "mr":
        return "वनस्पती शोधा..."
      case "te":
        return "మొక్కలను శోధించండి..."
      case "bn":
        return "উদ্ভিদ অনুসন্ধান করুন..."
      default:
        return "Search for plants..."
    }
  }
  