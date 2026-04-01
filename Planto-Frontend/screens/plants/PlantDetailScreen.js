"use client"

import { useState, useEffect, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Platform,
  Animated,
  FlatList,
  Share,
} from "react-native"
import { useNavigation, useRoute } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"
import { ModelViewer } from "../../components/3d/ModelViewer"
import { FallbackModelViewer } from "../../components/3d/FallbackModelViewer"

// Import custom components
import SectionCard from "../../components/ui/section-card"
import PropertyBadge from "../../components/ui/property-badge"
import LanguageSelector, { LANGUAGE_OPTIONS } from "../../components/ui/LanguageSelector"
import ChatMessage from "../../components/chat/chat-message"
import ChatInput from "../../components/chat/chat-input"

// Import custom hooks
import useTextToSpeech from "../../hooks/use-text-to-speech"
import useSpeechRecognition from "../../hooks/use-speech-recognition"
import useTranslation from "../../hooks/use-translation"

const { width } = Dimensions.get("window")

const PlantDetailScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { toast } = useToast()
  const { plantId } = route.params

  // State
  const [plant, setPlant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState("")
  const [view3DMode, setView3DMode] = useState(false)
  const [modelViewerFailed, setModelViewerFailed] = useState(false)
  const [contentLanguage, setContentLanguage] = useState("en")
  const [chatLanguage, setChatLanguage] = useState("en")
  const [relatedPlants, setRelatedPlants] = useState([])
  const [loadingRelated, setLoadingRelated] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const [isGeneratingChat, setIsGeneratingChat] = useState(false)

  // Custom hooks
  const { isSpeaking, toggle: toggleSpeech, speak, stop } = useTextToSpeech()
  const { isRecording, isProcessing, transcript, toggleRecording, setTranscript } = useSpeechRecognition(chatLanguage)
  const { translatePlantContent, translatedContent, isTranslating, translateText } = useTranslation()

  // Refs
  const scrollViewRef = useRef(null)
  const chatScrollViewRef = useRef(null)

  // Animation values
  const scrollY = useRef(new Animated.Value(0)).current
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 1],
    extrapolate: "clamp",
  })

  const imageTranslateY = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, -100],
    extrapolate: "clamp",
  })

  const imageScale = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [1, 0.8],
    extrapolate: "clamp",
  })

  // Effects
  useEffect(() => {
    fetchPlantDetails()
    return () => {
      // Clean up speech when component unmounts
      stop()
    }
  }, [plantId])

  useEffect(() => {
    if (plant) {
      fetchRelatedPlants()
    }
  }, [plant])

  useEffect(() => {
    if (contentLanguage !== "en" && plant) {
      translatePlantContent(plant, contentLanguage)
    }
  }, [contentLanguage, plant])

  useEffect(() => {
    if (transcript) {
      setChatInput(transcript)
      sendMessage(transcript)
      setTranscript("")
    }
  }, [transcript])

  // API calls
  const fetchPlantDetails = async () => {
    setLoading(true)
    try {
      // Use the new method that incorporates AI-generated content
      const response = await apiService.getPlantDetailsWithAI(plantId, contentLanguage)

      if (response.data.success) {
        setPlant(response.data.data)
        // Check if this plant is in favorites
        checkIfFavorite(response.data.data._id)
        // Add initial greeting from the AI assistant
        setChatMessages([
          {
            role: "assistant",
            content: `Hello! I'm your plant assistant. Ask me anything about ${response.data.data.name}.`,
          },
        ])
        
        // Automatically generate initial information about the plant
        autoGenerateInitialInfo(response.data.data)
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to load plant details",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching plant details:", error)
      toast({
        title: "Error",
        description: "Failed to load plant details",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // New function to automatically generate initial information
  const autoGenerateInitialInfo = async (plantData) => {
    if (!plantData) return
    
    setIsGeneratingChat(true)
    try {
      // Generate an initial overview of the plant
      const initialPrompt = `Give me a brief overview of ${plantData.name} (${plantData.scientificName || ''}) and its main benefits.`
      
      const response = await apiService.generateChatResponse(plantData, initialPrompt, chatLanguage)

      if (response.data.success) {
        setChatMessages((prev) => [...prev, 
          { role: "assistant", content: response.data.data.content }
        ])
      }

      // Scroll to bottom
      if (chatScrollViewRef.current) {
        setTimeout(() => chatScrollViewRef.current.scrollToEnd({ animated: true }), 100)
      }
    } catch (error) {
      console.error("Error auto-generating initial info:", error)
    } finally {
      setIsGeneratingChat(false)
    }
  }

  const checkIfFavorite = async (plantId) => {
    try {
      // This would be an API call in a real app
      // For now, we'll simulate it
      const isFav = Math.random() > 0.5 // Random for demo
      setIsFavorite(isFav)
    } catch (error) {
      console.error("Error checking favorite status:", error)
    }
  }

  const toggleFavorite = async () => {
    try {
      // This would be an API call in a real app
      // For now, we'll simulate it
      setIsFavorite((prev) => !prev)

      toast({
        title: isFavorite ? "Removed from Favorites" : "Added to Favorites",
        description: isFavorite
          ? `${plant.name} has been removed from your favorites`
          : `${plant.name} has been added to your favorites`,
        variant: "success",
      })
    } catch (error) {
      console.error("Error toggling favorite:", error)
      toast({
        title: "Error",
        description: "Failed to update favorites",
        variant: "destructive",
      })
    }
  }

  const fetchRelatedPlants = async () => {
    if (!plant) return

    setLoadingRelated(true)
    try {
      // In a real app, you would have an endpoint to fetch related plants
      // For this demo, we'll simulate a response
      setTimeout(() => {
        // Generate 5 mock related plants
        const mockRelated = Array(5)
          .fill(null)
          .map((_, index) => ({
            _id: `related-${index}`,
            name: `Related Plant ${index + 1}`,
            scientificName: `Botanicus relatus ${index + 1}`,
            mainImage: plant.mainImage, // Reuse the same image for demo
            rarity: ["common", "uncommon", "rare", "epic", "legendary"][Math.floor(Math.random() * 5)],
          }))
        setRelatedPlants(mockRelated)
        setLoadingRelated(false)
      }, 1000)
    } catch (error) {
      console.error("Error fetching related plants:", error)
      setLoadingRelated(false)
    }
  }

  const sendMessage = async (messageText = null) => {
    const text = messageText || chatInput
    if (!text.trim()) return

    // Add user message to chat
    const userMessage = { role: "user", content: text }
    setChatMessages((prev) => [...prev, userMessage])
    setChatInput("")

    // Scroll to bottom of chat
    if (chatScrollViewRef.current) {
      setTimeout(() => chatScrollViewRef.current.scrollToEnd({ animated: true }), 100)
    }

    // Generate AI response
    setIsGeneratingChat(true)
    try {
      const response = await apiService.generateChatResponse(plant, text, chatLanguage)

      if (response.data.success) {
        setChatMessages((prev) => [...prev, response.data.data])
      } else {
        // Fallback response if API fails
        setChatMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `I'm sorry, I couldn't generate a specific response about ${plant.name}. Is there something else you'd like to know?`,
          },
        ])
      }

      // Scroll to bottom
      if (chatScrollViewRef.current) {
        setTimeout(() => chatScrollViewRef.current.scrollToEnd({ animated: true }), 100)
      }
    } catch (error) {
      console.error("Error generating chat response:", error)
      toast({
        title: "Error",
        description: "Failed to generate response",
        variant: "destructive",
      })

      // Fallback response
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm sorry, I encountered an error while processing your request. Please try again later.",
        },
      ])
    } finally {
      setIsGeneratingChat(false)
    }
  }

  const handleSharePlant = async () => {
    if (!plant) return

    try {
      const result = await Share.share({
        title: plant.name,
        message: `Check out this amazing Ayurvedic plant: ${plant.name} (${plant.scientificName}). It has incredible medicinal properties!`,
        url: plant.mainImage, // This works on iOS but not on Android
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

  // UI Rendering
  const renderTabs = () => {
    const tabs = [
      { id: "overview", label: "Overview", icon: "info" },
      { id: "benefits", label: "Benefits", icon: "heart" },
      { id: "preparation", label: "Preparation", icon: "book-open" },
      { id: "chat", label: "AI Chat", icon: "message-circle" },
    ]

    return (
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tabButton,
              activeTab === tab.id && {
                backgroundColor: colors.primary + "20",
                borderColor: colors.primary,
              },
            ]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Feather name={tab.icon} size={18} color={activeTab === tab.id ? colors.primary : colors.textSecondary} />
            <Text
              style={[
                styles.tabLabel,
                {
                  color: activeTab === tab.id ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    )
  }

  const renderOverviewTab = () => {
    if (!plant)
      return (
        <View style={styles.tabContent}>
          <Text style={[styles.sectionText, { color: colors.textSecondary }]}>Loading plant information...</Text>
        </View>
      )

    const selectedLanguageLabel = LANGUAGE_OPTIONS.find((l) => l.value === contentLanguage)?.label

    return (
      <View style={styles.tabContent}>
        <LanguageSelector
          value={contentLanguage}
          onChange={setContentLanguage}
          label="Content Language:"
          colors={colors}
        />

        {isTranslating && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Translating content to {selectedLanguageLabel}...
            </Text>
          </View>
        )}

        <SectionCard
          title="Description"
          colors={colors}
          onSpeakPress={() => toggleSpeech(translatedContent?.description || plant.description, contentLanguage)}
          isSpeaking={isSpeaking}
          languageBadge={contentLanguage !== "en" ? selectedLanguageLabel : null}
        >
          <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
            {translatedContent?.description || plant.description || "No description available"}
          </Text>
        </SectionCard>

        <SectionCard title="Scientific Information" colors={colors}>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Scientific Name:</Text>
            <View style={styles.infoValueContainer}>
              <Text style={[styles.infoValue, { color: colors.text }]}>{plant.scientificName}</Text>
              <TouchableOpacity
                onPress={() => toggleSpeech(plant.scientificName, "en")}
                style={[styles.iconButton, isSpeaking && { backgroundColor: colors.destructive + "20" }]}
              >
                <Feather
                  name={isSpeaking ? "square" : "volume-2"}
                  size={18}
                  color={isSpeaking ? colors.destructive : colors.primary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {plant.family && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Family:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{plant.family}</Text>
            </View>
          )}

          {plant.origin && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Origin:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{plant.origin}</Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Rarity:</Text>
            <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(plant.rarity) }]}>
              <Text style={styles.rarityText}>{plant.rarity || "Common"}</Text>
            </View>
          </View>
        </SectionCard>

        {(plant.history || translatedContent?.history) && (
          <SectionCard
            title="History"
            colors={colors}
            onSpeakPress={() => toggleSpeech(translatedContent?.history || plant.history, contentLanguage)}
            isSpeaking={isSpeaking}
            languageBadge={contentLanguage !== "en" ? selectedLanguageLabel : null}
          >
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
              {translatedContent?.history || plant.history}
            </Text>
          </SectionCard>
        )}

        {plant.modelUrl && (
          <TouchableOpacity
            style={[styles.view3DButton, { backgroundColor: colors.primary + "20" }]}
            onPress={() => setView3DMode(true)}
          >
            <Feather name="cube" size={18} color={colors.primary} />
            <Text style={[styles.view3DButtonText, { color: colors.primary }]}>View in 3D</Text>
          </TouchableOpacity>
        )}

        {/* AI Generated Content Badge */}
        {plant.isAIGenerated && (
          <View style={[styles.aiBadge, { backgroundColor: colors.primary + "15" }]}>
            <Feather name="cpu" size={14} color={colors.primary} style={styles.aiIcon} />
            <Text style={[styles.aiBadgeText, { color: colors.primary }]}>Content generated by AI</Text>
          </View>
        )}

        {/* Related Plants Section */}
        <View style={styles.relatedPlantsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Related Plants</Text>
          {loadingRelated ? (
            <ActivityIndicator size="small" color={colors.primary} style={styles.relatedLoading} />
          ) : (
            <FlatList
              data={relatedPlants}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.relatedPlantCard, { backgroundColor: colors.card }]}
                  onPress={() => navigation.navigate("PlantDetail", { plantId: item._id })}
                >
                  {item.mainImage ? (
                    <Image source={{ uri: item.mainImage }} style={styles.relatedPlantImage} />
                  ) : (
                    <View style={[styles.relatedPlantImagePlaceholder, { backgroundColor: colors.border }]}>
                      <Feather name="image" size={20} color={colors.textSecondary} />
                    </View>
                  )}
                  <View style={styles.relatedPlantInfo}>
                    <Text style={[styles.relatedPlantName, { color: colors.text }]} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={[styles.relatedPlantScientific, { color: colors.textSecondary }]} numberOfLines={1}>
                      {item.scientificName}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No related plants found</Text>
              }
            />
          )}
        </View>
      </View>
    )
  }

  const renderBenefitsTab = () => {
    if (!plant)
      return (
        <View style={styles.tabContent}>
          <Text style={[styles.sectionText, { color: colors.textSecondary }]}>Loading plant information...</Text>
        </View>
      )

    const selectedLanguageLabel = LANGUAGE_OPTIONS.find((l) => l.value === contentLanguage)?.label
    const benefits = translatedContent?.benefits || plant.benefits || []
    const uses = translatedContent?.uses || plant.uses || []

    return (
      <View style={styles.tabContent}>
        <LanguageSelector
          value={contentLanguage}
          onChange={setContentLanguage}
          label="Content Language:"
          colors={colors}
        />

        {isTranslating && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Translating content to {selectedLanguageLabel}...
            </Text>
          </View>
        )}

        <SectionCard
          title="Medicinal Benefits"
          colors={colors}
          onSpeakPress={() => toggleSpeech(benefits.join(". "), contentLanguage)}
          isSpeaking={isSpeaking}
          languageBadge={contentLanguage !== "en" ? selectedLanguageLabel : null}
        >
          {benefits.length > 0 ? (
            <View style={styles.benefitsContainer}>
              {benefits.map((benefit, index) => (
                <View key={index} style={styles.benefitItem}>
                  <View style={[styles.benefitBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.benefitText, { color: colors.textSecondary }]}>{benefit}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>No benefits information available</Text>
          )}
        </SectionCard>

        <SectionCard
          title="Traditional Uses"
          colors={colors}
          onSpeakPress={() => toggleSpeech(uses.join(". "), contentLanguage)}
          isSpeaking={isSpeaking}
          languageBadge={contentLanguage !== "en" ? selectedLanguageLabel : null}
        >
          {uses.length > 0 ? (
            <View style={styles.benefitsContainer}>
              {uses.map((use, index) => (
                <View key={index} style={styles.benefitItem}>
                  <View style={[styles.benefitBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.benefitText, { color: colors.textSecondary }]}>{use}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>No uses information available</Text>
          )}
        </SectionCard>

        {(plant.sideEffects || translatedContent?.sideEffects) && (
          <SectionCard
            title="Side Effects & Precautions"
            colors={colors}
            onSpeakPress={() => toggleSpeech(translatedContent?.sideEffects || plant.sideEffects, contentLanguage)}
            isSpeaking={isSpeaking}
            languageBadge={contentLanguage !== "en" ? selectedLanguageLabel : null}
          >
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
              {translatedContent?.sideEffects || plant.sideEffects}
            </Text>
          </SectionCard>
        )}

        <View style={styles.propertiesContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 12 }]}>Properties</Text>
          <View style={styles.propertiesList}>
            {["Antioxidant", "Anti-inflammatory", "Antimicrobial", "Adaptogenic", "Immunomodulatory"].map(
              (property, index) => (
                <PropertyBadge key={index} label={property} colors={colors} size="medium" />
              ),
            )}
          </View>
        </View>

        {/* AI Generated Content Badge */}
        {plant.isAIGenerated && (
          <View style={[styles.aiBadge, { backgroundColor: colors.primary + "15" }]}>
            <Feather name="cpu" size={14} color={colors.primary} style={styles.aiIcon} />
            <Text style={[styles.aiBadgeText, { color: colors.primary }]}>Content generated by AI</Text>
          </View>
        )}
      </View>
    )
  }

  const renderPreparationTab = () => {
    if (!plant)
      return (
        <View style={styles.tabContent}>
          <Text style={[styles.sectionText, { color: colors.textSecondary }]}>Loading plant information...</Text>
        </View>
      )

    const selectedLanguageLabel = LANGUAGE_OPTIONS.find((l) => l.value === contentLanguage)?.label
    const preparation = translatedContent?.preparation || plant.preparation

    return (
      <View style={styles.tabContent}>
        <LanguageSelector
          value={contentLanguage}
          onChange={setContentLanguage}
          label="Content Language:"
          colors={colors}
        />

        {isTranslating && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Translating content to {selectedLanguageLabel}...
            </Text>
          </View>
        )}

        <SectionCard
          title="Preparation Methods"
          colors={colors}
          onSpeakPress={() => toggleSpeech(preparation, contentLanguage)}
          isSpeaking={isSpeaking}
          languageBadge={contentLanguage !== "en" ? selectedLanguageLabel : null}
        >
          {preparation ? (
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>{preparation}</Text>
          ) : (
            <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
              No preparation information available
            </Text>
          )}
        </SectionCard>

        <SectionCard title="Common Formulations" colors={colors}>
          <View style={styles.formulations}>
            {[
              {
                name: "Decoction",
                description: "Boiling the plant parts in water to extract active compounds",
              },
              {
                name: "Powder",
                description: "Dried and ground plant parts used directly or mixed with other herbs",
              },
              {
                name: "Oil",
                description: "Plant infused in oil base for topical application",
              },
              {
                name: "Tincture",
                description: "Alcohol-based extract for concentrated dosage",
              },
            ].map((formulation, index) => (
              <View key={index} style={styles.formulationItem}>
                <View style={[styles.formulationBullet, { backgroundColor: colors.primary }]} />
                <View style={styles.formulationContent}>
                  <Text style={[styles.formulationName, { color: colors.text }]}>{formulation.name}</Text>
                  <Text style={[styles.formulationDescription, { color: colors.textSecondary }]}>
                    {formulation.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </SectionCard>

        <SectionCard title="Dosage Guidelines" colors={colors}>
          <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
            Always consult with a qualified Ayurvedic practitioner before starting any herbal regimen. Dosage varies
            based on individual constitution, condition being treated, and preparation method.
          </Text>
          <View style={styles.dosageWarning}>
            <Feather name="alert-triangle" size={18} color={colors.destructive} style={styles.warningIcon} />
            <Text style={[styles.warningText, { color: colors.destructive }]}>
              Improper dosage may lead to adverse effects. Self-medication is not recommended.
            </Text>
          </View>
        </SectionCard>

        {/* AI Generated Content Badge */}
        {plant.isAIGenerated && (
          <View style={[styles.aiBadge, { backgroundColor: colors.primary + "15" }]}>
            <Feather name="cpu" size={14} color={colors.primary} style={styles.aiIcon} />
            <Text style={[styles.aiBadgeText, { color: colors.primary }]}>Content generated by AI</Text>
          </View>
        )}
      </View>
    )
  }

  const renderChatTab = () => {
    return (
      <View style={styles.chatContainer}>
        <LanguageSelector
          value={chatLanguage}
          onChange={setChatLanguage}
          label="Chat Language:"
          colors={colors}
          style={styles.chatLanguageSelector}
        />

        <ScrollView
          ref={chatScrollViewRef}
          style={styles.chatMessages}
          contentContainerStyle={styles.chatMessagesContent}
        >
          {chatMessages.map((message, index) => (
            <ChatMessage
              key={index}
              message={message}
              colors={colors}
              onSpeakPress={
                message.role === "assistant" ? () => toggleSpeech(message.content, chatLanguage) : undefined
              }
              isSpeaking={isSpeaking}
              isLatestMessage={index === chatMessages.length - 1}
            />
          ))}

          {isGeneratingChat && (
            <View style={styles.typingIndicator}>
              <ActivityIndicator size="small" color={colors.primary} style={styles.typingSpinner} />
              <Text style={[styles.typingText, { color: colors.textSecondary }]}>AI is typing...</Text>
            </View>
          )}
        </ScrollView>

        <ChatInput
          value={chatInput}
          onChangeText={setChatInput}
          onSend={() => sendMessage()}
          onVoicePress={toggleRecording}
          isRecording={isRecording}
          colors={colors}
          isProcessing={isProcessing || isGeneratingChat}
        />
      </View>
    )
  }

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return renderOverviewTab()
      case "benefits":
        return renderBenefitsTab()
      case "preparation":
        return renderPreparationTab()
      case "chat":
        return renderChatTab()
      default:
        return renderOverviewTab()
    }
  }

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading plant details...</Text>
      </View>
    )
  }

  if (view3DMode && plant.modelUrl) {
    return (
      <View style={styles.container3D}>
        <TouchableOpacity
          style={[styles.closeButton, { backgroundColor: colors.card }]}
          onPress={() => setView3DMode(false)}
        >
          <Feather name="x" size={24} color={colors.text} />
        </TouchableOpacity>

        {modelViewerFailed ? (
          <FallbackModelViewer plant={plant} />
        ) : (
          <ModelViewer modelUri={plant.modelUrl} onError={() => setModelViewerFailed(true)} />
        )}
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Floating Header */}
      <Animated.View
        style={[
          styles.floatingHeader,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            opacity: headerOpacity,
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.floatingTitle, { color: colors.text }]}>{plant ? plant.name : "Plant Details"}</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerActionButton} onPress={handleSharePlant}>
            <Feather name="share-2" size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerActionButton} onPress={toggleFavorite}>
            <Feather
              name={isFavorite ? "heart" : "heart"}
              size={20}
              color={isFavorite ? colors.destructive : colors.text}
              style={isFavorite && { fill: colors.destructive }}
            />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
        })}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Image */}
        <Animated.View
          style={[
            styles.heroImageContainer,
            {
              transform: [{ translateY: imageTranslateY }, { scale: imageScale }],
            },
          ]}
        >
          {plant && plant.mainImage ? (
            <Image source={{ uri: plant.mainImage }} style={styles.heroImage} />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: colors.border }]}>
              <Feather name="image" size={50} color={colors.textSecondary} />
            </View>
          )}
          <TouchableOpacity
            style={[styles.backButtonAbsolute, { backgroundColor: colors.card + "CC" }]}
            onPress={() => navigation.goBack()}
          >
            <Feather name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>

          <View style={styles.imageActions}>
            <TouchableOpacity
              style={[styles.imageActionButton, { backgroundColor: colors.card + "CC" }]}
              onPress={handleSharePlant}
            >
              <Feather name="share-2" size={20} color={colors.text} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.imageActionButton, { backgroundColor: colors.card + "CC" }]}
              onPress={toggleFavorite}
            >
              <Feather
                name={isFavorite ? "heart" : "heart"}
                size={20}
                color={isFavorite ? colors.destructive : colors.text}
                style={isFavorite && { fill: colors.destructive }}
              />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Plant Information */}
        <View style={[styles.plantInfoContainer, { backgroundColor: colors.background }]}>
          {plant && (
            <>
              <View style={styles.plantTitleContainer}>
                <View>
                  <Text style={[styles.plantName, { color: colors.text }]}>{plant.name}</Text>
                  <Text style={[styles.scientificName, { color: colors.textSecondary }]}>{plant.scientificName}</Text>
                </View>
                {plant.rarity && (
                  <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(plant.rarity) }]}>
                    <Text style={styles.rarityText}>{plant.rarity}</Text>
                  </View>
                )}
              </View>

              {renderTabs()}
              {renderContent()}
            </>
          )}
        </View>
      </Animated.ScrollView>
    </View>
  )
}

