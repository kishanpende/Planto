import "dotenv/config"

export default {
  expo: {
    name: "ARVeda",
    slug: "ayurvedic-plant-identifier",
    version: "1.0.0",
    orientation: "portrait",
    userInterfaceStyle: "light",
    icon: "./assets/icon.png",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    updates: {
      fallbackToCacheTimeout: 0,
    },
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.yourcompany.ayurvedicplantid",
      infoPlist: {
        NSCameraUsageDescription: "This app uses the camera to identify plants using image recognition.",
        NSMicrophoneUsageDescription: "This app uses the microphone for voice search functionality.",
        NSPhotoLibraryUsageDescription: "This app uses the photo library to upload images for plant identification.",
      },
    },
    android: {
      package: "com.yourcompany.ayurvedicplantid",
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      permissions: ["CAMERA", "RECORD_AUDIO", "READ_EXTERNAL_STORAGE", "WRITE_EXTERNAL_STORAGE"],
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    extra: {
      // Safe to use Env vars here
      geminiApiKey: process.env.GEMINI_API_KEY,
      eas: {
        projectId: "fca8a400-3456-437c-8758-311298510fbd"
      }
    },
    plugins: [
      [
        "expo-camera",
        {
          cameraPermission: "Allow $(PRODUCT_NAME) to access your camera to identify plants.",
        },
      ],
      [
        "expo-image-picker",
        {
          photosPermission: "Allow $(PRODUCT_NAME) to access your photos to identify plants.",
        },
      ],
      [
        "expo-media-library",
        {
          photosPermission: "Allow $(PRODUCT_NAME) to access your photos.",
          savePhotosPermission: "Allow $(PRODUCT_NAME) to save photos.",
          isAccessMediaLocationEnabled: true,
        },
      ],
    ],
  },
}
