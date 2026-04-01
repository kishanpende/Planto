import React, { useState, useEffect, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  ActivityIndicator,
  ScrollView,
  Platform,
  Alert,
  TextInput,
  FlatList,
  Keyboard,
  Dimensions,
  SafeAreaView,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import * as Speech from "expo-speech"
import plantIdentificationService from "../../services/plantIdentificationService"
import geminiService from "../../services/geminiService"
import translationService from "../../services/translationServices"
import { LinearGradient } from "expo-linear-gradient"
import { useLanguage } from "../../context/LanguageContext"
import LanguageSelectorModal from "../../components/modals/LanguageSelectorModal"

// Native languages supported
const LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", flag: "🇺🇸" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", flag: "🇮🇳" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", flag: "🇮🇳" },
]

const PlantScanModal = ({ visible, onClose, onScanComplete, colors }) => {
  const [capturedImage, setCapturedImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [scanError, setScanError] = useState(null)
  const [cameraVisible, setCameraVisible] = useState(false)
  const [showLanguageModal, setShowLanguageModal] = useState(false)
  const [identifiedPlant, setIdentifiedPlant] = useState(null)
  const [activeTab, setActiveTab] = useState("info") // Default to info tab
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState("")
  const [chatLoading, setChatLoading] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speakingSection, setSpeakingSection] = useState(null)
  const [translatedContent, setTranslatedContent] = useState(null)
  const [translationLoading, setTranslationLoading] = useState(false)
  const [translationCache, setTranslationCache] = useState({}) // Cache for translations

  const { currentLanguage, changeLanguage } = useLanguage()
  const scrollViewRef = useRef(null)
  const chatScrollRef = useRef(null)
  const { width, height } = Dimensions.get("window")

  useEffect(() => {
    // Reset state when modal opens
    if (visible) {
      setCapturedImage(null)
      setScanError(null)
      setLoading(false)
    }
  }, [visible])

  useEffect(() => {
    // Request camera permissions when component mounts
    ;(async () => {
      try {
        const { status } = await ImagePicker.requestCameraPermissionsAsync()
        if (status !== "granted") {
          Alert.alert(
            "Camera Permission Required",
            "Please grant camera permission to use the plant scanner feature.",
            [{ text: "OK" }],
          )
        }
      } catch (error) {
        console.error("Error requesting camera permission:", error)
      }
    })()
  }, [])

  // Scroll to bottom of chat when new messages are added
  useEffect(() => {
    if (chatScrollRef.current && messages.length > 0) {
      setTimeout(() => {
        chatScrollRef.current.scrollToEnd({ animated: true })
      }, 200)
    }
  }, [messages])

  // Stop speaking when component unmounts
  useEffect(() => {
    return () => {
      if (isSpeaking) {
        Speech.stop()
      }
    }
  }, [isSpeaking])

  // Translate content when language changes
  useEffect(() => {
    if (identifiedPlant && currentLanguage !== "en") {
      translatePlantContent(currentLanguage)
    } else if (currentLanguage === "en") {
      // Reset to original content
      setTranslatedContent(null)
    }
  }, [currentLanguage, identifiedPlant])

  const takePicture = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0]
        setCapturedImage(selectedImage.uri)
        setCameraVisible(false)
        processImage(selectedImage.uri)
      }
    } catch (error) {
      console.error("Error taking picture:", error)
      setScanError("Failed to capture image. Please try again.")
      setCameraVisible(false)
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
        const selectedImage = result.assets[0]
        setCapturedImage(selectedImage.uri)
        processImage(selectedImage.uri)
      }
    } catch (error) {
      console.error("Error picking image:", error)
      setScanError("Failed to select image. Please try again.")
    }
  }

  const processImage = async (imageUri) => {
    setLoading(true)
    setScanError(null)
    setMessages([]) // Clear previous chat messages
    setTranslatedContent(null) // Clear previous translations

    try {
      // First try to use Gemini API for plant identification
      const plantData = await geminiService.processImage(imageUri, currentLanguage)

      if (plantData) {
        // Create a plant object with the image and Gemini data
        const plant = {
          _id: "identified-plant",
          name: plantData.name || "Identified Plant",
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
        setActiveTab("info") // Set to info tab after identification

        // Add initial system message
        setMessages([
          {
            id: Date.now().toString(),
            text: `I've identified this as ${plant.name} (${plant.scientificName}). What would you like to know about it?`,
            sender: "system",
            timestamp: new Date(),
          },
        ])

        // If current language is not English, translate the content
        if (currentLanguage !== "en") {
          translatePlantContent(currentLanguage)
        }
      } else {
        // Fallback to local identification service
        const result = await plantIdentificationService.identifyPlant(imageUri)

        if (result && result.plant) {
          setIdentifiedPlant(result.plant)
          setActiveTab("info") // Set to info tab after identification

          // Add initial system message
          setMessages([
            {
              id: Date.now().toString(),
              text: `I've identified this as ${result.plant.name} (${result.plant.scientificName}). What would you like to know about it?`,
              sender: "system",
              timestamp: new Date(),
            },
          ])

          // If current language is not English, translate the content
          if (currentLanguage !== "en") {
            translatePlantContent(currentLanguage)
          }
        } else {
          throw new Error("Could not identify plant")
        }
      }
    } catch (error) {
      console.error("Error processing image:", error)
      setScanError("Failed to identify plant. Please try again with a clearer image.")
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    // Stop any ongoing speech
    if (isSpeaking) {
      Speech.stop()
      setIsSpeaking(false)
      setSpeakingSection(null)
    }

    // Clear all scan-related state to avoid caching previous data
    setCapturedImage(null)
    setIdentifiedPlant(null)
    setMessages([])
    setTranslatedContent(null)
    setTranslationCache({})
    setInputMessage("")
    setActiveTab("info")
    setScanError(null)
    setCameraVisible(false)
    if (onClose) onClose()
  }

  const openCamera = async () => {
    try {
      setCameraVisible(true)
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      setCameraVisible(false)

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0]
        setCapturedImage(selectedImage.uri)
        processImage(selectedImage.uri)
      }
    } catch (error) {
      console.error("Error taking picture:", error)
      setScanError("Failed to capture image. Please try again.")
      setCameraVisible(false)
    }
  }

  const handleLanguageSelect = async (languageCode) => {
    // Only change language if it's different
    if (languageCode !== currentLanguage) {
      await changeLanguage(languageCode)
      // Translation will be triggered by the useEffect hook
    }
  }

  // Improved translation function with caching
  const translatePlantContent = async (targetLanguage) => {
    if (!identifiedPlant) return

    setTranslationLoading(true)

    try {
      // Check if we already have this translation in cache
      const cacheKey = `${identifiedPlant._id || 'plant'}_${targetLanguage}`
      if (translationCache[cacheKey]) {
        setTranslatedContent(translationCache[cacheKey])
        setTranslationLoading(false)
        return
      }

      // Create a new object to store translated content
      const translatedData = {
        // Keep these properties as they are
        scientificName: identifiedPlant.scientificName,
        family: identifiedPlant.family,
        mainImage: identifiedPlant.mainImage,
      }

      // Define fields that need translation
      const fieldsToTranslate = [
        'name', 
        'description', 
        'properties', 
        'uses', 
        'benefits', 
        'precautions'
      ]

      // Use Promise.all to translate all fields in parallel
      await Promise.all(
        fieldsToTranslate.map(async (field) => {
          if (identifiedPlant[field]) {
            try {
              const translatedText = await translationService.getTranslation(
                identifiedPlant[field], 
                targetLanguage
              )
              translatedData[field] = translatedText || identifiedPlant[field]
            } catch (error) {
              console.error(`Error translating ${field}:`, error)
              translatedData[field] = identifiedPlant[field] // Fallback to original
            }
          } else {
            translatedData[field] = ''
          }
        })
      )

      // Update state with translated content
      setTranslatedContent(translatedData)
      
      // Save to cache
      setTranslationCache(prev => ({
        ...prev,
        [cacheKey]: translatedData
      }))
      
      // Also translate any existing chat messages
      if (messages.length > 0) {
        const translatedMessages = await Promise.all(
          messages.map(async (message) => {
            if (message.sender === 'system') {
              try {
                const translatedText = await translationService.getTranslation(
                  message.text,
                  targetLanguage
                )
                return {
                  ...message,
                  text: translatedText || message.text
                }
              } catch (error) {
                console.error('Error translating message:', error)
                return message
              }
            }
            return message
          })
        )
        setMessages(translatedMessages)
      }
    } catch (error) {
      console.error("Translation error:", error)
      Alert.alert(
        "Translation Error", 
        "Failed to translate content. Please try again."
      )
    } finally {
      setTranslationLoading(false)
    }
  }

  // Improved chat function
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !identifiedPlant) return
    
    // Add user message to chat
    const userMessage = {
      id: Date.now().toString(),
      text: inputMessage,
      sender: "user",
      timestamp: new Date(),
    }
    
    setMessages(prevMessages => [...prevMessages, userMessage])
    setInputMessage("")
    setChatLoading(true)
    Keyboard.dismiss()
    
    try {
      // Since geminiService.chat is undefined, we'll implement a workaround
      // using the existing geminiService.chatWithPlant function
      let response
      
      if (geminiService.chatWithPlant) {
        response = await geminiService.chatWithPlant(
          identifiedPlant.name,
          inputMessage,
          currentLanguage
        )
      } else {
        // Fallback if chatWithPlant doesn't exist
        response = await geminiService.processTextQuery(
          `About ${identifiedPlant.name} (${identifiedPlant.scientificName}): ${inputMessage}`,
          currentLanguage
        )
        
        // Extract text from response if it's an object
        if (typeof response === 'object') {
          response = response.description || JSON.stringify(response)
        }
      }
      
      // Add AI response to chat
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        text: response || "I'm sorry, I couldn't process that request.",
        sender: "system",
        timestamp: new Date(),
      }
      
      setMessages(prevMessages => [...prevMessages, aiMessage])
    } catch (error) {
      console.error("Error sending message:", error)
      
      // Add error message
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I encountered an error processing your request. Please try again.",
        sender: "system",
        timestamp: new Date(),
        isError: true,
      }
      
      setMessages(prevMessages => [...prevMessages, errorMessage])
    } finally {
      setChatLoading(false)
    }
  }

  // Text-to-speech functionality
  const speakText = (text, section) => {
    if (isSpeaking && speakingSection === section) {
      Speech.stop()
      setIsSpeaking(false)
      setSpeakingSection(null)
      return
    }
    
    // Stop any current speech
    if (isSpeaking) {
      Speech.stop()
    }
    
    setIsSpeaking(true)
    setSpeakingSection(section)
    
    Speech.speak(text, {
      language: currentLanguage,
      onDone: () => {
        setIsSpeaking(false)
        setSpeakingSection(null)
      },
      onError: (error) => {
        console.error("Speech error:", error)
        setIsSpeaking(false)
        setSpeakingSection(null)
      }
    })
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

  const renderPlantInfo = () => {
    if (!identifiedPlant) {
      return (
        <View style={styles.emptyStateContainer}>
          <Feather name="camera-off" size={50} color={colors?.textMuted || "#777"} />
          <Text style={[styles.emptyStateText, { color: colors?.text || "#000" }]}>
            No plant identified yet. Take a picture first!
          </Text>
        </View>
      )
    }

    const displayData = translatedContent || identifiedPlant

    return (
      <ScrollView
        style={styles.infoScrollView}
        contentContainerStyle={styles.infoContentContainer}
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
      >
        <Image 
          source={{ uri: identifiedPlant.mainImage }} 
          style={styles.infoImage}
          resizeMode="cover"
        />

        <View style={styles.infoSection}>
          <Text style={[styles.plantName, { color: colors?.text || "#000" }]}>
            {displayData.name}
          </Text>
          {displayData.scientificName ? (
            <Text style={[styles.scientificName, { color: colors?.textMuted || "#777" }]}>
              {displayData.scientificName}
            </Text>
          ) : null}

          {displayData.family ? (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors?.text || "#000" }]}>Family:</Text>
              <Text style={[styles.infoValue, { color: colors?.text || "#000" }]}>
                {displayData.family}
              </Text>
            </View>
          ) : null}

          {displayData.description ? (
            <View style={styles.descriptionSection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Description</Text>
                <TouchableOpacity 
                  onPress={() => speakText(displayData.description, 'description')}
                  style={styles.speakButton}
                >
                  <Feather 
                    name={speakingSection === 'description' && isSpeaking ? "volume-x" : "volume-2"} 
                    size={18} 
                    color={colors?.primary || "#4CAF50"} 
                  />
                </TouchableOpacity>
              </View>
              <Text style={[styles.descriptionText, { color: colors?.text || "#000" }]}>
                {displayData.description}
              </Text>
            </View>
          ) : null}

          {displayData.properties ? (
            <View style={styles.descriptionSection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Properties</Text>
                <TouchableOpacity 
                  onPress={() => speakText(displayData.properties, 'properties')}
                  style={styles.speakButton}
                >
                  <Feather 
                    name={speakingSection === 'properties' && isSpeaking ? "volume-x" : "volume-2"} 
                    size={18} 
                    color={colors?.primary || "#4CAF50"} 
                  />
                </TouchableOpacity>
              </View>
              <Text style={[styles.descriptionText, { color: colors?.text || "#000" }]}>
                {displayData.properties}
              </Text>
            </View>
          ) : null}

          {displayData.uses ? (
            <View style={styles.descriptionSection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Uses</Text>
                <TouchableOpacity 
                  onPress={() => speakText(displayData.uses, 'uses')}
                  style={styles.speakButton}
                >
                  <Feather 
                    name={speakingSection === 'uses' && isSpeaking ? "volume-x" : "volume-2"} 
                    size={18} 
                    color={colors?.primary || "#4CAF50"} 
                  />
                </TouchableOpacity>
              </View>
              <Text style={[styles.descriptionText, { color: colors?.text || "#000" }]}>
                {displayData.uses}
              </Text>
            </View>
          ) : null}

          {displayData.benefits ? (
            <View style={styles.descriptionSection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Benefits</Text>
                <TouchableOpacity 
                  onPress={() => speakText(displayData.benefits, 'benefits')}
                  style={styles.speakButton}
                >
                  <Feather 
                    name={speakingSection === 'benefits' && isSpeaking ? "volume-x" : "volume-2"} 
                    size={18} 
                    color={colors?.primary || "#4CAF50"} 
                  />
                </TouchableOpacity>
              </View>
              <Text style={[styles.descriptionText, { color: colors?.text || "#000" }]}>
                {displayData.benefits}
              </Text>
            </View>
          ) : null}

          {displayData.precautions ? (
            <View style={styles.descriptionSection}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors?.text || "#000" }]}>Precautions</Text>
                <TouchableOpacity 
                  onPress={() => speakText(displayData.precautions, 'precautions')}
                  style={styles.speakButton}
                >
                  <Feather 
                    name={speakingSection === 'precautions' && isSpeaking ? "volume-x" : "volume-2"} 
                    size={18} 
                    color={colors?.primary || "#4CAF50"} 
                  />
                </TouchableOpacity>
              </View>
              <Text style={[styles.descriptionText, { color: colors?.text || "#000" }]}>
                {displayData.precautions}
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    )
  }

  const renderChatMessage = ({ item }) => {
    const isSystem = item.sender === "system"

    return (
      <View
        style={[
          styles.messageContainer,
          isSystem ? styles.systemMessage : styles.userMessage,
          item.isError && styles.errorMessage,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            isSystem ? { color: colors?.text || "#000" } : { color: "#fff" },
            item.isError && styles.errorMessageText,
          ]}
        >
          {item.text}
        </Text>
        <Text
          style={[
            styles.messageTime,
            isSystem
              ? { color: colors?.textMuted || "#777" }
              : { color: "rgba(255,255,255,0.7)" },
          ]}
        >
          {item.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
    )
  }

  const renderChat = () => {
    return (
      <View style={styles.chatContainer}>
        {!identifiedPlant ? (
          <View style={styles.emptyStateContainer}>
            <Feather name="message-circle" size={50} color={colors?.textMuted || "#777"} />
            <Text style={[styles.emptyStateText, { color: colors?.text || "#000" }]}>
              No plant identified yet. Take a picture first!
            </Text>
          </View>
        ) : (
          <>
            <FlatList
              ref={chatScrollRef}
              data={messages}
              renderItem={renderChatMessage}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.chatList}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={() => (
                <View style={styles.chatHeader}>
                  <Image 
                    source={{ uri: identifiedPlant.mainImage }} 
                    style={styles.chatHeaderImage} 
                    resizeMode="cover"
                  />
                  <Text style={[styles.chatHeaderTitle, { color: colors?.text || "#000" }]}>
                    Chat with AI about this plant
                  </Text>
                </View>
              )}
              ListEmptyComponent={() => (
                <View style={styles.emptyChatContainer}>
                  <Text style={[styles.emptyChatText, { color: colors?.textMuted || "#777" }]}>
                    Ask questions about {(translatedContent || identifiedPlant).name}
                  </Text>
                </View>
              )}
            />

            <View style={styles.inputContainer}>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors?.card || "#f5f5f5",
                    color: colors?.text || "#000",
                    borderColor: colors?.border || "#eee",
                  },
                ]}
                placeholder="Ask about this plant..."
                placeholderTextColor={colors?.textMuted || "#777"}
                value={inputMessage}
                onChangeText={setInputMessage}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  { backgroundColor: colors?.primary || "#4CAF50" },
                  (!inputMessage.trim() || chatLoading) && { opacity: 0.5 },
                ]}
                onPress={handleSendMessage}
                disabled={!inputMessage.trim() || chatLoading}
              >
                {chatLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Feather name="send" size={20} color="#fff" />
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    )
  }

  if (!visible) return null

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={handleClose}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors?.background || "#fff" }]}>
        <View style={[styles.modalHeader, { borderBottomColor: colors?.border || "#eee" }]}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Feather name="x" size={24} color={colors?.text || "#000"} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: colors?.text || "#000" }]}>Plant Scanner</Text>

          {/* Language selector button - using the same style as FeaturedPlantDetailScreen */}
          <TouchableOpacity
            style={styles.languageButton}
            onPress={() => setShowLanguageModal(true)}
          >
            <Text style={styles.languageFlag}>
              {currentLanguage === "en" ? "🇺🇸" : 
               currentLanguage === "hi" ? "🇮🇳" : 
               currentLanguage === "mr" ? "🇮🇳" : 
               currentLanguage === "te" ? "🇮🇳" : 
               currentLanguage === "bn" ? "🇧🇩" : "🌐"}
            </Text>
            <Feather name="chevron-down" size={16} color={colors?.primary || "#4CAF50"} />
          </TouchableOpacity>
        </View>

        {!identifiedPlant ? (
          <View style={styles.contentContainer}>
            {cameraVisible ? (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={colors?.primary || "#4CAF50"} />
                <Text style={[styles.loadingText, { color: "#fff" }]}>Opening camera...</Text>
              </View>
            ) : (
              <>
                {capturedImage ? (
                  <View style={styles.previewContainer}>
                    <Image 
                      source={{ uri: capturedImage }} 
                      style={styles.previewImage} 
                      resizeMode="cover"
                    />
                    {loading && (
                      <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color={colors?.primary || "#4CAF50"} />
                        <Text style={[styles.loadingText, { color: "#fff" }]}>
                          Identifying plant...
                        </Text>
                      </View>
                    )}
                  </View>
                ) : (
                  <View style={styles.optionsContainer}>
                    <Text style={[styles.instructionText, { color: colors?.text || "#000" }]}>
                      Take a picture or select an image of a plant to identify
                    </Text>

                    <TouchableOpacity
                      style={[styles.optionButton, { backgroundColor: colors?.card || "#f5f5f5" }]}
                      onPress={openCamera}
                    >
                      <Feather name="camera" size={24} color={colors?.primary || "#4CAF50"} />
                      <Text style={[styles.optionText, { color: colors?.text || "#000" }]}>
                        Take a Picture
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.optionButton, { backgroundColor: colors?.card || "#f5f5f5" }]}
                      onPress={pickImage}
                    >
                      <Feather name="image" size={24} color={colors?.primary || "#4CAF50"} />
                      <Text style={[styles.optionText, { color: colors?.text || "#000" }]}>
                        Choose from Gallery
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {scanError && (
                  <View style={styles.errorContainer}>
                    <Text style={[styles.errorText, { color: colors?.error || "#f00" }]}>
                      {scanError}
                    </Text>
                    <TouchableOpacity
                      style={[styles.retryButton, { backgroundColor: colors?.primary || "#4CAF50" }]}
                      onPress={() => {
                        setCapturedImage(null)
                        setScanError(null)
                      }}
                    >
                      <Text style={styles.retryButtonText}>Try Again</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}
          </View>
        ) : (
          <View style={styles.identifiedContainer}>
            {/* Tabs for identified plant */}
            <View style={styles.tabsContainer}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "info" && { 
                    borderBottomColor: colors?.primary || "#4CAF50", 
                    borderBottomWidth: 2 
                  },
                ]}
                onPress={() => setActiveTab("info")}
              >
                <Feather
                  name="info"
                  size={20}
                  color={
                    activeTab === "info"
                      ? colors?.primary || "#4CAF50"
                      : colors?.textMuted || "#777"
                  }
                />
                <Text
                  style={[
                    styles.tabText,
                    {
                      color:
                        activeTab === "info"
                          ? colors?.primary || "#4CAF50"
                          : colors?.textMuted || "#777",
                    },
                  ]}
                >
                  Info
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "chat" && { 
                    borderBottomColor: colors?.primary || "#4CAF50", 
                    borderBottomWidth: 2 
                  },
                ]}
                onPress={() => setActiveTab("chat")}
              >
                <Feather
                  name="message-circle"
                  size={20}
                  color={
                    activeTab === "chat"
                      ? colors?.primary || "#4CAF50"
                      : colors?.textMuted || "#777"
                  }
                />
                <Text
                  style={[
                    styles.tabText,
                    {
                      color:
                        activeTab === "chat"
                          ? colors?.primary || "#4CAF50"
                          : colors?.textMuted || "#777",
                    },
                  ]}
                >
                  Chat
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "scan" && { 
                    borderBottomColor: colors?.primary || "#4CAF50", 
                    borderBottomWidth: 2 
                  },
                ]}
                onPress={() => {
                  setCapturedImage(null)
                  setIdentifiedPlant(null)
                  setMessages([])
                  setTranslatedContent(null)
                  setTranslationCache({})
                  setInputMessage("")
                  setScanError(null)
                  setActiveTab("scan")
                }}
              >
                <Feather
                  name="camera"
                  size={20}
                  color={
                    activeTab === "scan"
                      ? colors?.primary || "#4CAF50"
                      : colors?.textMuted || "#777"
                  }
                />
                <Text
                  style={[
                    styles.tabText,
                    {
                      color:
                        activeTab === "scan"
                          ? colors?.primary || "#4CAF50"
                          : colors?.textMuted || "#777",
                    },
                  ]}
                >
                  New Scan
                </Text>
              </TouchableOpacity>
            </View>

            {/* Content based on active tab */}
            <View style={styles.tabContent}>
              {activeTab === "info" && renderPlantInfo()}
              {activeTab === "chat" && renderChat()}
            </View>
          </View>
        )}

        {!identifiedPlant && !cameraVisible && capturedImage && !loading && !scanError && (
          <View style={styles.bottomActions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors?.muted || "#eee" }]}
              onPress={() => {
                setCapturedImage(null)
              }}
            >
              <Text style={[styles.actionButtonText, { color: colors?.text || "#000" }]}>
                Retake
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {cameraVisible && (
          <TouchableOpacity style={styles.backButton} onPress={() => setCameraVisible(false)}>
            <Feather name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
        )}

        {/* Language Selector Modal - Using the reusable component from FeaturedPlantDetailScreen */}
        <LanguageSelectorModal
          visible={showLanguageModal}
          onClose={() => setShowLanguageModal(false)}
          onSelectLanguage={handleLanguageSelect}
          currentLanguage={currentLanguage}
          colors={colors}
        />
      </SafeAreaView>
    </Modal>
  )
}

