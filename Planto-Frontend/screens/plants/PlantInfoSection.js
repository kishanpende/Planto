import { View, Text, StyleSheet } from "react-native"
import { safeRenderText } from "../utils/text-formatter"

const PlantInfoSection = ({ title, content, fallbackText, language, colors, hasVoice = false }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors?.text || "#333" }]}>{title}</Text>
      </View>
      <Text style={[styles.content, { color: colors?.textSecondary || "#666" }]}>
        {safeRenderText(content, fallbackText)}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
  },
})

export default PlantInfoSection
