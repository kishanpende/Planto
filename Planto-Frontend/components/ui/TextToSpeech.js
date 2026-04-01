"use client"

import { useState, useEffect } from "react"
import { TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native"
import { Feather } from "@expo/vector-icons"
import * as Speech from "expo-speech"
import { getTranslation } from "../../services/translationServices"

const TextToSpeech = ({ text, language = "en", colors, small = false }) => {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Stop speaking when component unmounts
  useEffect(() => {
    return () => {
      if (isSpeaking) {
        Speech.stop()
      }
    }
  }, [isSpeaking])

  // Map language codes to voice identifiers
  const getVoiceForLanguage = (langCode) => {
    // This is a simplified mapping - in a real app, you would check available voices
    // using Speech.getAvailableVoicesAsync() and match them more precisely
    switch (langCode) {
      case "hi":
        return "hi-IN" // Hindi
      case "es":
        return "es-ES" // Spanish
      case "fr":
        return "fr-FR" // French
      case "de":
        return "de-DE" // German
      case "ja":
        return "ja-JP" // Japanese
      case "zh":
        return "zh-CN" // Chinese
      case "ar":
        return "ar-SA" // Arabic
      case "ru":
        return "ru-RU" // Russian
      default:
        return "en-US" // Default to English
    }
  }

  // Handle text-to-speech
  const handleSpeak = async () => {
    if (isSpeaking) {
      Speech.stop()
      setIsSpeaking(false)
      return
    }

    if (!text) return

    setIsLoading(true)

    try {
      const voice = getVoiceForLanguage(language)

      Speech.speak(text, {
        language: voice,
        rate: 0.9,
        pitch: 1.0,
        onStart: () => {
          setIsSpeaking(true)
          setIsLoading(false)
        },
        onDone: () => {
          setIsSpeaking(false)
        },
        onError: (error) => {
          console.error("Speech error:", error)
          setIsSpeaking(false)
          setIsLoading(false)
        },
      })
    } catch (error) {
      console.error("Error initializing speech:", error)
      setIsLoading(false)
    }
  }

  return (
    <TouchableOpacity
      style={[
        styles.ttsButton,
        small ? styles.smallButton : null,
        { backgroundColor: small ? "transparent" : colors?.card || "#f5f5f5" },
      ]}
      onPress={handleSpeak}
      accessibilityLabel={
        isSpeaking ? getTranslation("Stop speaking", language) : getTranslation("Read aloud", language)
      }
      accessibilityHint={
        isSpeaking
          ? getTranslation("Stop text-to-speech", language)
          : getTranslation("Read text using text-to-speech", language)
      }
      accessibilityRole="button"
    >
      {isLoading ? (
        <ActivityIndicator size={small ? "small" : "small"} color={colors?.primary || "#4CAF50"} />
      ) : (
        <Feather
          name={isSpeaking ? "volume-x" : "volume-2"}
          size={small ? 16 : 20}
          color={colors?.primary || "#4CAF50"}
        />
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  ttsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  smallButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginLeft: 4,
  },
})

export default TextToSpeech