const { width, height } = Dimensions.get("window")

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 10 : 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  closeButton: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  languageButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 16,
    backgroundColor: "rgba(76, 175, 80, 0.1)",
  },
  languageFlag: {
    fontSize: 18,
    marginRight: 4,
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  optionsContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 30,
    gap: 20,
  },
  instructionText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    width: "100%",
    backgroundColor: "#f5f5f5",
    marginBottom: 12,
  },
  optionText: {
    fontSize: 16,
    marginLeft: 12,
  },
  previewContainer: {
    width: "100%",
    height: 400,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 12,
    fontSize: 16,
  },
  errorContainer: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "rgba(255, 0, 0, 0.1)",
    alignItems: "center",
  },
  errorText: {
    color: "#f00",
    textAlign: "center",
    marginBottom: 12,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#4CAF50",
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "500",
  },
  bottomActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    paddingBottom: Platform.OS === "ios" ? 40 : 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
    flexDirection: "row",
  },
  actionButtonText: {
    fontWeight: "500",
    color: "#fff",
    marginLeft: 8,
  },
  backButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 16,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  
  // Identified plant view
  identifiedContainer: {
    flex: 1,
  },
  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  tabText: {
    marginLeft: 5,
    fontWeight: "500",
  },
  tabContent: {
    flex: 1,
  },
  
  // Info view
  infoScrollView: {
    flex: 1,
  },
  infoContentContainer: {
    padding: 16,
    paddingBottom: 100, // Extra padding to ensure content is visible above language selector
  },
  infoImage: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  infoSection: {
    marginBottom: 20,
  },
  plantName: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  scientificName: {
    fontSize: 16,
    fontStyle: "italic",
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  infoLabel: {
    fontWeight: "600",
    width: 80,
  },
  infoValue: {
    flex: 1,
  },
  descriptionSection: {
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  speakButton: {
    padding: 4,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 22,
  },
  
  // Chat
  chatContainer: {
    flex: 1,
  },
  chatHeader: {
    alignItems: "center",
    padding: 16,
    marginBottom: 10,
  },
  chatHeaderImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 10,
  },
  chatHeaderTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  chatList: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  messageContainer: {
    maxWidth: "80%",
    padding: 12,

    borderRadius: 16,
    marginBottom: 10,
  },
  systemMessage: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(3, 108, 184, 0.88)",
    borderTopLeftRadius: 4,
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#4CAF50",
    borderTopRightRadius: 4,
  },
  errorMessage: {
    backgroundColor: "rgba(255, 0, 0, 0.1)",
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  errorMessageText: {
    color: "#D32F2F",
  },
  messageTime: {
    fontSize: 11,
    marginTop: 5,
    alignSelf: "flex-end",
  },
  inputContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    padding: 10,
    paddingBottom: Platform.OS === "ios" ? 30 : 10,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
    alignSelf: "flex-end",
  },
  
  // Empty state
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 16,
  },
  emptyChatContainer: {
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyChatText: {
    textAlign: "center",
    fontSize: 16,
  },
})

export default PlantScanModal