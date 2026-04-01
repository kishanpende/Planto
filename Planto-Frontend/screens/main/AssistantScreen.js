"use client"

import { useState, useEffect, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"
import apiService from "../../services/apiService"
import { useToast } from "../../components/ui/toast"

const AssistantScreen = () => {
  const { toast } = useToast()
  const { colors } = useTheme()
  const scrollViewRef = useRef(null)

  const [messages, setMessages] = useState([
    {
      id: "welcome",
      text: "Hello! I'm your Ayurveda assistant. Ask me anything about plants, herbs, or Ayurvedic practices.",
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [inputText, setInputText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)

  useEffect(() => {
    // Scroll to bottom when messages change
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true })
    }
  }, [messages])

  const handleSendMessage = async () => {
    if (!inputText.trim()) return

    const userMessage = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputText("")
    setIsLoading(true)

    try {
      // Call API to get assistant response
      const response = await apiService.post("/assistant/chat", {
        message: userMessage.text,
      })

      if (response.data.success) {
        const assistantMessage = {
          id: (Date.now() + 1).toString(),
          text: response.data.data.message,
          isUser: false,
          timestamp: new Date(),
        }

        setMessages((prev) => [...prev, assistantMessage])
      } else {
        throw new Error(response.data.message || "Failed to get response")
      }
    } catch (error) {
      console.error("Error getting assistant response:", error)
      toast({
        title: "Error",
        description: "Failed to get a response. Please try again.",
        variant: "destructive",
      })

      // Add error message
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I'm having trouble connecting right now. Please try again later.",
        isUser: false,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceInput = () => {
    // Toggle voice listening state
    setIsListening((prev) => !prev)

    if (!isListening) {
      // Start voice recognition
      toast({
        title: "Listening",
        description: "Speak now...",
        variant: "default",
      })

      // Simulate voice recognition after 3 seconds
      setTimeout(() => {
        setInputText("What are the benefits of Ashwagandha?")
        setIsListening(false)

        toast({
          title: "Voice captured",
          description: "Text converted from your speech",
          variant: "success",
        })
      }, 3000)
    } else {
      // Stop voice recognition
      setIsListening(false)
    }
  }

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Ayurveda Assistant</Text>
      </View>

      <ScrollView ref={scrollViewRef} style={styles.messagesContainer} contentContainerStyle={styles.messagesContent}>
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageBubble,
              message.isUser
                ? [styles.userMessage, { backgroundColor: colors.primary }]
                : [styles.assistantMessage, { backgroundColor: colors.card }],
            ]}
          >
            <Text style={[styles.messageText, { color: message.isUser ? "#fff" : colors.text }]}>{message.text}</Text>
            <Text
              style={[
                styles.messageTime,
                { color: message.isUser ? "rgba(255, 255, 255, 0.7)" : colors.textSecondary },
              ]}
            >
              {formatTime(message.timestamp)}
            </Text>
          </View>
        ))}

        {isLoading && (
          <View style={[styles.loadingContainer, { backgroundColor: colors.card }]}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Thinking...</Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.inputContainer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <TextInput
          style={[styles.input, { backgroundColor: colors.border, color: colors.text }]}
          placeholder="Ask something about Ayurveda..."
          placeholderTextColor={colors.textSecondary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />

        <TouchableOpacity
          style={[styles.voiceButton, isListening ? { backgroundColor: "#e74c3c" } : { backgroundColor: "#3498db" }]}
          onPress={handleVoiceInput}
        >
          <Feather name="mic" size={20} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.sendButton,
            !inputText.trim() ? { backgroundColor: colors.textSecondary } : { backgroundColor: colors.primary },
          ]}
          onPress={handleSendMessage}
          disabled={!inputText.trim() || isLoading}
        >
          <Feather name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={[styles.suggestionContainer, { backgroundColor: colors.card }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.suggestionButton, { backgroundColor: colors.border }]}
            onPress={() => setInputText("What are the benefits of Tulsi?")}
          >
            <Text style={[styles.suggestionText, { color: colors.text }]}>Benefits of Tulsi</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.suggestionButton, { backgroundColor: colors.border }]}
            onPress={() => setInputText("How to identify medicinal plants?")}
          >
            <Text style={[styles.suggestionText, { color: colors.text }]}>Identify medicinal plants</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.suggestionButton, { backgroundColor: colors.border }]}
            onPress={() => setInputText("Common Ayurvedic remedies for cold")}
          >
            <Text style={[styles.suggestionText, { color: colors.text }]}>Remedies for cold</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.suggestionButton, { backgroundColor: colors.border }]}
            onPress={() => setInputText("What is my dosha type?")}
          >
            <Text style={[styles.suggestionText, { color: colors.text }]}>Dosha types</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 24,
  },
  messageBubble: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  userMessage: {
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  assistantMessage: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
  },
  messageTime: {
    fontSize: 10,
    alignSelf: "flex-end",
    marginTop: 4,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  loadingText: {
    fontSize: 14,
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
  },
  voiceButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  suggestionContainer: {
    padding: 12,
  },
  suggestionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  suggestionText: {
    fontSize: 14,
  },
})

export default AssistantScreen
