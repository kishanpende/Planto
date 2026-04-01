"use client"

import { useState, useEffect } from "react"
import * as Speech from "expo-speech"
import { useToast } from "../components/ui/toast"

/**
 * Custom hook for text-to-speech functionality
 * @returns {Object} - TTS state and controls
 */
const useTextToSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [currentText, setCurrentText] = useState("")
  const [currentLanguage, setCurrentLanguage] = useState("en-US")
  const { toast } = useToast()

  // Clean up speech when component unmounts
  useEffect(() => {
    return () => {
      if (isSpeaking) {
        Speech.stop()
      }
    }
  }, [isSpeaking])

  const speak = async (text, language = "en-US") => {
    try {
      if (!text || text.trim() === "") {
        return
      }

      // Stop any current speech
      if (isSpeaking) {
        await Speech.stop()
      }

      setCurrentText(text)
      setCurrentLanguage(language)
      setIsSpeaking(true)

      // Get available voices (only works on some platforms)
      const voiceOptions = {}
      try {
        const availableVoices = await Speech.getAvailableVoicesAsync()
        // Try to find a voice for the specified language
        const matchingVoice = availableVoices.find((voice) => voice.language.startsWith(language.split("-")[0]))

        if (matchingVoice) {
          voiceOptions.voice = matchingVoice.identifier
        }
      } catch (error) {
        console.log("Could not get available voices:", error)
        // Continue without voice selection
      }

      await Speech.speak(text, {
        language,
        rate: 0.9, // Slightly slower than normal
        pitch: 1.0,
        ...voiceOptions,
        onDone: () => {
          setIsSpeaking(false)
        },
        onError: (error) => {
          console.error("Speech error:", error)
          setIsSpeaking(false)
          toast({
            title: "Speech Error",
            description: "Failed to speak text",
            variant: "destructive",
          })
        },
      })
    } catch (error) {
      console.error("Error in text-to-speech:", error)
      setIsSpeaking(false)
      toast({
        title: "Speech Error",
        description: "Failed to initialize speech",
        variant: "destructive",
      })
    }
  }

  const stop = async () => {
    try {
      if (isSpeaking) {
        await Speech.stop()
        setIsSpeaking(false)
      }
    } catch (error) {
      console.error("Error stopping speech:", error)
    }
  }

  const toggle = (text, language = "en-US") => {
    if (isSpeaking) {
      stop()
    } else {
      speak(text, language)
    }
  }

  return {
    speak,
    stop,
    toggle,
    isSpeaking,
    currentText,
    currentLanguage,
  }
}

export default useTextToSpeech
