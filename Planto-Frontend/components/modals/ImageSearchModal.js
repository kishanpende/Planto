"use client"

import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  ActivityIndicator,
  Platform,
  SafeAreaView,
  Animated,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { BlurView } from "expo-blur"
import * as ImagePicker from "expo-image-picker"
import { useTheme } from "../context/ThemeContext"

const ImageSearchModal = ({ visible, onClose, onImageSelect }) => {
  const { colors } = useTheme()

  // States
  const [selectedImage, setSelectedImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [cameraPermission, setCameraPermission] = useState(null)
  const [galleryPermission, setGalleryPermission] = useState(null)

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(100)).current

  // Check permissions when component mounts
  useEffect(() => {
    checkPermissions()
  }, [])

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
      // Reset states when modal closes
      setSelectedImage(null)
      setError(null)
      fadeAnim.setValue(0)
      slideAnim.setValue(100)
    }
  }, [visible])

  // Check camera and gallery permissions
  const checkPermissions = async () => {
    try {
      const cameraStatus = await ImagePicker.requestCameraPermissionsAsync()
      setCameraPermission(cameraStatus.status === "granted")

      const galleryStatus = await ImagePicker.requestMediaLibraryPermissionsAsync()
      setGalleryPermission(galleryStatus.status === "granted")
    } catch (error) {
      console.error("Error checking permissions:", error)
    }
  }

  // Take a picture using the camera
  const takePicture = async () => {
    try {
      if (!cameraPermission) {
        const cameraStatus = await ImagePicker.requestCameraPermissionsAsync()
        setCameraPermission(cameraStatus.status === "granted")

        if (!cameraStatus.status === "granted") {
          setError("Camera permission is required to take pictures")
          return
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedAsset = result.assets[0]
        setSelectedImage(selectedAsset.uri)
        setError(null)
      }
    } catch (error) {
      console.error("Error taking picture:", error)
      setError("Failed to take picture. Please try again.")
    }
  }

  // Pick an image from the gallery
  const pickImage = async () => {
    try {
      if (!galleryPermission) {
        const galleryStatus = await ImagePicker.requestMediaLibraryPermissionsAsync()
        setGalleryPermission(galleryStatus.status === "granted")

        if (!galleryStatus.status === "granted") {
          setError("Gallery permission is required to select images")
          return
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedAsset = result.assets[0]
        setSelectedImage(selectedAsset.uri)
        setError(null)
      }
    } catch (error) {
      console.error("Error picking image:", error)
      setError("Failed to select image. Please try again.")
    }
  }

  // Process the selected image
  const processImage = async () => {
    if (!selectedImage) return

    setLoading(true)

    try {
      // In a real app, you would upload the image to your server or API
      // For now, we'll simulate a delay
      setTimeout(() => {
        setLoading(false)

        // Call the onImageSelect callback with the selected image
        if (onImageSelect) {
          onImageSelect(selectedImage)
        }

        // Close the modal
        handleClose()
      }, 1500)
    } catch (error) {
      console.error("Error processing image:", error)
      setError("Failed to process image. Please try again.")
      setLoading(false)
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
              <Text style={[styles.title, { color: colors.text }]}>Image Search</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Feather name="x" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              {/* Image Preview */}
              {selectedImage ? (
                <View style={styles.previewContainer}>
                  <Image source={{ uri: selectedImage }} style={styles.previewImage} />

                  {loading && (
                    <View style={styles.loadingOverlay}>
                      <ActivityIndicator size="large" color="#fff" />
                      <Text style={styles.loadingText}>Processing image...</Text>
                    </View>
                  )}

                  <TouchableOpacity style={styles.changeImageButton} onPress={() => setSelectedImage(null)}>
                    <BlurView intensity={80} tint="dark" style={styles.blurView}>
                      <Feather name="refresh-cw" size={16} color="#fff" />
                    </BlurView>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={[styles.placeholderContainer, { backgroundColor: colors.muted }]}>
                  <Feather name="image" size={48} color={colors.textSecondary} />
                  <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>
                    Take or select an image to search
                  </Text>
                </View>
              )}

              {/* Error message */}
              {error && (
                <View style={[styles.errorContainer, { backgroundColor: colors.error + "15" }]}>
                  <Feather name="alert-circle" size={18} color={colors.error} />
                  <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
                </View>
              )}

              {/* Image Source Options */}
              {!selectedImage && (
                <View style={styles.optionsContainer}>
                  <TouchableOpacity
                    style={[styles.optionButton, { backgroundColor: colors.card }]}
                    onPress={takePicture}
                  >
                    <View style={[styles.optionIconContainer, { backgroundColor: colors.primary + "15" }]}>
                      <Feather name="camera" size={24} color={colors.primary} />
                    </View>
                    <Text style={[styles.optionText, { color: colors.text }]}>Take a Picture</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={[styles.optionButton, { backgroundColor: colors.card }]} onPress={pickImage}>
                    <View style={[styles.optionIconContainer, { backgroundColor: colors.primary + "15" }]}>
                      <Feather name="image" size={24} color={colors.primary} />
                    </View>
                    <Text style={[styles.optionText, { color: colors.text }]}>Choose from Gallery</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Instructions */}
              {!selectedImage && (
                <View style={styles.instructionsContainer}>
                  <Text style={[styles.instructionsTitle, { color: colors.text }]}>Tips for better results:</Text>
                  <View style={styles.instructionItem}>
                    <Feather name="check-circle" size={16} color={colors.primary} />
                    <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                      Ensure good lighting for clear images
                    </Text>
                  </View>
                  <View style={styles.instructionItem}>
                    <Feather name="check-circle" size={16} color={colors.primary} />
                    <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                      Focus on leaves and flowers for better identification
                    </Text>
                  </View>
                  <View style={styles.instructionItem}>
                    <Feather name="check-circle" size={16} color={colors.primary} />
                    <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                      Avoid shadows and reflections on the plant
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Footer Actions */}
            {selectedImage && (
              <View style={styles.footer}>
                <TouchableOpacity
                  style={[styles.cancelButton, { backgroundColor: colors.muted }]}
                  onPress={() => setSelectedImage(null)}
                >
                  <Text style={[styles.cancelButtonText, { color: colors.text }]}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.searchButton, { backgroundColor: colors.primary }]}
                  onPress={processImage}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Feather name="search" size={16} color="#fff" style={styles.searchButtonIcon} />
                      <Text style={styles.searchButtonText}>Search</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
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
  previewContainer: {
    width: "100%",
    height: 250,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    position: "relative",
  },
  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 12,
    fontSize: 16,
  },
  changeImageButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: "hidden",
  },
  blurView: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderContainer: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  placeholderText: {
    marginTop: 12,
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: 20,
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
  optionsContainer: {
    marginBottom: 16,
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
  optionText: {
    fontSize: 16,
    fontWeight: "500",
  },
  instructionsContainer: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.03)",
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  instructionItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  instructionText: {
    marginLeft: 8,
    fontSize: 14,
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  searchButton: {
    flex: 2,
    flexDirection: "row",
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  searchButtonIcon: {
    marginRight: 8,
  },
  searchButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
})

export default ImageSearchModal
