"use client"

import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
  Animated,
  Dimensions,
  StatusBar,
  SafeAreaView,
  Pressable,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import geminiService from "../../services/geminiService"
import { getTranslation } from "../../services/translationServices"
import textToSpeechService from "../../services/textToSpeechService"
import { BlurView } from "expo-blur"
import { useLanguage } from "../../context/LanguageContext"
import LanguageSelectorModal from "../../components/modals/LanguageSelectorModal"
import TextToSpeech from "../../components/TextToSpeech"

const { width, height } = Dimensions.get("window")

const PlantDetailModal = ({ visible, onClose, selectedPlant, navigation, colors, toast }) => {
  const [activeTab, setActiveTab] = useState("info")
  const [chatMessages, setChatMessages] = useState([])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [translatedPlant, setTranslatedPlant] = useState(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [showFullImage, setShowFullImage] = useState(false)
  const [showLanguageSelector, setShowLanguageSelector] = useState(false)

  const { language, changeLanguage } = useLanguage()

  const scrollViewRef = useRef(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(height)).current
  const imageScale = useRef(new Animated.Value(1)).current

  // Translate plant information when language or plant changes
  useEffect(() => {
    if (selectedPlant && visible) {
      translatePlantInfo()
    }
  }, [selectedPlant, language, visible])

  // Animation when modal becomes visible
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start()
    } else {
      fadeAnim.setValue(0)
      slideAnim.setValue(height)
    }
  }, [visible])

  // Translate plant information to the selected language
  const translatePlantInfo = async () => {
    if (!selectedPlant) return

    try {
      setIsLoading(true)

      // If language is English, no need to translate
      if (language === "en") {
        setTranslatedPlant(selectedPlant)
        setIsLoading(false)
        return
      }

      // Create a new object with translated properties
      const translated = { ...selectedPlant }

      // Translate each text field
      translated.name = await getTranslation(selectedPlant.name, "en", language)
      translated.description = await getTranslation(selectedPlant.description, "en", language)
      translated.properties = await getTranslation(selectedPlant.properties, "en", language)
      translated.uses = await getTranslation(selectedPlant.uses, "en", language)
      translated.benefits = await getTranslation(selectedPlant.benefits, "en", language)
      translated.precautions = await getTranslation(selectedPlant.precautions, "en", language)

      setTranslatedPlant(translated)
    } catch (error) {
      console.error("Error translating plant info:", error)
      // Fallback to original plant info
      setTranslatedPlant(selectedPlant)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle sending a message in the chat
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userMessage = inputMessage.trim()
    setInputMessage("")

    // Add user message to chat
    setChatMessages((prevMessages) => [
      ...prevMessages,
      { id: Date.now().toString(), text: userMessage, sender: "user" },
    ])

    // Scroll to bottom of chat
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true })
    }, 100)

    try {
      setIsLoading(true)

      // Get response from Gemini API
      const response = await geminiService.chatWithPlant(selectedPlant.name, userMessage, language)

      // Add AI response to chat
      setChatMessages((prevMessages) => [
        ...prevMessages,
        { id: (Date.now() + 1).toString(), text: response, sender: "ai" },
      ])

      // Scroll to bottom of chat
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true })
      }, 100)
    } catch (error) {
      console.error("Error getting chat response:", error)

      // Add error message to chat
      const errorMessage = await getTranslation(
        "Sorry, I couldn't process your request. Please try again.",
        "en",
        language,
      )

      setChatMessages((prevMessages) => [
        ...prevMessages,
        { id: (Date.now() + 1).toString(), text: errorMessage, sender: "ai" },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  // Handle text-to-speech functionality
  const handleSpeak = async (text) => {
    if (isSpeaking) {
      // Stop speaking if already speaking
      await textToSpeechService.stop()
      setIsSpeaking(false)
    } else {
      // Start speaking
      setIsSpeaking(true)

      // Set the language for TTS
      textToSpeechService.setLanguage(language)

      // Speak the text
      await textToSpeechService.speak(text, {
        onDone: () => {
          setIsSpeaking(false)
        },
        onError: () => {
          setIsSpeaking(false)
          toast({
            title: "Error",
            description: "Could not play audio. Please try again.",
            variant: "destructive",
          })
        },
      })
    }
  }

  // Stop speaking when modal is closed
  useEffect(() => {
    return () => {
      if (isSpeaking) {
        textToSpeechService.stop()
      }
    }
  }, [isSpeaking])

  // Handle image press to show full screen
  const handleImagePress = () => {
    Animated.spring(imageScale, {
      toValue: showFullImage ? 1 : 1.05,
      friction: 8,
      useNativeDriver: true,
    }).start()
    setShowFullImage(!showFullImage)
  }

  // Handle language selection
  const handleLanguageSelect = async (languageCode) => {
    await changeLanguage(languageCode)
    setShowLanguageSelector(false)
  }

  if (!visible || !selectedPlant) return null

  const plant = translatedPlant || selectedPlant

  // Get section icon based on title
  const getSectionIcon = (title) => {
    switch (title.toLowerCase()) {
      case "description":
        return "info"
      case "ayurvedic properties":
        return "feather"
      case "traditional uses":
        return "book-open"
      case "health benefits":
        return "heart"
      case "precautions":
        return "alert-triangle"
      default:
        return "circle"
    }
  }

  return (
    <Modal visible={visible} animationType="none" transparent={false} onRequestClose={onClose}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      >
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors?.background || "#fff" }]}>
          <Animated.View
            style={[
              styles.container,
              { backgroundColor: colors?.background || "#fff" },
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            {/* Full screen image view */}
            {showFullImage && (
              <Pressable
                style={[styles.fullImageContainer, { backgroundColor: "rgba(0,0,0,0.9)" }]}
                onPress={handleImagePress}
              >
                <Animated.Image
                  source={{ uri: plant.mainImage }}
                  style={[styles.fullImage, { transform: [{ scale: imageScale }] }]}
                  resizeMode="contain"
                />
                <TouchableOpacity style={styles.closeFullImageButton} onPress={handleImagePress}>
                  <Feather name="x" size={24} color="#fff" />
                </TouchableOpacity>
              </Pressable>
            )}

            {/* Plant Image Header */}
            <View style={styles.imageContainer}>
              <TouchableOpacity activeOpacity={0.9} onPress={handleImagePress}>
                <Image source={{ uri: plant.mainImage }} style={styles.plantImage} resizeMode="cover" />
              </TouchableOpacity>

              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.8)"]}
                style={styles.imageGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
              >
                <View style={styles.plantInfo}>
                  <Text style={styles.plantName}>{plant.name}</Text>
                  {plant.scientificName && <Text style={styles.scientificName}>{plant.scientificName}</Text>}
                </View>
              </LinearGradient>

              {/* Back button with blur effect */}
              <View style={styles.headerButtonsContainer}>
                <TouchableOpacity onPress={onClose} style={styles.backButton}>
                  <BlurView intensity={80} tint="dark" style={styles.blurView}>
                    <Feather name="arrow-left" size={22} color="#fff" />
                  </BlurView>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.speakButton}
                  onPress={() =>
                    handleSpeak(
                      activeTab === "info"
                        ? `${plant.name}. ${plant.description}`
                        : chatMessages.map((msg) => msg.text).join(". "),
                    )
                  }
                >
                  <BlurView intensity={80} tint="dark" style={styles.blurView}>
                    <Feather name={isSpeaking ? "pause" : "volume-2"} size={22} color="#fff" />
                  </BlurView>
                </TouchableOpacity>
              </View>
            </View>

            {/* Language Selector */}
            <View style={styles.languageSelectorContainer}>
              <TouchableOpacity
                style={[styles.languageSelector, { backgroundColor: colors?.primary || "#4CAF50" }]}
                onPress={() => setShowLanguageSelector(true)}
              >
                <Feather name="globe" size={16} color="#fff" style={styles.languageIcon} />
                <Text style={styles.languageText}>
                  {language === "en"
                    ? "English"
                    : language === "hi"
                      ? "हिंदी"
                      : language === "mr"
                        ? "मराठी"
                        : language === "te"
                          ? "తెలుగు"
                          : language === "bn"
                            ? "বাংলা"
                            : "English"}
                </Text>
                <Feather name="chevron-down" size={16} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={[styles.tabContainer, { borderBottomColor: colors?.border || "#eee" }]}>
              <TouchableOpacity
                style={[styles.tab, activeTab === "info" && styles.activeTab]}
                onPress={() => setActiveTab("info")}
              >
                <Feather
                  name="book"
                  size={18}
                  color={activeTab === "info" ? colors?.primary || "#4CAF50" : colors?.textSecondary || "#666"}
                  style={styles.tabIcon}
                />
                <Text
                  style={[
                    styles.tabText,
                    { color: activeTab === "info" ? colors?.primary || "#4CAF50" : colors?.textSecondary || "#666" },
                  ]}
                >
                  Information
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tab, activeTab === "chat" && styles.activeTab]}
                onPress={() => setActiveTab("chat")}
              >
                <Feather
                  name="message-circle"
                  size={18}
                  color={activeTab === "chat" ? colors?.primary || "#4CAF50" : colors?.textSecondary || "#666"}
                  style={styles.tabIcon}
                />
                <Text
                  style={[
                    styles.tabText,
                    { color: activeTab === "chat" ? colors?.primary || "#4CAF50" : colors?.textSecondary || "#666" },
                  ]}
                >
                  Chat
                </Text>
              </TouchableOpacity>
            </View>

            {/* Content */}
            <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
              {isLoading && !translatedPlant ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={colors?.primary || "#4CAF50"} />
                  <Text style={[styles.loadingText, { color: colors?.textSecondary || "#666" }]}>
                    Loading plant information...
                  </Text>
                </View>
              ) : activeTab === "info" ? (
                <ScrollView style={styles.infoContainer} showsVerticalScrollIndicator={false}>
                  {/* Description */}
                  <View style={[styles.sectionCard, { backgroundColor: colors?.card || "#f9f9f9" }]}>
                    <View style={styles.sectionHeader}>
                      <View style={[styles.sectionIconContainer, { backgroundColor: "#4CAF5015" }]}>
                        <Feather name={getSectionIcon("Description")} size={18} color={colors?.primary || "#4CAF50"} />
                      </View>
                      <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Description</Text>
                    </View>
                    <Text style={[styles.sectionText, { color: colors?.textSecondary || "#666" }]}>
                      {plant.description || "No description available."}
                    </Text>
                  </View>

                  {/* Properties */}
                  <View style={[styles.sectionCard, { backgroundColor: colors?.card || "#f9f9f9" }]}>
                    <View style={styles.sectionHeader}>
                      <View style={[styles.sectionIconContainer, { backgroundColor: "#9C27B015" }]}>
                        <Feather
                          name={getSectionIcon("Ayurvedic Properties")}
                          size={18}
                          color={colors?.primary || "#4CAF50"}
                        />
                      </View>
                      <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Ayurvedic Properties</Text>
                    </View>
                    <Text style={[styles.sectionText, { color: colors?.textSecondary || "#666" }]}>
                      {plant.properties || "No properties information available."}
                    </Text>
                  </View>

                  {/* Uses */}
                  <View style={[styles.sectionCard, { backgroundColor: colors?.card || "#f9f9f9" }]}>
                    <View style={styles.sectionHeader}>
                      <View style={[styles.sectionIconContainer, { backgroundColor: "#FF980015" }]}>
                        <Feather
                          name={getSectionIcon("Traditional Uses")}
                          size={18}
                          color={colors?.primary || "#4CAF50"}
                        />
                      </View>
                      <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Traditional Uses</Text>
                    </View>
                    <Text style={[styles.sectionText, { color: colors?.textSecondary || "#666" }]}>
                      {plant.uses || "No uses information available."}
                    </Text>
                  </View>

                  {/* Benefits */}
                  <View style={[styles.sectionCard, { backgroundColor: colors?.card || "#f9f9f9" }]}>
                    <View style={styles.sectionHeader}>
                      <View style={[styles.sectionIconContainer, { backgroundColor: "#F4433615" }]}>
                        <Feather
                          name={getSectionIcon("Health Benefits")}
                          size={18}
                          color={colors?.primary || "#4CAF50"}
                        />
                      </View>
                      <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Health Benefits</Text>
                    </View>
                    <Text style={[styles.sectionText, { color: colors?.textSecondary || "#666" }]}>
                      {plant.benefits || "No benefits information available."}
                    </Text>
                  </View>

                  {/* Precautions */}
                  <View style={[styles.sectionCard, { backgroundColor: colors?.card || "#f9f9f9" }]}>
                    <View style={styles.sectionHeader}>
                      <View style={[styles.sectionIconContainer, { backgroundColor: "#FF572215" }]}>
                        <Feather name={getSectionIcon("Precautions")} size={18} color={colors?.primary || "#4CAF50"} />
                      </View>
                      <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Precautions</Text>
                    </View>
                    <Text style={[styles.sectionText, { color: colors?.textSecondary || "#666" }]}>
                      {plant.precautions || "No precautions information available."}
                    </Text>
                  </View>

                  {/* Spacing at bottom */}
                  <View style={{ height: 30 }} />
                </ScrollView>
              ) : (
                <View style={styles.chatContainer}>
                  <ScrollView
                    ref={scrollViewRef}
                    style={styles.chatMessages}
                    contentContainerStyle={styles.chatMessagesContent}
                    showsVerticalScrollIndicator={false}
                  >
                    {/* Welcome message */}
                    {chatMessages.length === 0 && (
                      <View style={styles.welcomeMessageContainer}>
                        <View style={[styles.aiAvatar, { backgroundColor: colors?.primary + "20" || "#4CAF5020" }]}>
                          <Feather name="cpu" size={20} color={colors?.primary || "#4CAF50"} />
                        </View>
                        <View style={[styles.aiMessage, { backgroundColor: colors?.card || "#f5f5f5" }]}>
                          <Text style={[styles.messageText, { color: colors?.text || "#000" }]}>
                            {getTranslation(
                              `Hello! I'm your Ayurvedic plant assistant. Ask me anything about ${plant.name}.`,
                              "en",
                              currentLanguage,
                            )}
                          </Text>
                        </View>
                      </View>
                    )}

                    {/* Chat messages */}
                    {chatMessages.map((message, index) => (
                      <View
                        key={message.id}
                        style={[
                          styles.messageContainer,
                          message.sender === "user" ? styles.userMessageContainer : styles.aiMessageContainer,
                        ]}
                      >
                        {message.sender === "ai" && (
                          <View style={[styles.aiAvatar, { backgroundColor: colors?.primary + "20" || "#4CAF5020" }]}>
                            <Feather name="cpu" size={16} color={colors?.primary || "#4CAF50"} />
                          </View>
                        )}
                        <View
                          style={[
                            message.sender === "user" ? styles.userMessage : styles.aiMessage,
                            {
                              backgroundColor:
                                message.sender === "user" ? colors?.primary || "#4CAF50" : colors?.card || "#f5f5f5",
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.messageText,
                              { color: message.sender === "user" ? "#fff" : colors?.text || "#000" },
                            ]}
                          >
                            {message.text}
                          </Text>

                          {message.sender === "ai" && (
                            <View style={styles.messageActions}>
                              <TextToSpeech
                                text={message.text}
                                language={currentLanguage}
                                colors={colors}
                                small={true}
                              />
                            </View>
                          )}
                        </View>
                        {message.sender === "user" && (
                          <View style={[styles.userAvatar, { backgroundColor: colors?.primary || "#4CAF50" }]}>
                            <Feather name="user" size={16} color="#fff" />
                          </View>
                        )}
                      </View>
                    ))}

                    {/* Loading indicator */}
                    {isLoading && (
                      <View style={styles.aiMessageContainer}>
                        <View style={[styles.aiAvatar, { backgroundColor: colors?.primary + "20" || "#4CAF5020" }]}>
                          <Feather name="cpu" size={16} color={colors?.primary || "#4CAF50"} />
                        </View>
                        <View style={[styles.aiMessage, { backgroundColor: colors?.card || "#f5f5f5" }]}>
                          <ActivityIndicator size="small" color={colors?.primary || "#4CAF50"} />
                        </View>
                      </View>
                    )}

                    {/* Spacing at bottom */}
                    <View style={{ height: 20 }} />
                  </ScrollView>

                  {/* Input area */}
                  <View style={[styles.inputContainer, { borderTopColor: colors?.border || "#eee" }]}>
                    <TextInput
                      style={[
                        styles.input,
                        { backgroundColor: colors?.card || "#f5f5f5", color: colors?.text || "#000" },
                      ]}
                      placeholder={getTranslation("Ask about this plant...", "en", currentLanguage)}
                      placeholderTextColor={colors?.textSecondary || "#666"}
                      value={inputMessage}
                      onChangeText={setInputMessage}
                      multiline
                      maxLength={500}
                      onSubmitEditing={handleSendMessage}
                      editable={!isLoading}
                    />
                    <TouchableOpacity
                      style={[
                        styles.sendButton,
                        { backgroundColor: colors?.primary || "#4CAF50" },
                        isLoading && { opacity: 0.7 },
                        !inputMessage.trim() && { opacity: 0.5 },
                      ]}
                      onPress={handleSendMessage}
                      disabled={isLoading || !inputMessage.trim()}
                    >
                      <Feather name="send" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </Animated.View>
          </Animated.View>
        </SafeAreaView>
      </KeyboardAvoidingView>

      {/* Language Selector Modal */}
      <LanguageSelectorModal
        visible={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
        onSelectLanguage={handleLanguageSelect}
        currentLanguage={language}
        colors={colors}
      />
    </Modal>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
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
  imageGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  plantInfo: {
    width: "100%",
  },
  plantName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  scientificName: {
    fontSize: 16,
    fontStyle: "italic",
    color: "#fff",
    opacity: 0.9,
    marginTop: 4,
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  headerButtonsContainer: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 20,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
  },
  speakButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
  },
  blurView: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
  },
  languageSelectorContainer: {
    position: "absolute",
    top: 240,
    right: 20,
    zIndex: 10,
  },
  languageSelector: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#4CAF50",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  languageIcon: {
    marginRight: 6,
  },
  languageText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
    marginRight: 6,
  },
  tabContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginTop: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#4CAF50",
  },
  tabIcon: {
    marginRight: 8,
  },
  tabText: {
    fontSize: 16,
    fontWeight: "500",
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  infoContainer: {
    flex: 1,
    padding: 16,
  },
  sectionCard: {
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  sectionText: {
    fontSize: 16,
    lineHeight: 24,
  },
  chatContainer: {
    flex: 1,
    justifyContent: "space-between",
  },
  chatMessages: {
    flex: 1,
    padding: 16,
  },
  chatMessagesContent: {
    flexGrow: 1,
  },
  welcomeMessageContainer: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "flex-start",
  },
  messageContainer: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "flex-start",
  },
  userMessageContainer: {
    justifyContent: "flex-end",
  },
  aiMessageContainer: {
    justifyContent: "flex-start",
  },
  userMessage: {
    backgroundColor: "#4CAF50",
    borderRadius: 20,
    borderBottomRightRadius: 4,
    padding: 12,
    maxWidth: "75%",
    marginRight: 8,
  },
  aiMessage: {
    backgroundColor: "#f5f5f5",
    borderRadius: 20,
    borderBottomLeftRadius: 4,
    padding: 12,
    maxWidth: "75%",
    marginLeft: 8,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#4CAF5020",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  messageActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderTopWidth: 1,
    paddingBottom: Platform.OS === "ios" ? 30 : 12,
  },
  input: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  fullImageContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.9)",
    zIndex: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: {
    width: width,
    height: height * 0.7,
    resizeMode: "contain",
  },
  closeFullImageButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 20,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
})

export default PlantDetailModal
