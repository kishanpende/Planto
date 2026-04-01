import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { Feather } from "@expo/vector-icons"
import { parseMarkdown } from "../../utils/markdown-formatter"
import TextToSpeech from "./TextToSpeech"

const ContentCard = ({ title, content, language, colors, isExpandable = false, onExpand }) => {
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors?.card || "#fff",
          borderColor: colors?.border || "#eaeaea",
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors?.text || "#333" }]}>{title}</Text>

        <View style={styles.actions}>
          <TextToSpeech text={content} language={language} colors={colors} />

          {isExpandable && (
            <TouchableOpacity style={styles.expandButton} onPress={onExpand}>
              <Feather name="maximize-2" size={16} color={colors?.textSecondary || "#666"} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.content}>
        {parseMarkdown(content, {
          text: {
            fontSize: 15,
            lineHeight: 22,
            color: colors?.text || "#333",
          },
          bold: {
            fontWeight: "bold",
            color: colors?.text || "#333",
          },
          h1: {
            fontSize: 20,
            fontWeight: "bold",
            color: colors?.text || "#333",
            marginVertical: 10,
          },
          h2: {
            fontSize: 18,
            fontWeight: "bold",
            color: colors?.text || "#333",
            marginVertical: 8,
          },
          h3: {
            fontSize: 16,
            fontWeight: "bold",
            color: colors?.text || "#333",
            marginVertical: 6,
          },
          paragraph: {
            marginBottom: 12,
          },
          bulletContainer: {
            flexDirection: "row",
            marginBottom: 8,
            paddingLeft: 8,
          },
          bullet: {
            fontSize: 16,
            marginRight: 8,
            color: colors?.primary || "#4CAF50",
          },
          bulletText: {
            flex: 1,
            fontSize: 15,
          },
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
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
    fontSize: 17,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  expandButton: {
    padding: 4,
    marginLeft: 8,
  },
  content: {
    marginTop: 4,
  },
})

export default ContentCard
