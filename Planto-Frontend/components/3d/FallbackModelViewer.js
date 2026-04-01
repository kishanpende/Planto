"use client"

import React from "react"
import { View, StyleSheet, Text, Image, TouchableOpacity, Dimensions } from "react-native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"

// This is a fallback component that shows images instead of 3D models
// Use this if you continue to have issues with Three.js
export const FallbackModelViewer = ({ plant }) => {
  const { colors } = useTheme()
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0)

  // Use all available plant images or a placeholder
  const images = plant?.images?.length > 0 ? plant.images : [plant?.mainImage || null]

  const nextImage = () => {
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % images.length)
    }
  }

  const prevImage = () => {
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.imageContainer}>
        {images[currentImageIndex] ? (
          <Image source={{ uri: images[currentImageIndex] }} style={styles.image} resizeMode="contain" />
        ) : (
          <View style={[styles.placeholderContainer, { backgroundColor: colors.border }]}>
            <Feather name="image" size={80} color={colors.textSecondary} />
            <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>No 3D model available</Text>
          </View>
        )}
      </View>

      {images.length > 1 && (
        <View style={styles.controls}>
          <TouchableOpacity style={[styles.controlButton, { backgroundColor: colors.primary }]} onPress={prevImage}>
            <Feather name="chevron-left" size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={[styles.imageCounter, { color: colors.text }]}>
            {currentImageIndex + 1} / {images.length}
          </Text>

          <TouchableOpacity style={[styles.controlButton, { backgroundColor: colors.primary }]} onPress={nextImage}>
            <Feather name="chevron-right" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.infoContainer}>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          3D view is currently unavailable. Showing plant images instead.
        </Text>
      </View>
    </View>
  )
}

const { width, height } = Dimensions.get("window")

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imageContainer: {
    width: width,
    height: height * 0.6,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholderContainer: {
    width: "80%",
    height: "60%",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    marginTop: 16,
    fontSize: 16,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 20,
  },
  imageCounter: {
    fontSize: 16,
  },
  infoContainer: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  infoText: {
    fontSize: 14,
    textAlign: "center",
  },
})
