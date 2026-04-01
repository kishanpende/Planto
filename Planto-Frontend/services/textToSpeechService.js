import * as Speech from "expo-speech"

/**
 * Text-to-Speech service for reading text aloud in multiple languages
 */
class TextToSpeechService {
  constructor() {
    this.isSpeaking = false
    this.isPaused = false
    this.currentUtterance = null
    this.currentLanguage = "en"

    // Language code mapping for speech synthesis
    this.languageMapping = {
      en: "en-US",
      hi: "hi-IN",
      mr: "mr-IN",
      te: "te-IN",
      bn: "bn-IN",
    }
  }

  /**
   * Set the current language for TTS
   * @param {string} languageCode - Language code (en, hi, mr, te, bn)
   */
  setLanguage(languageCode) {
    this.currentLanguage = languageCode
  }

  /**
   * Get the speech language code for the current language
   * @returns {string} - Speech language code
   */
  getSpeechLanguage() {
    return this.languageMapping[this.currentLanguage] || "en-US"
  }

  /**
   * Check if the device supports the current language
   * @returns {Promise<boolean>} - Whether the language is supported
   */
  async isLanguageSupported() {
    try {
      const voices = await Speech.getAvailableVoicesAsync()
      const languageCode = this.getSpeechLanguage()

      return voices.some((voice) => voice.language.startsWith(languageCode.split("-")[0]))
    } catch (error) {
      console.error("Error checking language support:", error)
      return false
    }
  }

  /**
   * Speak text in the current language
   * @param {string} text - Text to speak
   * @param {Object} options - Speech options
   * @returns {Promise<void>}
   */
  async speak(text, options = {}) {
    try {
      // Stop any current speech
      if (this.isSpeaking) {
        await this.stop()
      }

      // Check if language is supported
      const isSupported = await this.isLanguageSupported()

      // Set speech options
      const speechOptions = {
        language: this.getSpeechLanguage(),
        pitch: 1.0,
        rate: 0.9,
        ...options,
      }

      // If language is not supported, try to use English
      if (!isSupported) {
        console.warn(`Language ${this.currentLanguage} not supported, falling back to English`)
        speechOptions.language = "en-US"
      }

      // Start speaking
      this.isSpeaking = true
      this.isPaused = false

      await Speech.speak(text, {
        ...speechOptions,
        onDone: () => {
          this.isSpeaking = false
          this.isPaused = false
          if (options.onDone) options.onDone()
        },
        onError: (error) => {
          console.error("Speech error:", error)
          this.isSpeaking = false
          this.isPaused = false
          if (options.onError) options.onError(error)
        },
      })
    } catch (error) {
      console.error("Error speaking text:", error)
      this.isSpeaking = false
      this.isPaused = false
      if (options.onError) options.onError(error)
    }
  }

  /**
   * Stop speaking
   * @returns {Promise<void>}
   */
  async stop() {
    try {
      await Speech.stop()
      this.isSpeaking = false
      this.isPaused = false
    } catch (error) {
      console.error("Error stopping speech:", error)
    }
  }

  /**
   * Check if TTS is currently speaking
   * @returns {boolean} - Whether TTS is speaking
   */
  isCurrentlySpeaking() {
    return this.isSpeaking && !this.isPaused
  }

  /**
   * Check if TTS is currently paused
   * @returns {boolean} - Whether TTS is paused
   */
  isCurrentlyPaused() {
    return this.isSpeaking && this.isPaused
  }
}

export default new TextToSpeechService()
