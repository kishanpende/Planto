"use client"

import { TouchableOpacity, Text, StyleSheet } from "react-native"
import { Feather } from "@expo/vector-icons"

const TextToSpeech = ({ text, language = "en", colors, small = false }) => {
  // Placeholder component after removing expo-speech dependency
  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: colors?.primary + "15" || "#4CAF5015" }]}
      disabled={true}
    >
      <Feather name="volume-x" size={small ? 14 : 16} color={colors?.primary || "#4CAF50"} />
      {!small && <Text style={[styles.text, { color: colors?.primary || "#4CAF50" }]}>Disabled</Text>}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  text: {
    marginLeft: 6,
    fontWeight: "500",
    fontSize: 14,
  },
})

export default TextToSpeech
