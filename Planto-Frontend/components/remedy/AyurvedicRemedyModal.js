"use client"

import { useState, useEffect } from "react"
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  SafeAreaView,
  ScrollView,
  Dimensions,
  Platform
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { BlurView } from "expo-blur"
import { useTheme } from "../../context/ThemeContext"
import { useLanguage } from "../../context/LanguageContext"
import HealthForm from "./HealthForm"
import RemedyDisplay from "./RemedyDisplay"
import * as Speech from "expo-speech"
// Removed import of Voice from '@react-native-voice/voice'
import LottieView from "lottie-react-native"

const { width, height } = Dimensions.get("window")

const AyurvedicRemedyModal = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme()
  const { language, translations } = useLanguage()
  const [aiResponse, setAiResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [voiceText, setVoiceText] = useState("")
  const [animationVisible, setAnimationVisible] = useState(true)

  useEffect(() => {
    // Removed Voice event handlers and cleanup
    if (isSpeaking) {
      Speech.stop()
    }
  }, [])

  useEffect(() => {
    if (visible) {
      setAnimationVisible(true)
      // Hide animation after 2 seconds when modal opens
      const timer = setTimeout(() => {
        setAnimationVisible(false)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [visible])

  // Stub functions for voice recognition start/stop
  const startVoiceRecognition = async () => {
    // Optionally show a toast or alert that voice recognition is not implemented
    console.warn("Voice recognition is not implemented.")
  }

  const stopVoiceRecognition = async () => {
    console.warn("Voice recognition is not implemented.")
  }

  const processVoiceInput = text => {
    // Simple keyword detection for symptoms
    const lowerText = text.toLowerCase()

    // Check if the voice input contains symptom-related keywords
    if (
      lowerText.includes("headache") ||
      lowerText.includes("fever") ||
      lowerText.includes("cold") ||
      lowerText.includes("cough") ||
      lowerText.includes("pain")
    ) {
      // Extract basic information from voice input
      const formData = {
        name: "Voice User",
        age: "35",
        gender: "Not specified",
        weight: "70",
        height: "170",
        symptoms: text,
        duration: "Recent",
        conditions: "",
        medications: "",
        lifestyle: "Moderate",
        allergies: ""
      }

      // Submit the extracted data
      handleSubmit(formData)
    } else {
      setError(
        "Please describe your symptoms clearly for an Ayurvedic remedy recommendation."
      )
    }
  }

  const handleSubmit = async formData => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        "https://kkp.app.n8n.cloud/webhook/68919224-405d-4dda-a652-bf3438b241c3",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        }
      )

      if (!response.ok) {
        throw new Error("Network response was not ok")
      }

      const data = await response.json()
      console.log("Raw n8n response:", JSON.stringify(data))

      if (data && data.output) {
        setAiResponse(data.output)
        console.log("Setting remedy data:", JSON.stringify(data.output))
      } else if (Array.isArray(data) && data.length > 0 && data[0].output) {
        if (typeof data[0].output === "object") {
          setAiResponse(data[0].output)
          console.log(
            "Setting remedy data from array:",
            JSON.stringify(data[0].output)
          )
        } else {
          try {
            const parsedOutput = JSON.parse(data[0].output)
            setAiResponse(parsedOutput)
            console.log(
              "Setting parsed remedy data:",
              JSON.stringify(parsedOutput)
            )
          } catch (parseError) {
            setAiResponse({ remedy: data[0].output })
            console.log("Using output as plain text")
          }
        }
      } else {
        console.log("Unexpected data format, using as is")
        setAiResponse(data)
      }
    } catch (err) {
      console.error("Error sending form:", err)
      setError("Failed to get remedy. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setAiResponse(null)
    setError(null)
  }

  const speakRemedy = () => {
    if (isSpeaking) {
      Speech.stop()
      setIsSpeaking(false)
      return
    }

    if (!aiResponse) return

    const remedyText = aiResponse.remedy || "No specific remedy provided"

    const options = {
      language: language,
      pitch: 1.0,
      rate: 0.9,
      onDone: () => setIsSpeaking(false),
      onError: error => {
        console.error("Speech error:", error)
        setIsSpeaking(false)
      }
    }

    setIsSpeaking(true)
    Speech.speak(remedyText, options)
  }

  const getTranslatedText = (key, defaultText) => {
    return translations?.[language]?.[key] || defaultText
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <BlurView
        intensity={80}
        style={styles.modalOverlay}
        tint={isDark ? "dark" : "light"}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            {animationVisible && (
              <View style={styles.animationContainer}>
                <LottieView
                  source={{ uri: "https://lottie.host/438b6992-fe7e-46c9-9989-e0264c4888ab/82ji4CfmbZ.lottie" }}
                  autoPlay
                  loop
                  style={styles.animation}
                />
              </View>
            )}

            <View style={styles.modalHeader}>
              <View style={styles.headerLeft}>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Feather name="arrow-left" size={22} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  {getTranslatedText("ayurvedic_remedy", "Ayurvedic Remedy")}
                </Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeIconButton}>
                <Feather name="x" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.voiceControls}>
              <TouchableOpacity
                style={[
                  styles.voiceButton,
                  {
                    backgroundColor: isListening ? colors.destructive : colors.primary
                  }
                ]}
                onPress={isListening ? stopVoiceRecognition : startVoiceRecognition}
              >
                <Feather
                  name={isListening ? "mic-off" : "mic"}
                  size={18}
                  color="#fff"
                />
                <Text style={styles.voiceButtonText}>
                  {isListening
                    ? getTranslatedText("stop_listening", "Stop Listening")
                    : getTranslatedText("voice_input", "Voice Input")}
                </Text>
              </TouchableOpacity>

              {aiResponse && (
                <TouchableOpacity
                  style={[
                    styles.speakButton,
                    {
                      backgroundColor: isSpeaking ? colors.destructive : colors.accent
                    }
                  ]}
                  onPress={speakRemedy}
                >
                  <Feather
                    name={isSpeaking ? "pause" : "volume-2"}
                    size={18}
                    color="#fff"
                  />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView
              style={styles.contentContainer}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {loading ? (
                <View style={styles.loadingContainer}>
                  <LottieView
                    source={{ uri: "https://lottie.host/438b6992-fe7e-46c9-9989-e0264c4888ab/82ji4CfmbZ.lottie" }}
                    autoPlay
                    loop
                    style={styles.loadingAnimation}
                  />
                  <Text style={[styles.loadingText, { color: colors.text }]}>
                    {getTranslatedText(
                      "processing",
                      "Processing your health information..."
                    )}
                  </Text>
                </View>
              ) : !aiResponse ? (
                <HealthForm
                  onSubmit={handleSubmit}
                  loading={loading}
                  error={error}
                />
              ) : (
                <RemedyDisplay remedy={aiResponse} onReset={resetForm} />
              )}
            </ScrollView>
          </View>
        </SafeAreaView>
      </BlurView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  safeArea: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: Platform.OS === "android" ? 25 : 0
  },
  modalContent: {
    width: width * 0.9,
    maxWidth: 400,
    height: height * 0.85,
    borderRadius: 24,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84
  },
  animationContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
    zIndex: 10,
    borderRadius: 24
  },
  animation: {
    width: 150,
    height: 150
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)"
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center"
  },
  closeButton: {
    marginRight: 12
  },
  closeIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.05)"
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold"
  },
  contentContainer: {
    flex: 1
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    minHeight: 300
  },
  loadingAnimation: {
    width: 120,
    height: 120
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: "center"
  },
  voiceControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
    backgroundColor: "rgba(0,0,0,0.02)"
  },
  voiceButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    flex: 1,
    marginRight: 10,
    height: 40,
    justifyContent: "center"
  },
  voiceButtonText: {
    color: "#fff",
    marginLeft: 8,
    fontWeight: "500",
    fontSize: 14
  },
  speakButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center"
  }
})

export default AyurvedicRemedyModal
