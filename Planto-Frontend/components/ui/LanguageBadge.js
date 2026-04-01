import { TouchableOpacity, Text, StyleSheet } from "react-native"
import { Feather } from "@expo/vector-icons"

const LanguageBadge = ({ language, onPress, colors }) => {
  // Get language display text
  const getLanguageDisplay = () => {
    switch (language) {
      case "hi":
        return "हिन्दी"
      case "mr":
        return "मराठी"
      case "te":
        return "తెలుగు"
      case "bn":
        return "বাংলা"
      default:
        return "English"
    }
  }

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors?.card || "#f5f5f5" }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Feather name="globe" size={14} color={colors?.primary || "#4CAF50"} />
      <Text style={[styles.text, { color: colors?.text || "#333" }]}>{getLanguageDisplay()}</Text>
      <Feather name="chevron-down" size={14} color={colors?.textSecondary || "#666"} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
    marginHorizontal: 6,
  },
})

export default LanguageBadge
