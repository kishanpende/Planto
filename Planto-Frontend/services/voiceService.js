const voiceService = {
  // Placeholder methods after removing Expo voice dependencies
  initializeRecording: async () => {
    console.warn("Voice recording is disabled.")
    return null
  },

  startRecording: async () => {
    console.warn("Voice recording is disabled.")
    return false
  },

  stopRecording: async () => {
    console.warn("Voice recording is disabled.")
    return null
  },

  audioToBase64: async () => {
    console.warn("Voice recording is disabled.")
    return null
  },

  sendAudioToBackend: async () => {
    console.warn("Voice recording is disabled.")
    return null
  },

  speakResponse: async () => {
    console.warn("Text-to-speech is disabled.")
  },

  stopSpeaking: async () => {
    console.warn("Text-to-speech is disabled.")
  },
}

export default voiceService
