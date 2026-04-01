"use client"

import { useRef, useEffect } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated, Platform, SafeAreaView } from "react-native"
import { Feather } from "@expo/vector-icons"
import { BlurView } from "expo-blur"
import { useTheme } from "../../context/ThemeContext"

const SearchOptionsModal = ({ visible, onClose, onSelectOption }) => {
  const { colors } = useTheme()

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(100)).current

  // Animate modal entrance and exit
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start()
    } else {
      fadeAnim.setValue(0)
      slideAnim.setValue(100)
    }
  }, [visible])

  // Handle option selection
  const handleOptionSelect = (option) => {
    if (onSelectOption) {
      onSelectOption(option)
    }
    handleClose()
  }

  // Handle close with animation
  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 100,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose()
    })
  }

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
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.text }]}>Search Options</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Feather name="x" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              <TouchableOpacity
                style={[styles.optionButton, { backgroundColor: colors.card }]}
                onPress={() => handleOptionSelect("voice")}
              >
                <View style={[styles.optionIconContainer, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="mic" size={24} color={colors.primary} />
                </View>
                <View style={styles.optionInfo}>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>Voice Search</Text>
                  <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                    Search by speaking the name of a plant
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.optionButton, { backgroundColor: colors.card }]}
                onPress={() => handleOptionSelect("image")}
              >
                <View style={[styles.optionIconContainer, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="camera" size={24} color={colors.primary} />
                </View>
                <View style={styles.optionInfo}>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>Image Search</Text>
                  <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                    Take a photo or upload an image to identify a plant
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.optionButton, { backgroundColor: colors.card }]}
                onPress={() => handleOptionSelect("text")}
              >
                <View style={[styles.optionIconContainer, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="type" size={24} color={colors.primary} />
                </View>
                <View style={styles.optionInfo}>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>Text Search</Text>
                  <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                    Search by typing the name or properties of a plant
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.optionButton, { backgroundColor: colors.card }]}
                onPress={() => handleOptionSelect("scan")}
              >
                <View style={[styles.optionIconContainer, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="maximize" size={24} color={colors.primary} />
                </View>
                <View style={styles.optionInfo}>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>Plant Scanner</Text>
                  <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                    Open the full plant scanner with advanced features
                  </Text>
                </View>
              </TouchableOpacity>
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
    padding: 16,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  optionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
  },
})

export default SearchOptionsModal
