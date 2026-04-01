"use client"

import { useState, useCallback } from "react"
import { useToast } from "../components/ui/toast"

/**
 * Custom hook for translation functionality
 * @returns {Object} - Translation state and functions
 */
const useTranslation = () => {
  const [translatedContent, setTranslatedContent] = useState(null)
  const [isTranslating, setIsTranslating] = useState(false)
  const { toast } = useToast()

  // Function to translate plant content
  const translatePlantContent = useCallback(async (plant, targetLanguage) => {
    if (!plant || targetLanguage === "en") {
      setTranslatedContent(null)
      return
    }

    setIsTranslating(true)

    try {
      // Prepare content to translate
      const contentToTranslate = {
        description: plant.description || "",
        benefits: plant.benefits || [],
        uses: plant.uses || [],
        preparation: plant.preparation || "",
        sideEffects: plant.sideEffects || "",
        history: plant.history || "",
      }

      // Call translation API
      const response = await fetch(process.env.TRANSLATION_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: contentToTranslate,
          targetLanguage,
        }),
      })

      if (!response.ok) {
        throw new Error("Translation failed")
      }

      const result = await response.json()
      setTranslatedContent(result.translatedContent)
    } catch (error) {
      console.error("Translation error:", error)

      // Fallback to client-side translation simulation for demo
      // In a real app, you would use a proper translation service
      simulateTranslation(plant, targetLanguage)

      toast({
        title: "Translation Notice",
        description: "Using simulated translation for demonstration",
        variant: "default",
      })
    } finally {
      setIsTranslating(false)
    }
  }, [])

  // Function to translate a single text string
  const translateText = useCallback(async (text, targetLanguage) => {
    if (!text || targetLanguage === "en") {
      return text
    }

    try {
      // Call translation API
      const response = await fetch(process.env.TRANSLATION_TEXT_API_URL || "https://api.arveda.app/translate/text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          targetLanguage,
        }),
      })

      if (!response.ok) {
        throw new Error("Translation failed")
      }

      const result = await response.json()
      return result.translatedText
    } catch (error) {
      console.error("Text translation error:", error)

      // Fallback to simulated translation
      return simulateTextTranslation(text, targetLanguage)
    }
  }, [])

  // Simulate translation for demo purposes
  const simulateTranslation = (plant, targetLanguage) => {
    // This is just a placeholder that adds a prefix to show translation happened
    // In a real app, you would use a proper translation service
    const prefix = getLanguagePrefix(targetLanguage)

    setTranslatedContent({
      description: plant.description ? `${prefix}: ${plant.description}` : "",
      benefits: plant.benefits ? plant.benefits.map((b) => `${prefix}: ${b}`) : [],
      uses: plant.uses ? plant.uses.map((u) => `${prefix}: ${u}`) : [],
      preparation: plant.preparation ? `${prefix}: ${plant.preparation}` : "",
      sideEffects: plant.sideEffects ? `${prefix}: ${plant.sideEffects}` : "",
      history: plant.history ? `${prefix}: ${plant.history}` : "",
    })
  }

  // Simulate text translation
  const simulateTextTranslation = (text, targetLanguage) => {
    const prefix = getLanguagePrefix(targetLanguage)
    return `${prefix}: ${text}`
  }

  // Helper to get language prefix for simulation
  const getLanguagePrefix = (languageCode) => {
    const prefixes = {
      hi: "[हिंदी]",
      mr: "[मराठी]",
      te: "[తెలుగు]",
      bn: "[বাংলা]",
      ta: "[தமிழ்]",
      gu: "[ગુજરાતી]",
      kn: "[ಕನ್ನಡ]",
      ml: "[മലയാളം]",
    }

    return prefixes[languageCode] || `[${languageCode}]`
  }

  return {
    translatedContent,
    isTranslating,
    translatePlantContent,
    translateText,
  }
}

export default useTranslation
