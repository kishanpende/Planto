"use client"

import { useState, useEffect, useRef } from "react"
import { TouchableOpacity, StyleSheet, Animated, Easing, View, Text } from "react-native"
import { Feather } from "@expo/vector-icons"
import { useLanguage } from "../../context/LanguageContext"
import AyurvedicRemedyModal from "../remedy/AyurvedicRemedyModal"
import PlantScanModal from "../modals/PlantScanModal"

const FloatingAssistant = ({ navigation, colors }) => {
  const { language, translations } = useLanguage()
  const [isExpanded, setIsExpanded] = useState(false)
  const [showRemedyModal, setShowRemedyModal] = useState(false)
  const [showScanModal, setShowScanModal] = useState(false)
  const scaleAnim = useRef(new Animated.Value(1)).current
  const rotateAnim = useRef(new Animated.Value(0)).current
  const optionsAnim = useRef(new Animated.Value(0)).current
  const lottieRef = useRef(null)

  const getTranslatedText = (key, defaultText) => {
    return translations?.[language]?.[key] || defaultText
  }

  // Add pulse animation effect
  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 1500,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ]),
    )

    pulseAnimation.start()

    return () => {
      pulseAnimation.stop()
    }
  }, [])

  const toggleExpanded = () => {
    const newValue = !isExpanded
    setIsExpanded(newValue)

    // Animate rotation
    Animated.timing(rotateAnim, {
      toValue: newValue ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.inOut(Easing.ease),
    }).start()

    // Animate options visibility
    Animated.timing(optionsAnim, {
      toValue: newValue ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.inOut(Easing.ease),
    }).start()
  }

  const navigateToAssistant = () => {
    setIsExpanded(false)
    if (navigation && navigation.navigate) {
      navigation.navigate("Assistant")
    }
  }

  const openScanModal = () => {
    setIsExpanded(false)
    setShowScanModal(true)
  }

  const openRemedyModal = () => {
    setIsExpanded(false)
    setShowRemedyModal(true)
  }

  const closeRemedyModal = () => {
    setShowRemedyModal(false)
  }

  const rotateInterpolation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "45deg"],
  })

  const translateYOptions = optionsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [80, 0],
  })

  const opacityOptions = optionsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  })

  return (
    <>
      <View style={styles.container}>
        {/* Options buttons that appear when expanded */}
        <Animated.View
          style={[
            styles.optionsContainer,
            {
              opacity: opacityOptions,
              transform: [{ translateY: translateYOptions }],
            },
          ]}
        >
          {/* <TouchableOpacity
            style={[styles.optionButton, { backgroundColor: colors?.primary || "#4CAF50" }]}
            onPress={navigateToAssistant}
          >
            <Feather name="message-circle" size={20} color="#fff" />
            <Text style={styles.optionText}>{getTranslatedText("assistant", "Chat")}</Text>
          </TouchableOpacity> */}

          <TouchableOpacity
            style={[styles.optionButton, { backgroundColor: colors?.accent || "#FF5722" }]}
            onPress={openScanModal}
          >
            <Feather name="camera" size={20} color="#fff" />
            <Text style={styles.optionText}>{getTranslatedText("scan", "Scan")}</Text>
          </TouchableOpacity>

          {/* New Ayurvedic Remedy option */}
          <TouchableOpacity
            style={[styles.optionButton, { backgroundColor: colors?.secondary || "#2196F3" }]}
            onPress={openRemedyModal}
          >
            <Feather name="heart" size={20} color="#fff" />
            <Text style={styles.optionText}>{getTranslatedText("ayurvedic_remedy", "Remedy")}</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Main floating button */}
        <Animated.View
          style={[
            styles.buttonContainer,
            {
              transform: [{ scale: scaleAnim }, { rotate: rotateInterpolation }],
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors?.primary || "#4CAF50" }]}
            onPress={toggleExpanded}
            activeOpacity={0.8}
          >
            <Feather name="plus" size={28} color="#fff" />
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Ayurvedic Remedy Modal */}
      <AyurvedicRemedyModal visible={showRemedyModal} onClose={closeRemedyModal} />
      {/* Plant Scan Modal */}
      <PlantScanModal visible={showScanModal} onClose={() => setShowScanModal(false)} colors={colors} />
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 24,
    right: 24,
    alignItems: "center",
  },
  buttonContainer: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  button: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  optionsContainer: {
    position: "absolute",
    bottom: 70,
    alignItems: "center",
    width: 120,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  optionText: {
    color: "#fff",
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "500",
  },
})

export default FloatingAssistant
