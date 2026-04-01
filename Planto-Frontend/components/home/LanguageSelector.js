"use client"

import { TouchableOpacity, Text, StyleSheet } from "react-native"
import { Feather } from "@expo/vector-icons"

const LanguageSelector = ({ currentLanguage, onPress, colors, style }) => {
  const getLanguageFlag = (code) => {
    switch (code) {
      case "en":
        return "🇺🇸"
      case "hi":
        return "🇮🇳"
      case "mr":
        return "🇮🇳"
      case "te":
        return "🇮🇳"
      case "bn":
        return "🇧🇩"
      case "sa":
        return "🇮🇳"
      default:
        return "🌐"
    }
  }

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors?.primary + "15" || "#4CAF5015" }, style]}
      onPress={onPress}
    >
      <Text style={styles.flag}>{getLanguageFlag(currentLanguage)}</Text>
      <Text style={[styles.code, { color: colors?.primary || "#4CAF50" }]}>{currentLanguage.toUpperCase()}</Text>
      <Feather name="chevron-down" size={14} color={colors?.primary || "#4CAF50"} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  flag: {
    fontSize: 14,
    marginRight: 4,
  },
  code: {
    fontSize: 12,
    fontWeight: "600",
    marginRight: 4,
  },
})

export default LanguageSelector
