"use client"
import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { Feather } from "@expo/vector-icons"

const SectionCard = ({ title, children, colors, onSpeakPress, isSpeaking = false, languageBadge = null, style }) => {
  return (
    <View style={[styles.container, { backgroundColor: colors.card }, style]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

        <View style={styles.actions}>
          {languageBadge && (
            <View style={[styles.languageBadge, { backgroundColor: colors.primary + "20" }]}>
              <Text style={[styles.languageBadgeText, { color: colors.primary }]}>{languageBadge}</Text>
            </View>
          )}

          {onSpeakPress && (
            <TouchableOpacity
              onPress={onSpeakPress}
              style={[styles.speakButton, isSpeaking && { backgroundColor: colors.destructive + "20" }]}
            >
              <Feather
                name={isSpeaking ? "square" : "volume-2"}
                size={18}
                color={isSpeaking ? colors.destructive : colors.primary}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.content}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  speakButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {},
  languageBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  languageBadgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
})

export default SectionCard
