"use client"

import { useState, useEffect, useRef } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Platform, Dimensions } from "react-native"
import { Feather } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { Camera } from "expo-camera"
import * as ImagePicker from "expo-image-picker"
import { useTheme } from "../../context/ThemeContext"
import { useLanguage } from "../../context/LanguageContext"
import { useToast } from "../../components/ui/toast"
import { LinearGradient } from "expo-linear-gradient"
import geminiService from "../../services/geminiService"
import LanguageSelectorModal from "../../components/modals/LanguageSelectorModal"

const { width, height } = Dimensions.get("window")

const ScanScreen = () => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { language, changeLanguage, translations } = useLanguage()
  const { toast } = useToast()

  const [hasPermission, setHasPermission] = useState(null)
  const [cameraType, setCameraType] = useState(Camera.Constants.Type.back)
  const [flashMode, setFlashMode] = useState(Camera.Constants.FlashMode.off)
  const [isCameraReady, setIsCameraReady] = useState(false)
  const [isCapturing, setIsCapturing] = useState(false)
  const [capturedImage, setCapturedImage] = useState(null)
  const [identifiedPlant, setIdentifiedPlant] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [showLanguageModal, setShowLanguageModal] = useState(false)

  const cameraRef = useRef(null)

  // Get translated text
  const getTranslatedText = (key, defaultText) => {
    return translations?.[language]?.[key] || defaultText
  }

  useEffect(() => {
    ;(async () => {
      const { status } = await Camera.requestCameraPermissionsAsync()
      setHasPermission(status === "granted")
    })()
  }, [])

  const onCameraReady = () => {
    setIsCameraReady(true)
  }

  const takePicture = async () => {
    if (cameraRef.current && isCameraReady && !isCapturing) {
      setIsCapturing(true)
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
          skipProcessing: false,
        })
        setCapturedImage(photo.uri)
        processImage(photo.uri)
      } catch (error) {
        console.error("Error taking picture:", error)
        toast({
          title: getTranslatedText("error", "Error"),
          description: getTranslatedText("camera_error", "Failed to capture image. Please try again."),
          variant: "destructive",
        })
        setIsCapturing(false)
      }
    }
  }

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setCapturedImage(result.assets[0].uri)
        processImage(result.assets[0].uri)
      }
    } catch (error) {
      console.error("Error picking image:", error)
      toast({
        title: getTranslatedText("error", "Error"),
        description: getTranslatedText("gallery_error", "Failed to select image. Please try again."),
        variant: "destructive",
      })
    }
  }

  const processImage = async (imageUri) => {
    setIsProcessing(true)
    try {
      toast({
        title: getTranslatedText("processing", "Processing"),
        description: getTranslatedText("analyzing_image", "Analyzing plant image..."),
        variant: "default",
      })

      // Process the image with Gemini API in the selected language
      const plantData = await geminiService.processImage(imageUri, language)

      // Create a plant object with the image and Gemini data
      const plant = {
        _id: "identified-plant",
        name: plantData.name || getTranslatedText("identified_plant", "Identified Plant"),
        scientificName: plantData.scientificName || "",
        family: plantData.family || "",
        description: plantData.description || "",
        properties: plantData.properties || "",
        uses: plantData.uses || "",
        benefits: plantData.benefits || "",
        precautions: plantData.precautions || "",
        mainImage: imageUri,
      }

      setIdentifiedPlant(plant)
      setIsProcessing(false)

      toast({
        title: getTranslatedText("success", "Success"),
        description: getTranslatedText("plant_identified", "Plant identified successfully!"),
        variant: "success",
      })
    } catch (error) {
      console.error("Error processing image:", error)
      setIsProcessing(false)
      toast({
        title: getTranslatedText("error", "Error"),
        description: getTranslatedText(
          "identification_error",
          "Failed to identify plant. Please try again with a clearer image.",
        ),
        variant: "destructive",
      })
    }
  }

  const resetCamera = () => {
    setCapturedImage(null)
    setIdentifiedPlant(null)
  }

  const toggleCameraType = () => {
    setCameraType(cameraType === Camera.Constants.Type.back ? Camera.Constants.Type.front : Camera.Constants.Type.back)
  }

  const toggleFlashMode = () => {
    setFlashMode(
      flashMode === Camera.Constants.FlashMode.off ? Camera.Constants.FlashMode.on : Camera.Constants.FlashMode.off,
    )
  }

  const viewPlantDetails = () => {
    if (identifiedPlant) {
      navigation.navigate("PlantDetail", { plantId: identifiedPlant._id, plant: identifiedPlant })
    }
  }

  const handleLanguageChange = (selectedLanguage) => {
    changeLanguage(selectedLanguage)
    setShowLanguageModal(false)
    toast({
      title: getTranslatedText("language_changed", "Language Changed"),
      description: getTranslatedText("scan_language_changed", "Plant identification language updated"),
      variant: "success",
    })
  }

  if (hasPermission === null) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.permissionText, { color: colors.text }]}>
          {getTranslatedText("requesting_permission", "Requesting camera permission...")}
        </Text>
      </View>
    )
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Feather name="camera-off" size={64} color={colors.textSecondary} />
        <Text style={[styles.permissionText, { color: colors.text }]}>
          {getTranslatedText("no_camera_access", "No access to camera")}
        </Text>
        <TouchableOpacity
          style={[styles.permissionButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.permissionButtonText}>{getTranslatedText("go_back", "Go Back")}</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: "transparent" }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{getTranslatedText("plant_scanner", "Plant Scanner")}</Text>
        <TouchableOpacity style={styles.languageButton} onPress={() => setShowLanguageModal(true)}>
          <Feather name="globe" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {capturedImage ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: capturedImage }} style={styles.previewImage} />

          {isProcessing ? (
            <View style={styles.processingOverlay}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.processingText}>
                {getTranslatedText("identifying_plant", "Identifying plant...")}
              </Text>
            </View>
          ) : identifiedPlant ? (
            <View style={styles.resultContainer}>
              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.7)", "rgba(0,0,0,0.9)"]}
                style={styles.resultGradient}
              >
                <Text style={styles.plantName}>{identifiedPlant.name}</Text>
                <Text style={styles.scientificName}>{identifiedPlant.scientificName}</Text>

                <View style={styles.resultButtons}>
                  <TouchableOpacity
                    style={[styles.resultButton, { backgroundColor: "rgba(255,255,255,0.2)" }]}
                    onPress={resetCamera}
                  >
                    <Feather name="refresh-cw" size={20} color="#fff" />
                    <Text style={styles.resultButtonText}>{getTranslatedText("scan_again", "Scan Again")}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.resultButton, { backgroundColor: colors.primary }]}
                    onPress={viewPlantDetails}
                  >
                    <Feather name="info" size={20} color="#fff" />
                    <Text style={styles.resultButtonText}>{getTranslatedText("view_details", "View Details")}</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </View>
          ) : (
            <View style={styles.previewButtons}>
              <TouchableOpacity style={styles.previewButton} onPress={resetCamera}>
                <Feather name="x" size={24} color="#fff" />
                <Text style={styles.previewButtonText}>{getTranslatedText("cancel", "Cancel")}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.previewButton, { backgroundColor: colors.primary }]}
                onPress={() => processImage(capturedImage)}
              >
                <Feather name="check" size={24} color="#fff" />
                <Text style={styles.previewButtonText}>{getTranslatedText("use_photo", "Use Photo")}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : (
        <>
          <Camera
            ref={cameraRef}
            style={styles.camera}
            type={cameraType}
            flashMode={flashMode}
            onCameraReady={onCameraReady}
            ratio="4:3"
          >
            <View style={styles.cameraOverlay}>
              <View style={styles.scanFrame}>
                <View style={[styles.scanCorner, styles.topLeft]} />
                <View style={[styles.scanCorner, styles.topRight]} />
                <View style={[styles.scanCorner, styles.bottomLeft]} />
                <View style={[styles.scanCorner, styles.bottomRight]} />
              </View>

              <Text style={styles.instructionText}>
                {getTranslatedText("camera_instruction", "Position the plant in the frame for identification")}
              </Text>

              <View style={styles.cameraControls}>
                <TouchableOpacity style={styles.controlButton} onPress={toggleFlashMode}>
                  <Feather
                    name={flashMode === Camera.Constants.FlashMode.on ? "zap" : "zap-off"}
                    size={24}
                    color="#fff"
                  />
                </TouchableOpacity>

                <TouchableOpacity style={styles.captureButton} onPress={takePicture} disabled={isCapturing}>
                  {isCapturing ? (
                    <ActivityIndicator size="large" color="#fff" />
                  ) : (
                    <View style={styles.captureButtonInner} />
                  )}
                </TouchableOpacity>

                <TouchableOpacity style={styles.controlButton} onPress={pickImage}>
                  <Feather name="image" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          </Camera>

          <View style={styles.languageInfo}>
            <Feather name="info" size={16} color="#fff" />
            <Text style={styles.languageInfoText}>
              {getTranslatedText("language_info", "Plant identification will be in")}{" "}
              <Text style={styles.languageHighlight}>
                {language === "en"
                  ? "English"
                  : language === "hi"
                    ? "Hindi"
                    : language === "mr"
                      ? "Marathi"
                      : language === "te"
                        ? "Telugu"
                        : language === "bn"
                          ? "Bengali"
                          : "Sanskrit"}
              </Text>
            </Text>
          </View>
        </>
      )}

      {/* Language Selector Modal */}
      <LanguageSelectorModal
        visible={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onSelectLanguage={handleLanguageChange}
        currentLanguage={language}
        colors={colors}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 50 : 16,
    paddingBottom: 16,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
  },
  languageButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 100,
    paddingBottom: 40,
  },
  scanFrame: {
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: 20,
    position: "relative",
  },
  scanCorner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: "#fff",
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderBottomWidth: 0,
    borderRightWidth: 0,
    borderTopLeftRadius: 20,
  },
  topRight: {
    top: 0,
    right: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderTopRightRadius: 20,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderTopWidth: 0,
    borderRightWidth: 0,
    borderBottomLeftRadius: 20,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderBottomRightRadius: 20,
  },
  instructionText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  cameraControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    paddingHorizontal: 20,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff",
  },
  previewContainer: {
    flex: 1,
    position: "relative",
  },
  previewImage: {
    flex: 1,
    resizeMode: "cover",
  },
  previewButtons: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  previewButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  previewButtonText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 8,
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  processingText: {
    color: "#fff",
    fontSize: 18,
    marginTop: 16,
  },
  resultContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  resultGradient: {
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
  },
  plantName: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  scientificName: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 16,
    fontStyle: "italic",
    marginBottom: 16,
  },
  resultButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  resultButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 8,
  },
  resultButtonText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 8,
  },
  permissionText: {
    fontSize: 18,
    marginTop: 20,
    textAlign: "center",
    paddingHorizontal: 40,
  },
  permissionButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 20,
  },
  permissionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  languageInfo: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 40 : 20,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  languageInfoText: {
    color: "#fff",
    fontSize: 14,
    marginLeft: 8,
  },
  languageHighlight: {
    fontWeight: "bold",
    color: "#fff",
  },
})

export default ScanScreen
