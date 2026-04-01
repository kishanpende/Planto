"use client"

import { useEffect, useRef } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, Modal } from "react-native"
import { Feather } from "@expo/vector-icons"
import LottieView from "lottie-react-native"

const { width, height } = Dimensions.get("window")

const AchievementPopup = ({ achievement, onClose, colors }) => {
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.8)).current

  useEffect(() => {
    // Animate entrance
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  const handleClose = () => {
    // Animate exit
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.8,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose()
    })
  }

  return (
    <Modal transparent animationType="none" visible={true} onRequestClose={handleClose}>
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.container,
            {
              backgroundColor: colors.card,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Feather name="x" size={24} color={colors.textSecondary} />
          </TouchableOpacity>

          <Text style={[styles.title, { color: colors.text }]}>Achievement Unlocked!</Text>

          <LottieView
            source={{ uri: "https://assets5.lottiefiles.com/packages/lf20_jhlaooj5.json" }}
            autoPlay
            loop={false}
            style={styles.animation}
          />

          <View style={[styles.achievementContainer, { backgroundColor: colors.primary + "15" }]}>
            <View style={[styles.achievementIconContainer, { backgroundColor: colors.primary }]}>
              <Feather name={achievement.icon || "award"} size={32} color="#fff" />
            </View>

            <Text style={[styles.achievementName, { color: colors.primary }]}>{achievement.name}</Text>

            <Text style={[styles.achievementDescription, { color: colors.text }]}>{achievement.description}</Text>

            <View style={[styles.xpContainer, { backgroundColor: colors.primary + "30" }]}>
              <Feather name="zap" size={16} color={colors.primary} />
              <Text style={[styles.xpText, { color: colors.primary }]}>+{achievement.xpEarned || 100} XP</Text>
            </View>
          </View>

          <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleClose}>
            <Text style={styles.buttonText}>Awesome!</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: width * 0.85,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  animation: {
    width: 150,
    height: 150,
  },
  achievementContainer: {
    width: "100%",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginVertical: 16,
  },
  achievementIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  achievementName: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  achievementDescription: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 22,
  },
  xpContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  xpText: {
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    marginTop: 16,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
})

export default AchievementPopup
