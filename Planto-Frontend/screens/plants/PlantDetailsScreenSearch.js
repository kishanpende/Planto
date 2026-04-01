"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Share,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  FlatList,
  Platform,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { getTranslation } from "../services/translationServices"
import { safeRenderText } from "../utils/text-formatter"
import { createAccessibilityProps, createImageAccessibilityProps } from "../utils/accessibility-helper"
import { withErrorHandling } from "../utils/error-handler"
import React, { useState, useEffect } from "react"
import PlantChatModal from "../components/PlantChatModal"
import LanguageSelectorModal from "../components/LanguageSelectorModal"
import LanguageSelectorModal from "../components/LanguageSelectorModal"

const { width } = Dimensions.get("window")

const PlantDetailScreen = ({ route, navigation, colors, toast }) => {
  const { plant } = route.params
  const [selectedLanguage, setSelectedLanguage] = useState("en")
  const [showLanguageSelector, setShowLanguageSelector] = useState(false)
  const [showChatModal, setShowChatModal] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [translatedContent, setTranslatedContent] = useState(null)
  const [isTranslating, setIsTranslating] = useState(false)
  const [relatedImages, setRelatedImages] = useState([])
  const [loadingImages, setLoadingImages] = useState(false)

  // Metrics data (example)
  const metrics = [
    { icon: "calendar", value: "20 days", label: "Age" },
    { icon: "thermometer", value: "92°", label: "Temperature" },
    { icon: "droplet", value: "75%", label: "Humidity" },
    { icon: "sun", value: "6.5h", label: "Light" },
  ]

  // Fetch related images when component mounts
  useEffect(() => {
    fetchRelatedImages()
  }, [])

  // Translate content when language changes
  useEffect(() => {
    if (selectedLanguage !== "en") {
      translatePlantContent()
    } else {
      setTranslatedContent(null)
    }
  }, [selectedLanguage])

  // Fetch related images (mock implementation)
  const fetchRelatedImages = async () => {
    setLoadingImages(true)
    try {
      // In a real app, you would fetch images from an API
      // For now, we'll use placeholder images
      setTimeout(() => {
        setRelatedImages([
          { id: "1", uri: "https://images.unsplash.com/photo-1620127682229-33388276e540" },
          { id: "2", uri: "https://images.unsplash.com/photo-1632207691143-7ee8f0c148f8" },
          { id: "3", uri: "https://images.unsplash.com/photo-1632318864777-958c0df63e3a" },
          { id: "4", uri: "https://images.unsplash.com/photo-1632318923070-6e105f796123" },
        ])
        setLoadingImages(false)
      }, 1000)
    } catch (error) {
      console.error("Error fetching related images:", error)
      setLoadingImages(false)
    }
  }

  // Translate plant content
  const translatePlantContent = async () => {
    if (selectedLanguage === "en") {
      setTranslatedContent(null)
      return
    }

    setIsTranslating(true)

    try {
      // Create a translated version of the plant content
      const translatedPlant = {
        name: await getTranslation(plant.name, "en", selectedLanguage),
        scientificName: plant.scientificName, // Scientific names are not translated
        family: await getTranslation(plant.family, "en", selectedLanguage),
        description: await getTranslation(plant.description, "en", selectedLanguage),
        properties: await getTranslation(plant.properties, "en", selectedLanguage),
        uses: await getTranslation(plant.uses, "en", selectedLanguage),
        benefits: await getTranslation(plant.benefits, "en", selectedLanguage),
        precautions: await getTranslation(plant.precautions, "en", selectedLanguage),
        contraindications: plant.contraindications
          ? await getTranslation(plant.contraindications, "en", selectedLanguage)
          : null,
        dosage: plant.dosage ? await getTranslation(plant.dosage, "en", selectedLanguage) : null,
      }

      setTranslatedContent(translatedPlant)
    } catch (error) {
      console.error("Translation error:", error)
      toast({
        title: getTranslation("Translation Error", "en", selectedLanguage),
        description: getTranslation("Failed to translate content. Using English instead.", "en", selectedLanguage),
        variant: "destructive",
      })
      setSelectedLanguage("en")
      setTranslatedContent(null)
    } finally {
      setIsTranslating(false)
    }
  }

  // Get content in selected language
  const getContent = (field) => {
    if (selectedLanguage === "en" || !translatedContent) {
      return plant[field]
    }
    return translatedContent[field] || plant[field]
  }

  // Handle sharing plant information
  const handleShare = async () => {
    await withErrorHandling(
      async () => {
        const result = await Share.share({
          message: `${getTranslation("Check out this amazing plant", "en", selectedLanguage)}: ${getContent("name")} (${getContent("scientificName") || ""})`,
          title: `${getTranslation("Ayurvedic Plant", "en", selectedLanguage)}: ${getContent("name")}`,
        })

        if (result.action === Share.sharedAction) {
          toast({
            title: getTranslation("sharedSuccessfully", "en", selectedLanguage),
            description: getTranslation("Plant information has been shared", "en", selectedLanguage),
            variant: "success",
          })
        }
      },
      {
        toast,
        fallbackMessage: getTranslation("Failed to share plant information", "en", selectedLanguage),
      },
    )
  }

  // Handle saving plant to collection
  const handleSave = () => {
    setIsSaved(!isSaved)
    toast({
      title: getTranslation("savedToCollection", "en", selectedLanguage),
      description: `${getContent("name")} ${getTranslation("has been saved to your collection", "en", selectedLanguage)}`,
      variant: "success",
    })
  }

  // Handle language selection
  const handleLanguageChange = (language) => {
    setSelectedLanguage(language)
    setShowLanguageSelector(false)
  }

  // Render related image item
  const renderRelatedImageItem = ({ item }) => (
    <TouchableOpacity style={styles.relatedImageContainer}>
      <Image
        source={{ uri: item.uri }}
        style={styles.relatedImage}
        {...createImageAccessibilityProps(`Related image of ${getContent("name")}`)}
      />
    </TouchableOpacity>
  )

  // Render section header
  const renderSectionHeader = (title, hasVoice = false, content = null) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  )

  // Render info item
  const renderInfoItem = (label, value) => (
    <View style={styles.infoItem}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{safeRenderText(value)}</Text>
    </View>
  )

  // Render metrics item
  const renderMetricItem = (item) => (
    <View style={styles.metricItem}>
      <View style={styles.metricIconContainer}>
        <Feather name={item.icon} size={18} color={colors?.primary || "#4CAF50"} />
      </View>
      <Text style={styles.metricValue}>{item.value}</Text>
      <Text style={styles.metricLabel}>{item.label}</Text>
    </View>
  )

  return (
    <View style={[styles.container, { backgroundColor: colors?.background || "#fff" }]}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          {...createAccessibilityProps("Back", "Return to previous screen", true)}
        >
          <Feather name="arrow-left" size={24} color={colors?.text || "#333"} />
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowLanguageSelector(true)}
            {...createAccessibilityProps("Change language", "Select a different language", true)}
          >
            <Feather name="globe" size={22} color={colors?.text || "#333"} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleShare}
            {...createAccessibilityProps("Share", "Share plant information", true)}
          >
            <Feather name="share-2" size={22} color={colors?.text || "#333"} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleSave}
            {...createAccessibilityProps(
              isSaved ? "Saved to collection" : "Save to collection",
              isSaved ? "Remove from your collection" : "Add to your collection",
              true,
            )}
          >
            <Feather
              name={isSaved ? "heart" : "heart"}
              size={22}
              color={isSaved ? colors?.primary || "#4CAF50" : colors?.text || "#333"}
            />
          </TouchableOpacity>
        </View>
      </View>

      {isTranslating ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors?.primary || "#4CAF50"} />
          <Text style={styles.loadingText}>{getTranslation("Translating content...", "en", selectedLanguage)}</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Main Plant Image */}
          <View style={styles.mainImageContainer}>
            <Image
              source={{ uri: plant.mainImage || "https://images.unsplash.com/photo-1620127682229-33388276e540" }}
              style={styles.mainImage}
              {...createImageAccessibilityProps(`Image of ${getContent("name")}`)}
            />
          </View>

          {/* Plant Name and Scientific Name */}
          <View style={styles.plantNameContainer}>
            <Text style={styles.plantName}>{safeRenderText(getContent("name"))}</Text>
            <Text style={styles.scientificName}>{safeRenderText(getContent("scientificName"))}</Text>
          </View>

          {/* Plant Metrics */}
          <View style={styles.metricsContainer}>
            {metrics.map((metric, index) => (
              <View key={index} style={styles.metricItem}>
                {renderMetricItem(metric)}
              </View>
            ))}
          </View>

          {/* Related Images */}
          <View style={styles.relatedImagesSection}>
            {renderSectionHeader(getTranslation("Related Images", "en", selectedLanguage))}

            {loadingImages ? (
              <ActivityIndicator size="small" color={colors?.primary || "#4CAF50"} style={styles.imagesLoader} />
            ) : (
              <FlatList
                data={relatedImages}
                renderItem={renderRelatedImageItem}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.relatedImagesContainer}
              />
            )}
          </View>

          {/* Plant Description */}
          <View style={styles.section}>
            {renderSectionHeader(
              getTranslation("Description", "en", selectedLanguage),
              true,
              getContent("description"),
            )}
            <Text style={styles.sectionText}>
              {safeRenderText(
                getContent("description"),
                getTranslation("No description available.", "en", selectedLanguage),
              )}
            </Text>
          </View>

          {/* Plant Family */}
          <View style={styles.section}>
            {renderSectionHeader(getTranslation("Plant Family", "en", selectedLanguage))}
            <Text style={styles.sectionText}>{safeRenderText(getContent("family"))}</Text>
          </View>

          {/* Ayurvedic Properties */}
          {getContent("properties") && (
            <View style={styles.section}>
              {renderSectionHeader(
                getTranslation("Ayurvedic Properties", "en", selectedLanguage),
                true,
                getContent("properties"),
              )}
              <Text style={styles.sectionText}>{safeRenderText(getContent("properties"))}</Text>
            </View>
          )}

          {/* Traditional Uses */}
          <View style={styles.section}>
            {renderSectionHeader(getTranslation("Traditional Uses", "en", selectedLanguage), true, getContent("uses"))}
            <Text style={styles.sectionText}>
              {safeRenderText(getContent("uses"), getTranslation("Information not available.", "en", selectedLanguage))}
            </Text>
          </View>

          {/* Health Benefits */}
          <View style={styles.section}>
            {renderSectionHeader(
              getTranslation("Health Benefits", "en", selectedLanguage),
              true,
              getContent("benefits"),
            )}
            <Text style={styles.sectionText}>
              {safeRenderText(
                getContent("benefits"),
                getTranslation("Information not available.", "en", selectedLanguage),
              )}
            </Text>
          </View>

          {/* Precautions */}
          <View style={styles.section}>
            {renderSectionHeader(
              getTranslation("Precautions", "en", selectedLanguage),
              true,
              getContent("precautions"),
            )}
            <Text style={styles.sectionText}>
              {safeRenderText(
                getContent("precautions"),
                getTranslation(
                  "No specific precautions listed. However, always consult with a healthcare professional before using any medicinal plant.",
                  "en",
                  selectedLanguage,
                ),
              )}
            </Text>
          </View>

          {/* Dosage */}
          <View style={styles.section}>
            {renderSectionHeader(getTranslation("Dosage", "en", selectedLanguage), true, getContent("dosage"))}
            <Text style={styles.sectionText}>
              {safeRenderText(
                getContent("dosage"),
                getTranslation(
                  "Always consult with a qualified practitioner for proper dosage.",
                  "en",
                  selectedLanguage,
                ),
              )}
            </Text>
          </View>

          {/* Chat Button */}
          <TouchableOpacity
            style={[styles.chatButton, { backgroundColor: colors?.primary || "#4CAF50" }]}
            onPress={() => setShowChatModal(true)}
            {...createAccessibilityProps("Chat about this plant", "Open chat to ask questions about this plant", true)}
          >
            <Feather name="message-circle" size={20} color="#fff" style={styles.chatIcon} />
            <Text style={styles.chatButtonText}>{getTranslation("Chat", "en", selectedLanguage)}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Language Selector Modal */}
      <LanguageSelectorModal
        visible={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
        onSelectLanguage={handleLanguageChange}
        currentLanguage={selectedLanguage}
        colors={colors}
      />

      {/* Chat Modal */}
      <PlantChatModal
        visible={showChatModal}
        onClose={() => setShowChatModal(false)}
        plantName={getContent("name")}
        colors={colors}
        currentLanguage={selectedLanguage}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 50 : 16,
    paddingBottom: 10,
    backgroundColor: "#fff",
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerActions: {
    flexDirection: "row",
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  mainImageContainer: {
    width: "100%",
    height: 300,
    backgroundColor: "#f9f9f9",
  },
  mainImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  plantNameContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  plantName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  scientificName: {
    fontSize: 16,
    fontStyle: "italic",
    color: "#666",
  },
  metricsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  metricItem: {
    alignItems: "center",
  },
  metricIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f0f7f0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
  },
  relatedImagesSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  relatedImagesContainer: {
    paddingVertical: 10,
  },
  relatedImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 8,
    overflow: "hidden",
    marginRight: 10,
    backgroundColor: "#f0f0f0",
  },
  relatedImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imagesLoader: {
    marginVertical: 30,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  sectionText: {
    fontSize: 15,
    lineHeight: 22,
    color: "#444",
  },
  infoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  infoLabel: {
    fontSize: 15,
    color: "#666",
    flex: 1,
  },
  infoValue: {
    fontSize: 15,
    color: "#333",
    fontWeight: "500",
    flex: 2,
  },
  chatButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 30,
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  chatIcon: {
    marginRight: 8,
  },
  chatButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
})

export default PlantDetailScreen