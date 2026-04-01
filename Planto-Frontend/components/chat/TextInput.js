"use client"
import { View, TextInput as RNTextInput, StyleSheet, TouchableOpacity, Platform } from "react-native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"

const TextInput = ({ value, onChangeText, onSubmit, placeholder, onVoicePress, isRecording }) => {
  const { colors } = useTheme()

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <RNTextInput
          style={[styles.input, { color: colors.text }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          multiline
          onSubmitEditing={onSubmit}
        />
        <TouchableOpacity
          style={[styles.voiceButton, isRecording && { backgroundColor: colors.destructive + "20" }]}
          onPressIn={onVoicePress}
          onPressOut={onVoicePress}
        >
          <Feather
            name={isRecording ? "mic-off" : "mic"}
            size={20}
            color={isRecording ? colors.destructive : colors.primary}
          />
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={[styles.sendButton, { backgroundColor: colors.primary }]} onPress={onSubmit}>
        <Feather name="send" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  inputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 15,
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: Platform.OS === "ios" ? 40 : null,
    paddingVertical: 10,
    fontSize: 15,
  },
  voiceButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
})

export default TextInput
