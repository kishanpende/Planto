import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { Feather } from "@expo/vector-icons"

/**
 * Chat message component
 */
const ChatMessage = ({ message, colors, onSpeakPress, isSpeaking, isLatestMessage = false }) => {
  const isUser = message.role === "user"

  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.assistantContainer,
        isLatestMessage && styles.latestMessage,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.userBubble, { backgroundColor: colors.primary + "15" }]
            : [styles.assistantBubble, { backgroundColor: colors.card }],
        ]}
      >
        <Text style={[styles.messageText, { color: colors.text }]}>{message.content}</Text>

        {!isUser && onSpeakPress && (
          <TouchableOpacity
            style={[
              styles.speakButton,
              isSpeaking ? { backgroundColor: colors.destructive + "20" } : { backgroundColor: "transparent" },
            ]}
            onPress={onSpeakPress}
          >
            <Feather
              name={isSpeaking ? "square" : "volume-2"}
              size={16}
              color={isSpeaking ? colors.destructive : colors.primary}
            />
          </TouchableOpacity>
        )}
      </View>

      <Text style={[styles.roleText, { color: colors.textSecondary }]}>{isUser ? "You" : "AI Assistant"}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    maxWidth: "85%",
  },
  userContainer: {
    alignSelf: "flex-end",
  },
  assistantContainer: {
    alignSelf: "flex-start",
  },
  latestMessage: {
    marginBottom: 8,
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 4,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  roleText: {
    fontSize: 12,
    marginLeft: 8,
  },
  speakButton: {
    alignSelf: "flex-end",
    padding: 4,
    borderRadius: 12,
    marginTop: 4,
  },
})

export default ChatMessage
