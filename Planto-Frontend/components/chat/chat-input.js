import { View, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native"
import { Feather } from "@expo/vector-icons"

/**
 * Chat input component with voice input support
 */
const ChatInput = ({
  value,
  onChangeText,
  onSend,
  onVoicePress,
  isRecording,
  colors,
  isProcessing,
  placeholder = "Ask about this plant...",
}) => {
  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <TextInput
        style={[styles.input, { color: colors.text, backgroundColor: colors.background }]}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        value={value}
        onChangeText={onChangeText}
        multiline
        maxLength={500}
        editable={!isProcessing && !isRecording}
      />

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.voiceButton,
            isRecording ? { backgroundColor: colors.destructive + "20" } : { backgroundColor: colors.primary + "15" },
          ]}
          onPress={onVoicePress}
          disabled={isProcessing}
        >
          {isRecording ? (
            <Feather name="square" size={18} color={colors.destructive} />
          ) : (
            <Feather name="mic" size={18} color={colors.primary} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.sendButton,
            { backgroundColor: colors.primary },
            (isProcessing || !value.trim()) && { opacity: 0.6 },
          ]}
          onPress={onSend}
          disabled={isProcessing || !value.trim()}
        >
          {isProcessing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Feather name="send" size={18} color="#fff" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  voiceButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
})

export default ChatInput
