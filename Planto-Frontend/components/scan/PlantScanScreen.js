"use client"
import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
  StatusBar
} from "react-native"
import { Camera } from "expo-camera"
import * as ImagePicker from "expo-image-picker"
import { Feather } from "@expo/vector-icons"
import * as ImageManipulator from "expo-image-manipulator"
import { useNavigation } from "@react-navigation/native"

const PlantScanScreen = ({ onScanComplete, onClose }) => {
  const navigation = useNavigation()
  const cameraRef = useRef(null)

  const [hasPermission, setHasPermission] = useState(null)
  const [cameraType, setCameraType] = useState(Camera.Constants.Type.back)
  const [flash, setFlash] = useState(Camera.Constants.FlashMode.off)
  const [capturedImage, setCapturedImage] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [cameraReady, setCameraReady] = useState(false)
  const [cameraError, setCameraError] = useState(null)

  useEffect(() => {
    const requestPermissions = async () => {
      try {
        const {
          status: cameraStatus
        } = await Camera.requestCameraPermissionsAsync()
        const {
          status: libraryStatus
        } = await ImagePicker.requestMediaLibraryPermissionsAsync()

        setHasPermission(cameraStatus === "granted")

        if (cameraStatus !== "granted") {
          setCameraError("Camera permission is needed to scan plants")
        }
      } catch (error) {
        console.error("Error requesting permissions:", error)
        setCameraError("Failed to request permissions")
        setHasPermission(false)
      }
    }

    requestPermissions()

    return () => {
      // Reset state when component unmounts
      setCapturedImage(null)
    }
  }, [])

  const onCameraReady = () => {
    console.log("Camera is ready")
    setCameraReady(true)
  }

  const onCameraError = error => {
    console.error("Camera error:", error)
    setCameraError(error.toString())
  }

  const takePicture = async () => {
    if (!cameraRef.current) {
      setCameraError("Camera is not initialized. Please restart the app.")
      return
    }

    if (!cameraReady) {
      setCameraError("Please wait for the camera to initialize")
      return
    }

    try {
      setCameraError(null)

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        base64: true,
        exif: false
      })

      // Process the image to ensure it's not too large
      const processedImage = await optimizeImage(photo)
      setCapturedImage(processedImage)
    } catch (error) {
      console.error("Error taking picture:", error)
      setCameraError("Failed to capture image. Please try again.")
    }
  }

  const optimizeImage = async image => {
    try {
      console.log("Original image dimensions:", image.width, "x", image.height)

      // Resize the image to reduce file size while maintaining quality
      const manipResult = await ImageManipulator.manipulateAsync(
        image.uri, // Resize to reasonable dimensions
        [{ resize: { width: 800 } }],
        {
          compress: 0.7,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true
        }
      )

      console.log(
        "Processed image dimensions:",
        manipResult.width,
        "x",
        manipResult.height
      )
      return manipResult
    } catch (error) {
      console.error("Error optimizing image:", error)
      // Return original image if optimization fails
      return image
    }
  }

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        // Optimize the selected image
        const optimizedImage = await optimizeImage(result.assets[0])
        setCapturedImage(optimizedImage)
      }
    } catch (error) {
      console.error("Error picking image:", error)
      setCameraError("Failed to pick image from gallery")
    }
  }

  const scanPlant = async () => {
    if (!capturedImage || !capturedImage.base64) {
      setCameraError("Please capture or select an image first")
      return
    }

    setScanning(true)

    try {
      const imageBase64 = capturedImage.base64

      // Validate image data
      if (!imageBase64 || imageBase64.length < 1000) {
        throw new Error("Invalid image data: Base64 string is too short")
      }

      // In a real app, this would call your API service
      // For now, we'll simulate a successful response
      setTimeout(() => {
        // Mock plant data
        const plantData = {
          plant: {
            _id: "mock-plant-id",
            name: "Tulsi (Holy Basil)",
            scientificName: "Ocimum sanctum",
            family: "Lamiaceae",
            rarity: "Common",
            description:
              "Tulsi is a sacred plant in Hindu belief. It is widely known for its medicinal properties and is used in Ayurvedic medicine.",
            medicinalProperties:
              "Anti-inflammatory, antibacterial, adaptogenic, and immune-boosting properties.",
            mainImage:
              "https://images.unsplash.com/photo-1592496001020-d31bd830651f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
          },
          confidence: 0.85,
          isNewDiscovery: false
        }

        onScanComplete(plantData)
      }, 2000)
    } catch (error) {
      console.error("Error scanning plant:", error)
      setCameraError("Failed to scan plant. Please try again.")
    } finally {
      setScanning(false)
    }
  }

  const resetScan = () => {
    setCapturedImage(null)
  }

  const toggleCameraType = () => {
    setCameraType(
      cameraType === Camera.Constants.Type.back
        ? Camera.Constants.Type.front
        : Camera.Constants.Type.back
    )
  }

  const toggleFlash = () => {
    setFlash(
      flash === Camera.Constants.FlashMode.off
        ? Camera.Constants.FlashMode.on
        : Camera.Constants.FlashMode.off
    )
  }

  const retryCamera = async () => {
    try {
      setCameraError(null)
      setCameraReady(false)

      // Re-request permissions
      const { status } = await Camera.requestCameraPermissionsAsync()
      setHasPermission(status === "granted")

      // Force re-render of camera
      setCameraType(Camera.Constants.Type.back)
    } catch (error) {
      console.error("Error resetting camera:", error)
      setCameraError("Could not reset camera. Please restart the app.")
    }
  }

  if (hasPermission === null) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" }
        ]}
      >
        <StatusBar barStyle="dark-content" backgroundColor="#f9f9f9" />
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={{ marginTop: 20, color: "#212121" }}>
          Requesting camera permission...
        </Text>
      </SafeAreaView>
    )
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#f9f9f9" />
        <Feather name="camera-off" size={64} color="#212121" />
        <Text style={styles.permissionText}>
          Camera access is required to scan plants
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={async () => {
            const { status } = await Camera.requestCameraPermissionsAsync()
            setHasPermission(status === "granted")
          }}
        >
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.permissionButton, styles.outlineButton]}
          onPress={pickImage}
        >
          <Text style={styles.outlineButtonText}>Use Gallery Instead</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f9f9f9" />

      {!capturedImage ? (
        // Camera View
        <View style={styles.cameraContainer}>
          {cameraError ? (
            <View style={styles.cameraErrorContainer}>
              <Feather name="camera-off" size={50} color="#F44336" />
              <Text style={styles.cameraErrorText}>
                Camera initialization failed
              </Text>
              <Text style={styles.cameraErrorSubtext}>
                {typeof cameraError === "string"
                  ? cameraError
                  : "Please try again or use gallery"}
              </Text>
              <View style={styles.cameraErrorButtons}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={retryCamera}
                >
                  <Text style={styles.actionButtonText}>Try Again</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.outlineButton]}
                  onPress={pickImage}
                >
                  <Text style={styles.outlineButtonText}>Use Gallery</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <Camera
              ref={cameraRef}
              style={styles.camera}
              type={cameraType}
              flashMode={flash}
              onCameraReady={onCameraReady}
              onMountError={onCameraError}
            >
              <View style={styles.cameraControls}>
                <TouchableOpacity
                  style={styles.cameraButton}
                  onPress={toggleCameraType}
                >
                  <Feather name="refresh-cw" size={24} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cameraButton}
                  onPress={toggleFlash}
                >
                  <Feather
                    name={
                      flash === Camera.Constants.FlashMode.on
                        ? "zap"
                        : "zap-off"
                    }
                    size={24}
                    color="#fff"
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.scanFrame}>
                <View style={styles.scanCorner} />
                <View style={[styles.scanCorner, styles.topRight]} />
                <View style={[styles.scanCorner, styles.bottomLeft]} />
                <View style={[styles.scanCorner, styles.bottomRight]} />

                {!cameraReady && (
                  <View style={styles.cameraInitializing}>
                    <ActivityIndicator size="large" color="#fff" />
                    <Text style={styles.cameraInitializingText}>
                      Initializing camera...
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.captureContainer}>
                <TouchableOpacity
                  style={styles.galleryButton}
                  onPress={pickImage}
                >
                  <Feather name="image" size={24} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.captureButton,
                    !cameraReady && styles.captureButtonDisabled
                  ]}
                  onPress={takePicture}
                  disabled={!cameraReady}
                >
                  <View style={styles.captureButtonInner} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                  <Feather name="x" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
            </Camera>
          )}
        </View>
      ) : (
        // Image Preview and Scan Result
        <ScrollView style={styles.resultContainer}>
          <View style={styles.previewHeader}>
            <TouchableOpacity style={styles.backButton} onPress={resetScan}>
              <Feather name="arrow-left" size={24} color="#212121" />
            </TouchableOpacity>
            <Text style={styles.previewTitle}>Preview</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Feather name="x" size={24} color="#212121" />
            </TouchableOpacity>
          </View>

          <Image
            source={{ uri: capturedImage.uri }}
            style={styles.previewImage}
          />

          {!scanning && (
            <View style={styles.scanButtonContainer}>
              <TouchableOpacity style={styles.scanButton} onPress={scanPlant}>
                <Text style={styles.scanButtonText}>Scan Plant</Text>
              </TouchableOpacity>
              <Text style={styles.scanHint}>
                Make sure the plant is clearly visible in the image
              </Text>
            </View>
          )}

          {scanning && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4CAF50" />
              <Text style={styles.loadingText}>Analyzing plant...</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9"
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24
  },
  permissionText: {
    fontSize: 16,
    color: "#212121",
    textAlign: "center",
    marginTop: 16,
    marginBottom: 24,
    paddingHorizontal: 20
  },
  permissionButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 12,
    width: "80%",
    alignItems: "center"
  },
  permissionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500"
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#4CAF50"
  },
  outlineButtonText: {
    color: "#4CAF50",
    fontSize: 16,
    fontWeight: "500"
  },
  cameraContainer: {
    flex: 1
  },
  camera: {
    flex: 1,
    justifyContent: "space-between"
  },
  cameraControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16
  },
  cameraButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center"
  },
  scanFrame: {
    flex: 1,
    margin: 32,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.5)",
    borderRadius: 16,
    position: "relative"
  },
  scanCorner: {
    position: "absolute",
    width: 20,
    height: 20,
    borderColor: "#fff",
    top: -2,
    left: -2,
    borderTopWidth: 4,
    borderLeftWidth: 4
  },
  topRight: {
    top: -2,
    right: -2,
    left: undefined,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderLeftWidth: 0
  },
  bottomLeft: {
    top: undefined,
    bottom: -2,
    left: -2,
    borderTopWidth: 0,
    borderLeftWidth: 4,
    borderBottomWidth: 4
  },
  bottomRight: {
    top: undefined,
    bottom: -2,
    left: undefined,
    right: -2,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 4,
    borderBottomWidth: 4
  },
  captureContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 24
  },
  galleryButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center"
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center"
  },
  captureButtonDisabled: {
    opacity: 0.5
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff"
  },
  closeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center"
  },
  resultContainer: {
    flex: 1,
    paddingHorizontal: 20
  },
  previewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginTop: 10
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    justifyContent: "center",
    alignItems: "center"
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#212121"
  },
  previewImage: {
    width: "100%",
    height: 300,
    resizeMode: "cover",
    borderRadius: 12,
    marginTop: 10
  },
  scanButtonContainer: {
    padding: 16,
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginTop: 10
  },
  scanButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    width: "100%",
    alignItems: "center"
  },
  scanButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500"
  },
  scanHint: {
    fontSize: 14,
    color: "#757575",
    textAlign: "center",
    marginTop: 12
  },
  loadingContainer: {
    padding: 24,
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginTop: 10
  },
  loadingText: {
    fontSize: 16,
    color: "#212121",
    marginTop: 16
  },
  cameraErrorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12
  },
  cameraErrorText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#212121",
    marginTop: 16,
    textAlign: "center"
  },
  cameraErrorSubtext: {
    fontSize: 14,
    color: "#757575",
    marginTop: 8,
    textAlign: "center",
    marginBottom: 24
  },
  cameraErrorButtons: {
    width: "100%",
    gap: 12
  },
  actionButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center"
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500"
  },
  cameraInitializing: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 16
  },
  cameraInitializingText: {
    color: "#fff",
    marginTop: 12,
    fontSize: 16
  }
})

export default PlantScanScreen
