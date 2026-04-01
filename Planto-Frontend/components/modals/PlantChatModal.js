"use client"

import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import geminiService from "../../services/geminiService"
import { getTranslation } from "../../services/translationServices"
import TextToSpeech from "../ui/TextToSpeech"

const PlantChatModal = ({ visible, onClose, plantName, colors, currentLanguage = "en" }) => {
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState(null)
  const flatListRef = useRef(null)
  const inputRef = useRef(null)

  // Add initial welcome message when modal opens
  useEffect(() => {
    // Set the initial welcome message in the correct language when the modal opens
    if (visible && messages.length === 0) {
      const welcomeMessage = {
        id: "welcome",
        text: getTranslation(
          `Hi there! I'm your Ayurvedic plant assistant. Ask me anything about ${plantName}!`,
          currentLanguage,
        ),
        sender: "bot",
        timestamp: new Date(),
      }
      setMessages([welcomeMessage])
    }
  }, [visible, plantName, currentLanguage])

  // Reset messages when language changes
  useEffect(() => {
    if (visible && messages.length > 0) {
      // Keep only the welcome message and translate it
      const welcomeMessage = {
        id: "welcome",
        text: getTranslation(
          `Hi there! I'm your Ayurvedic plant assistant. Ask me anything about ${plantName}!`,
          currentLanguage,
        ),
        sender: "bot",
        timestamp: new Date(),
      }

      // If there are user messages, keep them but remove bot responses except welcome
      const userMessages = messages.filter((msg) => msg.sender === "user")

      if (userMessages.length > 0) {
        setMessages([welcomeMessage, ...userMessages])
        // Re-process the last user message to get a response in the new language
        if (userMessages.length > 0) {
          const lastUserMessage = userMessages[userMessages.length - 1]
          handleSendMessage(lastUserMessage.text, true)
        }
      } else {
        setMessages([welcomeMessage])
      }
    }
  }, [currentLanguage])

  // Scroll to bottom when new messages are added
  useEffect(() => {
    if (messages.length > 0 && flatListRef.current) {
      setTimeout(() => {
        flatListRef.current.scrollToEnd({ animated: true })
      }, 200)
    }
  }, [messages])

  // Handle sending a message
  const handleSendMessage = async (text = inputMessage, isResend = false) => {
    const messageToSend = text.trim()
    if (!messageToSend) return

    if (!isResend) {
      const userMessage = {
        id: Date.now().toString(),
        text: messageToSend,
        sender: "user",
        timestamp: new Date(),
      }

      setMessages((prevMessages) => [...prevMessages, userMessage])
      setInputMessage("")
    }

    setIsLoading(true)
    Keyboard.dismiss()

    try {
      // Get response from Gemini API with the current language
      const response = await geminiService.chatWithPlant(plantName, messageToSend, currentLanguage)

      const botMessage = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: "bot",
        timestamp: new Date(),
      }

      setMessages((prevMessages) => {
        // If we're resending, remove any previous bot responses except welcome
        if (isResend) {
          const filteredMessages = prevMessages.filter((msg) => msg.sender === "user" || msg.id === "welcome")
          return [...filteredMessages, botMessage]
        }
        return [...prevMessages, botMessage]
      })
    } catch (error) {
      console.error("Error in chat:", error)
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: getTranslation("I'm sorry, I couldn't process your request. Please try again.", currentLanguage),
        sender: "bot",
        timestamp: new Date(),
        isError: true,
      }

      setMessages((prevMessages) => [...prevMessages, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  // Handle message selection for TTS
  const handleMessageSelect = (message) => {
    setSelectedMessage(selectedMessage?.id === message.id ? null : message)
  }

  // Safely render text content
  const safeRenderText = (content) => {
    if (content === null || content === undefined) {
      return ""
    }

    if (typeof content === "object") {
      try {
        return JSON.stringify(content)
      } catch (e) {
        return "Object data (cannot display)"
      }
    }

    return content.toString()
  }

  // Render a chat message
  const renderMessage = ({ item }) => {
    const isUser = item.sender === "user"
    const isSelected = selectedMessage?.id === item.id

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => handleMessageSelect(item)}
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.botMessageContainer,
          isUser
            ? { backgroundColor: colors?.primary + "20" || "#4CAF5020" }
            : { backgroundColor: colors?.card || "#f5f5f5" },
          item.isError && { backgroundColor: "#ffebee" },
          isSelected && { borderWidth: 2, borderColor: colors?.primary || "#4CAF50" },
        ]}
        accessibilityLabel={isUser ? "Your message" : "Assistant message"}
        accessibilityHint={isUser ? "Message you sent" : "Response from the plant assistant"}
      >
        <Text
          style={[styles.messageText, isUser ? { color: colors?.text || "#333" } : { color: colors?.text || "#333" }]}
        >
          {safeRenderText(item.text)}
        </Text>

        <View style={styles.messageFooter}>
          <Text style={styles.timestamp}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>

          {!isUser && isSelected && (
            <TextToSpeech text={item.text} language={currentLanguage} colors={colors} small={true} />
          )}
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.modalContainer, { backgroundColor: colors?.background || "#fff" }]}>
        {/* Header */}
        <LinearGradient
          colors={[colors?.primary || "#4CAF50", colors?.primary + "DD" || "#388E3C"]}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={onClose}
            accessibilityLabel="Back"
            accessibilityHint="Return to previous screen"
            accessibilityRole="button"
          >
            <Feather name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{safeRenderText(plantName)}</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.headerButton}
              accessibilityLabel="Information"
              accessibilityHint="View plant information"
              accessibilityRole="button"
            >
              <Feather name="info" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Chat Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false} // Prevents text from disappearing on some devices
        />

        {/* Loading indicator */}
        {isLoading && (
          <View style={styles.loadingContainer} accessibilityLabel="Loading" accessibilityHint="Waiting for response">
            <ActivityIndicator size="small" color={colors?.primary || "#4CAF50"} />
            <Text style={[styles.loadingText, { color: colors?.textSecondary || "#666" }]}>
              {getTranslation("loading", currentLanguage)}
            </Text>
          </View>
        )}

        {/* Input Area */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
          style={[styles.inputContainer, { backgroundColor: colors?.card || "#f5f5f5" }]}
        >
          <TextInput
            ref={inputRef}
            style={[styles.input, { color: colors?.text || "#333", backgroundColor: colors?.background || "#fff" }]}
            placeholder={getTranslation("askAboutPlant", currentLanguage)}
            placeholderTextColor={colors?.textSecondary || "#999"}
            value={inputMessage}
            onChangeText={setInputMessage}
            multiline
            maxLength={500}
            accessibilityLabel="Message input"
            accessibilityHint={`Ask a question about ${plantName}`}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              { backgroundColor: colors?.primary || "#4CAF50" },
              !inputMessage.trim() && styles.disabledButton,
            ]}
            onPress={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isLoading}
            accessibilityLabel="Send message"
            accessibilityHint="Send your question"
            accessibilityRole="button"
          >
            <Feather name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 50 : 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  headerRight: {
    flexDirection: "row",
  },
  headerButton: {
    padding: 8,
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  messageContainer: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  userMessageContainer: {
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  botMessageContainer: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  messageFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  timestamp: {
    fontSize: 10,
    color: "#999",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.5,
  },
})

export default PlantChatModal