// Helper function to get color based on rarity
const getRarityColor = (rarity) => {
  switch (rarity?.toLowerCase()) {
    case "common":
      return "#78909C"
    case "uncommon":
      return "#4CAF50"
    case "rare":
      return "#2196F3"
    case "epic":
      return "#9C27B0"
    case "legendary":
      return "#FF9800"
    default:
      return "#78909C"
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  },
  scrollContent: {
    paddingBottom: 30,
  },
  floatingHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: Platform.OS === "ios" ? 90 : 60,
    paddingTop: Platform.OS === "ios" ? 40 : 10,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  floatingTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerActionButton: {
    padding: 8,
    marginLeft: 8,
  },
  headerSpacer: {
    width: 40,
  },
  heroImageContainer: {
    height: 300,
    width: "100%",
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  backButtonAbsolute: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 20,
    left: 20,
    padding: 8,
    borderRadius: 20,
  },
  imageActions: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 20,
    right: 20,
    flexDirection: "row",
  },
  imageActionButton: {
    padding: 8,
    borderRadius: 20,
    marginLeft: 8,
  },
  plantInfoContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingTop: 20,
    paddingHorizontal: 20,
    minHeight: 500,
  },
  plantTitleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  plantName: {
    fontSize: 24,
    fontWeight: "bold",
  },
  scientificName: {
    fontSize: 16,
    fontStyle: "italic",
    marginTop: 4,
  },
  rarityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  rarityText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  tabsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    borderRadius: 12,
    overflow: "hidden",
    gap: 8,
  },
  tabButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 6,
  },
  tabContent: {
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  sectionText: {
    fontSize: 15,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    marginRight: 10,
    width: 120,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
  infoValueContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: "transparent",
    marginLeft: 8,
  },
  benefitsContainer: {
    marginTop: 4,
  },
  benefitItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  benefitBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
    marginTop: 6,
  },
  benefitText: {
    fontSize: 15,
    flex: 1,
    lineHeight: 20,
  },
  propertiesContainer: {
    marginTop: 8,
    marginBottom: 16,
  },
  propertiesList: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  formulations: {
    marginTop: 4,
  },
  formulationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  formulationBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
    marginTop: 6,
  },
  formulationContent: {
    flex: 1,
  },
  formulationName: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  formulationDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  dosageWarning: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(255, 0, 0, 0.05)",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  warningIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  view3DButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 16,
  },
  view3DButtonText: {
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 10,
  },
  chatContainer: {
    flex: 1,
  },
  chatLanguageSelector: {
    marginBottom: 8,
  },
  chatMessages: {
    height: 350,
    marginBottom: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  chatMessagesContent: {
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  relatedPlantsSection: {
    marginTop: 8,
    marginBottom: 16,
  },
  relatedLoading: {
    marginVertical: 20,
  },
  relatedPlantCard: {
    width: 150,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 12,
    marginTop: 8,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  relatedPlantImage: {
    width: "100%",
    height: 100,
    resizeMode: "cover",
  },
  relatedPlantImagePlaceholder: {
    width: "100%",
    height: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  relatedPlantInfo: {
    padding: 10,
  },
  relatedPlantName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  relatedPlantScientific: {
    fontSize: 12,
    fontStyle: "italic",
  },
  emptyText: {
    fontSize: 14,
    marginTop: 10,
    marginBottom: 10,
    textAlign: "center",
  },
  container3D: {
    flex: 1,
    backgroundColor: "#000",
  },
  closeButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 20,
    right: 20,
    zIndex: 100,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  aiIcon: {
    marginRight: 6,
  },
  aiBadgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  typingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    marginTop: 8,
  },
  typingSpinner: {
    marginRight: 8,
  },
  typingText: {
    fontSize: 14,
  },
})

export default PlantDetailScreen
