"use client"

import { useState, useEffect, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  StatusBar,
  Animated,
  Modal,
  SafeAreaView,
  Platform,
  Share,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { useNavigation, useRoute } from "@react-navigation/native"
import { useTheme } from "../../context/ThemeContext"
import { useToast } from "../../components/ui/toast"
import { useLanguage } from "../../context/LanguageContext"
import LanguageSelectorModal from "../../components/modals/LanguageSelectorModal"
import PlantChatModal from "../../components/modals/PlantChatModal"
import * as Speech from "expo-speech"
import LottieView from "lottie-react-native"
import { BlurView } from "expo-blur"
import featuredPlantsService from "../../services/FeaturedPlantsService"
import geminiService from "../../services/geminiService"
import { handleApiError } from "../../utils/api-error-handler"
import { isValidModelUrl, findModelByPlantName } from "../../utils/3DModelHelper"
import ModelViewer from "../../components/3d/ModelViewer"
import { FallbackModelViewer } from "../../components/3d/FallbackModelViewer"
import ARViewerWeb from "../../components/ARViewerWeb"

const { width, height } = Dimensions.get("window")

const PlantDetailScreen = () => {
  const navigation = useNavigation()
  const route = useRoute()
  const { colors, isDark } = useTheme()
  const { toast } = useToast()
  const { language, changeLanguage } = useLanguage()

  const { plantId } = route.params

  const [plant, setPlant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("description")
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [show3DView, setShow3DView] = useState(false)
  const [showARView, setShowARView] = useState(false)
  const [showFullImage, setShowFullImage] = useState(false)
  const [showLanguageModal, setShowLanguageModal] = useState(false)
  const [showChatModal, setShowChatModal] = useState(false)
  const [generatingContent, setGeneratingContent] = useState(false)
  const [modelViewerFailed, setModelViewerFailed] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)

  // Animation refs
  const scrollY = useRef(new Animated.Value(0)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.95)).current

  const tabs = [
    { id: "description", label: "Description", icon: "info" },
    { id: "properties", label: "Properties", icon: "list" },
    { id: "uses", label: "Uses", icon: "activity" },
    { id: "benefits", label: "Benefits", icon: "heart" },
    { id: "precautions", label: "Precautions", icon: "alert-triangle" },
  ]

  // Fetch plant details on mount
  useEffect(() => {
    fetchPlantDetails()
  }, [plantId])

  // Automatically generate content when plant data is loaded and content is empty
  useEffect(() => {
    if (
      plant &&
      !generatingContent &&
      activeTab &&
      (!plant[activeTab]?.[language] || plant[activeTab][language].trim() === "")
    ) {
      generateContentWithGemini()
    }
  }, [plant, language, activeTab])

  // Animate content when loaded
  useEffect(() => {
    if (!loading && plant) {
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
    }
  }, [loading, plant])

  const fetchPlantDetails = async () => {
    setLoading(true)
    fadeAnim.setValue(0)
    scaleAnim.setValue(0.95)

    try {
      const response = await featuredPlantsService.getFeaturedPlantById(plantId)

      if (response.success) {
        setPlant(response.data)
        // Randomly set favorite status for demo
        setIsFavorite(Math.random() > 0.5)
      } else {
        toast({
          title: "Error",
          description: "Failed to load plant details",
          variant: "destructive",
        })

        // If we have a mock fallback, use it
        if (response.data) {
          setPlant(response.data)
        } else {
          navigation.goBack()
        }
      }
    } catch (error) {
      console.error("Error fetching plant details:", error)
      handleApiError(error, toast, "Failed to load plant details")
      navigation.goBack()
    } finally {
      setLoading(false)
    }
  }

  const handleTextToSpeech = () => {
    if (isSpeaking) {
      Speech.stop()
      setIsSpeaking(false)
      return
    }

    if (!plant) return

    const content = plant[activeTab] ? plant[activeTab][language] || plant[activeTab]["en"] || "" : ""

    if (!content) {
      toast({
        title: "No content",
        description: `No ${activeTab} content available in ${getLanguageName(language)}`,
        variant: "default",
      })
      return
    }

    // Configure speech options based on language
    const options = {
      language: language,
      pitch: 1.0,
      rate: 0.9,
      onDone: () => setIsSpeaking(false),
      onError: (error) => {
        console.error("Speech error:", error)
        setIsSpeaking(false)
        toast({
          title: "Speech Error",
          description: "Failed to play text-to-speech",
          variant: "destructive",
        })
      },
    }

    setIsSpeaking(true)
    Speech.speak(content, options)
  }

  const handle3DView = async () => {
    if (!plant) return

    // Check if the plant has a valid model URL
    if (!plant.modelUrl || !isValidModelUrl(plant.modelUrl)) {
      // Try to find a model by plant name
      const modelByName = findModelByPlantName(plant.name)

      console.log("handle3DView - modelByName:", modelByName)
      toast({
        title: "3D Model URL",
        description: modelByName || "No model found",
        variant: modelByName ? "success" : "destructive",
      })

      if (modelByName) {
        // Update the plant object with the found model URL
        setPlant((prev) => ({
          ...prev,
          modelUrl: modelByName,
        }))
        // Show 3D viewer
        setShow3DView(true)
      } else {
        toast({
          title: "No 3D Model",
          description: "This plant does not have a 3D model available",
          variant: "default",
        })
      }
      return
    }

    console.log("handle3DView - using existing modelUrl:", plant.modelUrl)
    toast({
      title: "3D Model URL",
      description: plant.modelUrl,
      variant: "success",
    })

    // Show 3D viewer
    setShow3DView(true)
  }

  const handleARView = async () => {
    if (!plant) return

    // Check if the plant has a valid model URL
    if (!plant.modelUrl || !isValidModelUrl(plant.modelUrl)) {
      // Try to find a model by plant name
      const modelByName = findModelByPlantName(plant.name)

      console.log("handleARView - modelByName:", modelByName)
      toast({
        title: "AR Model URL",
        description: modelByName || "No model found",
        variant: modelByName ? "success" : "destructive",
      })

      if (modelByName) {
        // Update the plant object with the found model URL
        setPlant((prev) => ({
          ...prev,
          modelUrl: modelByName,
        }))
        // Show AR viewer
        setShowARView(true)
      } else {
        toast({
          title: "No 3D Model",
          description: "This plant does not have a 3D model available for AR viewing",
          variant: "default",
        })
      }
      return
    }

    console.log("handleARView - using existing modelUrl:", plant.modelUrl)
    toast({
      title: "AR Model URL",
      description: plant.modelUrl,
      variant: "success",
    })

    // Show AR viewer
    setShowARView(true)
  }

  const handleShare = async () => {
    if (!plant) return

    try {
      const result = await Share.share({
        title: plant.name,
        message: `Check out this amazing Ayurvedic plant: ${plant.name} (${plant.scientificName}). It has incredible medicinal properties!`,
      })

      if (result.action === Share.sharedAction) {
        toast({
          title: "Shared Successfully",
          description: "Plant information has been shared",
          variant: "success",
        })
      }
    } catch (error) {
      console.error("Error sharing plant:", error)
      toast({
        title: "Share Failed",
        description: "Could not share plant information",
        variant: "destructive",
      })
    }
  }

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite)
    toast({
      title: isFavorite ? "Removed from Favorites" : "Added to Favorites",
      description: isFavorite
        ? `${plant?.name} has been removed from your favorites`
        : `${plant?.name} has been added to your favorites`,
      variant: "success",
    })
  }

  // Format content to remove markdown and add styling
  const formatContent = (content) => {
    if (!content) return ""

    // Remove markdown formatting
    const formattedContent = content
      .replace(/\*\*(.*?)\*\*/g, "$1") // Remove bold
      .replace(/\*(.*?)\*/g, "$1") // Remove italic
      .replace(/\/(.*?)\//g, "$1") // Remove italic with slashes

    return formattedContent
  }

  const renderTabContent = () => {
    if (!plant) return null

    let content = plant[activeTab] ? plant[activeTab][language] || plant[activeTab]["en"] || "" : ""
    content = formatContent(content)

    if (!content) {
      return (
        <View style={styles.emptyContent}>
          {generatingContent ? (
            <>
              <LottieView
                source={{ uri: "https://lottie.host/ab0071ac-3a7b-4de1-a339-01b38fa12250/QtRdIesEIf.lottie" }}
                style={styles.lottieAnimation}
                autoPlay
                loop
              />
              <Text style={[styles.emptyText, { color: colors.text }]}>Generating content with Gemini AI...</Text>
            </>
          ) : (
            <>
              <Feather name="alert-circle" size={40} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.text }]}>
                No content available in {getLanguageName(language)}
              </Text>
            </>
          )}
        </View>
      )
    }

    // Process content to create paragraphs and highlight key points
    const paragraphs = content.split("\n\n").filter((p) => p.trim() !== "")

    return (
      <Animated.View style={[styles.tabContent, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        {paragraphs.map((paragraph, index) => {
          // Check if this paragraph is a key point (starts with a dash or bullet)
          const isKeyPoint = paragraph.trim().startsWith("-") || paragraph.trim().startsWith("•")

          if (isKeyPoint) {
            // Format key points with a bullet and highlight
            return (
              <View key={index} style={styles.keyPointContainer}>
                <View style={[styles.bulletPoint, { backgroundColor: colors.primary }]} />
                <Text style={[styles.keyPointText, { color: colors.text }]}>
                  {paragraph.trim().replace(/^[-•]\s*/, "")}
                </Text>
              </View>
            )
          } else {
            // Regular paragraph
            return (
              <Text key={index} style={[styles.contentText, { color: colors.text, marginBottom: 12 }]}>
                {paragraph}
              </Text>
            )
          }
        })}
      </Animated.View>
    )
  }

  const generateContentWithGemini = async () => {
    if (!plant) return

    setGeneratingContent(true)

    toast({
      title: "Generating Content",
      description: `Using Gemini AI to generate content in ${getLanguageName(language)}...`,
      variant: "default",
    })

    try {
      // Generate content with Gemini
      const generatedContent = await geminiService.generatePlantContent(
        {
          name: plant.name,
          scientificName: plant.scientificName,
          family: plant.family,
          category: plant.category,
        },
        language,
      )

      // Update the plant object with the new content
      setPlant((prev) => {
        // Create a deep copy to ensure we don't mutate the original object
        const updatedPlant = { ...prev }

        // Initialize language objects if they don't exist
        if (!updatedPlant.description) updatedPlant.description = {}
        if (!updatedPlant.properties) updatedPlant.properties = {}
        if (!updatedPlant.uses) updatedPlant.uses = {}
        if (!updatedPlant.benefits) updatedPlant.benefits = {}
        if (!updatedPlant.precautions) updatedPlant.precautions = {}

        // Update with generated content
        updatedPlant.description[language] = generatedContent.description || ""
        updatedPlant.properties[language] = generatedContent.properties || ""
        updatedPlant.uses[language] = generatedContent.uses || ""
        updatedPlant.benefits[language] = generatedContent.benefits || ""
        updatedPlant.precautions[language] = generatedContent.precautions || ""

        return updatedPlant
      })

      // Animate the content appearance
      fadeAnim.setValue(0)
      scaleAnim.setValue(0.95)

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

      toast({
        title: "Content Generated",
        description: `Content successfully generated in ${getLanguageName(language)}`,
        variant: "success",
      })
    } catch (error) {
      console.error("Error generating content:", error)
      toast({
        title: "Generation Failed",
        description: "Failed to generate content with Gemini AI",
        variant: "destructive",
      })
    } finally {
      setGeneratingContent(false)
    }
  }

  const getLanguageName = (code) => {
    const languages = {
      en: "English",
      hi: "Hindi",
      mr: "Marathi",
      te: "Telugu",
      bn: "Bengali",
      sa: "Sanskrit",
    }
    return languages[code] || code
  }

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <StatusBar translucent backgroundColor="transparent" barStyle={isDark ? "light-content" : "dark-content"} />
        <LottieView
          source={{ uri: "https://assets2.lottiefiles.com/packages/lf20_rwq6ciql.json" }}
          style={styles.loadingAnimation}
          autoPlay
          loop
        />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading plant details...</Text>
      </View>
    )
  }

  if (show3DView && plant) {
    return (
      <View style={styles.modelContainer}>
        <StatusBar translucent backgroundColor="#000" barStyle="light-content" />
        <View style={styles.modelHeader}>
          <TouchableOpacity style={styles.modelBackButton} onPress={() => setShow3DView(false)}>
            <Feather name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.modelTitle}>3D View: {plant?.name}</Text>
          <View style={{ width: 40 }} />
        </View>

        {modelViewerFailed ? (
          <FallbackModelViewer plant={plant} />
        ) : (
          <ModelViewer modelUri={plant.modelUrl} onError={() => setModelViewerFailed(true)} />
        )}
      </View>
    )
  }

  if (showARView && plant) {
    return (
      <View style={styles.arContainer}>
        <StatusBar translucent backgroundColor="#000" barStyle="light-content" />
        <View style={styles.arHeader}>
          <TouchableOpacity style={styles.arBackButton} onPress={() => setShowARView(false)}>
            <Feather name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.arTitle}>AR View: {plant?.name}</Text>
          <View style={{ width: 40 }} />
        </View>

        <ARViewerWeb modelUrl={plant.modelUrl} modelName={plant.name} />
      </View>
    )
  }

  if (showFullImage && plant) {
    return (
      <View style={[styles.fullImageContainer, { backgroundColor: "#000" }]}>
        <StatusBar translucent backgroundColor="#000" barStyle="light-content" />
        <TouchableOpacity style={styles.fullImageCloseButton} onPress={() => setShowFullImage(false)}>
          <Feather name="x" size={24} color="#fff" />
        </TouchableOpacity>

        <Image source={{ uri: plant.imageUrl || plant.mainImage }} style={styles.fullImage} resizeMode="contain" />
      </View>
    )
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar translucent backgroundColor="transparent" barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: isDark ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.8)" }]}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.headerActionButton,
              { backgroundColor: isDark ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.8)" },
            ]}
            onPress={toggleFavorite}
          >
            <Feather
              name={isFavorite ? "heart" : "heart"}
              size={20}
              color={isFavorite ? colors.destructive : colors.text}
              style={isFavorite ? { fill: colors.destructive } : {}}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.headerActionButton,
              { backgroundColor: isDark ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.8)" },
            ]}
            onPress={handleShare}
          >
            <Feather name="share-2" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
      >
        {/* Plant Image */}
        <TouchableOpacity style={styles.imageContainer} onPress={() => setShowFullImage(true)} activeOpacity={0.9}>
          <Image source={{ uri: plant?.imageUrl || plant?.mainImage }} style={styles.plantImage} resizeMode="cover" />
          <View style={styles.expandImageButton}>
            <Feather name="maximize" size={18} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* Plant Info and Action Buttons */}
        <View style={styles.infoContainer}>
          <View style={styles.titleSection}>
            <View>
              <Text style={[styles.plantName, { color: colors.text }]}>{plant?.name}</Text>
              <Text style={[styles.scientificName, { color: colors.textSecondary }]}>{plant?.scientificName}</Text>
            </View>

            <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={[
              {
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 12,
                backgroundColor: colors.card,
              },
            ]}
            onPress={() => setShowLanguageModal(true)}
          >
            <Text style={{ fontSize: 18, marginRight: 8 }}>
              {language === "en"
                ? "🇺🇸"
                : language === "hi"
                ? "🇮🇳"
                : language === "mr"
                ? "🇮🇳"
                : language === "te"
                ? "🇮🇳"
                : language === "bn"
                ? "🇧🇩"
                : "🏳️"}
            </Text>
            <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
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
                : language}
            </Text>
            <View style={{ marginLeft: 4 }}>
              <Feather name="chevron-down" size={16} color={colors.text} />
            </View>
          </TouchableOpacity>
            </View>
          </View>

          {/* Feature Buttons */}
          <View style={styles.featureButtonsContainer}>
            <TouchableOpacity
              style={[styles.featureButton, { backgroundColor: colors.primary + "15" }]}
              onPress={handle3DView}
            >
              <Feather name="box" size={20} color={colors.primary} />
              <Text style={[styles.featureButtonText, { color: colors.primary }]}>3D View</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.featureButton, { backgroundColor: colors.primary + "15" }]}
              onPress={handleARView}
            >
              <Feather name="camera" size={20} color={colors.primary} />
              <Text style={[styles.featureButtonText, { color: colors.primary }]}>AR View</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.featureButton, { backgroundColor: colors.primary + "15" }]}
              onPress={() => setShowChatModal(true)}
            >
              <Feather name="message-circle" size={20} color={colors.primary} />
              <Text style={[styles.featureButtonText, { color: colors.primary }]}>Chat</Text>
            </TouchableOpacity>
          </View>

          {/* Plant Details Card */}
          <View style={[styles.detailsCard, { backgroundColor: colors.card }]}>
            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Family</Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>{plant?.family || "Unknown"}</Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Category</Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>{plant?.category || "Unknown"}</Text>
              </View>
            </View>

            {plant?.isSeasonal && (
              <View style={styles.detailsRow}>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Season</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{plant?.season || "All year"}</Text>
                </View>
              </View>
            )}
          </View>

          {/* Content Tabs */}
          <View style={styles.tabsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsScrollContent}
            >
              {tabs.map((tab) => (
                <TouchableOpacity
                  key={tab.id}
                  style={[
                    styles.tab,
                    { backgroundColor: isDark ? colors.card : "#f0f0f0" },
                    activeTab === tab.id && {
                      backgroundColor: colors.primary,
                    },
                  ]}
                  onPress={() => {
                    setActiveTab(tab.id)
                    if (isSpeaking) {
                      Speech.stop()
                      setIsSpeaking(false)
                    }
                  }}
                >
                  <Feather name={tab.icon} size={16} color={activeTab === tab.id ? "#fff" : colors.text} />
                  <Text
                    style={[
                      styles.tabText,
                      {
                        color: activeTab === tab.id ? "#fff" : colors.text,
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Tab Content */}
          <View style={[styles.contentCard, { backgroundColor: colors.card }]}>
            <View style={styles.contentHeader}>
              <Text style={[styles.contentTitle, { color: colors.text }]}>
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </Text>

              <TouchableOpacity
                style={[
                  styles.speakButton,
                  { backgroundColor: isSpeaking ? colors.destructive : colors.primary + "20" },
                ]}
                onPress={handleTextToSpeech}
              >
                <Feather
                  name={isSpeaking ? "pause" : "volume-2"}
                  size={18}
                  color={isSpeaking ? "#fff" : colors.primary}
                />
              </TouchableOpacity>
            </View>

            {renderTabContent()}
          </View>
        </View>
      </ScrollView>

      {/* Language Modal */}
      <Modal
        visible={showLanguageModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <BlurView intensity={80} style={styles.modalOverlay} tint={isDark ? "dark" : "light"}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Select Language</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Feather name="x" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.languageList}>
              {["en", "hi", "mr", "te", "bn", "sa"].map((lang) => (
                <TouchableOpacity
                  key={lang}
                  style={[styles.languageItem, language === lang && { backgroundColor: colors.primary + "20" }]}
                  onPress={() => {
                    changeLanguage(lang)
                    setShowLanguageModal(false)
                  }}
                >
                  <View style={styles.languageItemContent}>
                    <Text style={styles.languageFlag}>
                      {lang === "en" ? "🇺🇸" : lang === "sa" ? "🇮🇳" : lang === "bn" ? "🇧🇩" : "🇮🇳"}
                    </Text>
                    <Text style={[styles.languageName, { color: language === lang ? colors.primary : colors.text }]}>
                      {lang === "en"
                        ? "English"
                        : lang === "hi"
                          ? "Hindi"
                          : lang === "mr"
                            ? "Marathi"
                            : lang === "te"
                              ? "Telugu"
                              : lang === "bn"
                                ? "Bengali"
                                : "Sanskrit"}
                    </Text>
                  </View>
                  {language === lang && <Feather name="check" size={20} color={colors.primary} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </BlurView>
      </Modal>

      {/* Chat Modal */}
      {showChatModal && (
        <PlantChatModal
          visible={showChatModal}
          onClose={() => setShowChatModal(false)}
          plantName={plant?.name}
          colors={colors}
          currentLanguage={language}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingAnimation: {
    width: 150,
    height: 150,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 10,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerActions: {
    flexDirection: "row",
  },
  headerActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  imageContainer: {
    width: "100%",
    height: 280,
    position: "relative",
  },
  plantImage: {
    width: "100%",
    height: "100%",
  },
  expandImageButton: {
    position: "absolute",
    bottom: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  infoContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  titleSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  plantName: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  scientificName: {
    fontSize: 16,
    fontStyle: "italic",
  },
  actionButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  featureButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  featureButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  featureButtonText: {
    marginLeft: 8,
    fontWeight: "500",
  },
  detailsCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  detailsRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  tabsContainer: {
    marginBottom: 16,
  },
  tabsScrollContent: {
    paddingRight: 16,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
    marginLeft: 6,
  },
  contentCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  contentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  speakButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  tabContent: {
    paddingVertical: 8,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 24,
  },
  keyPointContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    paddingRight: 8,
  },
  bulletPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 8,
    marginRight: 10,
  },
  keyPointText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  emptyContent: {
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
    marginBottom: 16,
  },
  generateButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  generateButtonText: {
    color: "#fff",
    fontWeight: "500",
  },
  lottieAnimation: {
    width: 100,
    height: 100,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
    maxHeight: height * 0.7,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  languageList: {
    paddingVertical: 8,
  },
  languageItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  languageItemContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  languageFlag: {
    fontSize: 20,
    marginRight: 12,
  },
  languageName: {
    fontSize: 16,
  },
  fullImageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: {
    width: width,
    height: height,
  },
  fullImageCloseButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 30,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  modelContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  modelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: Platform.OS === "ios" ? 50 : 30,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#000",
  },
  modelBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  modelTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  arContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  arHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: Platform.OS === "ios" ? 50 : 30,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#000",
  },
  arBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  arTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
})

export default PlantDetailScreen
