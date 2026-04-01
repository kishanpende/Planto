"use client"

import { useState, useRef, useEffect } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated, Easing, Platform, SafeAreaView } from "react-native"
import { Feather } from "@expo/vector-icons"
import { BlurView } from "expo-blur"
import { useTheme } from "../../context/ThemeContext"
import { useLanguage } from "../../context/LanguageContext"

const VoiceSearchModal = ({ visible, onClose, onResult }) => {
  const { colors } = useTheme()
  const { currentLanguage } = useLanguage()

  // States
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [error, setError] = useState(null)

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.9)).current
  const pulseAnim = useRef(new Animated.Value(1)).current
  const waveAnim1 = useRef(new Animated.Value(0)).current
  const waveAnim2 = useRef(new Animated.Value(0)).current
  const waveAnim3 = useRef(new Animated.Value(0)).current

  // Animate modal entrance and exit
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start()
    } else {
      setIsListening(false)
      setTranscript("")
      setError(null)
      fadeAnim.setValue(0)
      scaleAnim.setValue(0.9)
    }
  }, [visible])

  // Start/stop pulse animation based on listening state
  useEffect(() => {
    let pulseAnimation
    let waveAnimation1
    let waveAnimation2
    let waveAnimation3

    if (isListening) {
      // Pulse animation for the mic button
      pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      )

      // Wave animations
      waveAnimation1 = Animated.loop(
        Animated.sequence([
          Animated.timing(waveAnim1, {
            toValue: 1,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(waveAnim1, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      )

      waveAnimation2 = Animated.loop(
        Animated.sequence([
          Animated.timing(waveAnim2, {
            toValue: 1,
            duration: 1000,
            delay: 300,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(waveAnim2, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      )

      waveAnimation3 = Animated.loop(
        Animated.sequence([
          Animated.timing(waveAnim3, {
            toValue: 1,
            duration: 1000,
            delay: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(waveAnim3, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      )

      pulseAnimation.start()
      waveAnimation1.start()
      waveAnimation2.start()
      waveAnimation3.start()

      // Simulate voice recognition (in a real app, you would use a speech recognition library)
      simulateVoiceRecognition()
    }

    return () => {
      if (pulseAnimation) pulseAnimation.stop()
      if (waveAnimation1) waveAnimation1.stop()
      if (waveAnimation2) waveAnimation2.stop()
      if (waveAnimation3) waveAnimation3.stop()
    }
  }, [isListening])

  // Simulate voice recognition
  const simulateVoiceRecognition = () => {
    // In a real app, you would use a speech recognition library like react-native-voice
    // For now, we'll simulate it with a timeout

    // Clear any previous transcript
    setTranscript("")

    // Simulate listening for 3 seconds
    setTimeout(() => {
      if (!isListening) return

      // Generate a random plant name as the transcript
      const plantNames = ["Tulsi", "Aloe Vera", "Neem", "Ashwagandha", "Brahmi", "Shatavari", "Ginger", "Turmeric"]

      const randomPlant = plantNames[Math.floor(Math.random() * plantNames.length)]
      setTranscript(randomPlant)

      // Stop listening
      setIsListening(false)

      // Wait a moment before returning the result
      setTimeout(() => {
        if (onResult) {
          onResult(randomPlant)
        }

        // Close the modal after returning the result
        handleClose()
      }, 1500)
    }, 3000)
  }

  // Toggle listening state
  const toggleListening = () => {
    if (isListening) {
      setIsListening(false)
    } else {
      setError(null)
      setIsListening(true)
    }
  }

  // Handle close with animation
  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 0.9,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose()
    })
  }

  // Wave scale interpolation
  const wave1Scale = waveAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.5],
  })

  const wave2Scale = waveAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.8],
  })

  const wave3Scale = waveAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.1],
  })

  // Wave opacity interpolation
  const wave1Opacity = waveAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 0],
  })

  const wave2Opacity = waveAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0],
  })

  const wave3Opacity = waveAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0],
  })

  return (
    <Modal visible={visible} transparent={true} animationType="none" onRequestClose={handleClose}>
      <SafeAreaView style={styles.container}>
        <BlurView intensity={Platform.OS === "ios" ? 50 : 100} tint="dark" style={styles.blurContainer}>
          <Animated.View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.background,
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.text }]}>Voice Search</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Feather name="x" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              {/* Voice visualization */}
              <View style={styles.voiceVisualization}>
                {isListening && (
                  <>
                    <Animated.View
                      style={[
                        styles.wave,
                        {
                          borderColor: colors.primary,
                          transform: [{ scale: wave1Scale }],
                          opacity: wave1Opacity,
                        },
                      ]}
                    />
                    <Animated.View
                      style={[
                        styles.wave,
                        {
                          borderColor: colors.primary,
                          transform: [{ scale: wave2Scale }],
                          opacity: wave2Opacity,
                        },
                      ]}
                    />
                    <Animated.View
                      style={[
                        styles.wave,
                        {
                          borderColor: colors.primary,
                          transform: [{ scale: wave3Scale }],
                          opacity: wave3Opacity,
                        },
                      ]}
                    />
                  </>
                )}

                {/* Mic button */}
                <Animated.View
                  style={[styles.micButtonContainer, { transform: [{ scale: isListening ? pulseAnim : 1 }] }]}
                >
                  <TouchableOpacity
                    style={[styles.micButton, { backgroundColor: isListening ? colors.error : colors.primary }]}
                    onPress={toggleListening}
                  >
                    <Feather name={isListening ? "square" : "mic"} size={28} color="#fff" />
                  </TouchableOpacity>
                </Animated.View>
              </View>

              {/* Transcript */}
              <View style={styles.transcriptContainer}>
                {transcript ? (
                  <Text style={[styles.transcript, { color: colors.text }]}>"{transcript}"</Text>
                ) : (
                  <Text style={[styles.instruction, { color: colors.textSecondary }]}>
                    {isListening ? "Listening..." : "Tap the microphone and start speaking"}
                  </Text>
                )}
              </View>

              {/* Error message */}
              {error && (
                <View style={[styles.errorContainer, { backgroundColor: colors.error + "15" }]}>
                  <Feather name="alert-circle" size={18} color={colors.error} />
                  <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
                </View>
              )}

              {/* Language indicator */}
              <View style={styles.languageContainer}>
                <Text style={[styles.languageLabel, { color: colors.textSecondary }]}>Listening in:</Text>
                <View style={[styles.languageTag, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="globe" size={14} color={colors.primary} style={styles.languageIcon} />
                  <Text style={[styles.languageText, { color: colors.primary }]}>
                    {currentLanguage === "en"
                      ? "English"
                      : currentLanguage === "hi"
                        ? "हिंदी"
                        : currentLanguage === "mr"
                          ? "मराठी"
                          : currentLanguage === "te"
                            ? "తెలుగు"
                            : currentLanguage === "bn"
                              ? "বাংলা"
                              : "English"}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>Speak clearly for better results</Text>
            </View>
          </Animated.View>
        </BlurView>
      </SafeAreaView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  blurContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "90%",
    maxWidth: 400,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 24,
    alignItems: "center",
  },
  voiceVisualization: {
    width: 120,
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  wave: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 60,
    borderWidth: 2,
  },
  micButtonContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  micButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  transcriptContainer: {
    minHeight: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  transcript: {
    fontSize: 24,
    fontWeight: "600",
    textAlign: "center",
  },
  instruction: {
    fontSize: 16,
    textAlign: "center",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    marginLeft: 8,
    fontSize: 14,
  },
  languageContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  languageLabel: {
    fontSize: 14,
    marginRight: 8,
  },
  languageTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  languageIcon: {
    marginRight: 4,
  },
  languageText: {
    fontSize: 14,
    fontWeight: "500",
  },
  footer: {
    padding: 16,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  footerText: {
    fontSize: 14,
  },
})

export default VoiceSearchModal
