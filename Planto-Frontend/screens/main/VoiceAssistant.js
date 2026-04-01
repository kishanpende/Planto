import { TouchableOpacity, View, Text, StyleSheet } from "react-native"
import { Feather } from "@expo/vector-icons"

const VoiceAssistant = ({ navigation, colors }) => {
  return (
    <TouchableOpacity
      style={[styles.assistantButton, { backgroundColor: colors.card }]}
      onPress={() => navigation.navigate("Assistant")}
    >
      <View style={[styles.assistantIcon, { backgroundColor: colors.primary }]}>
        <Feather name="mic" size={24} color="#fff" />
      </View>
      <View style={styles.assistantTextContainer}>
        <Text style={[styles.assistantTitle, { color: colors.text }]}>Voice Assistant</Text>
        <Text style={[styles.assistantDescription, { color: colors.textSecondary }]}>
          Ask questions about plants and Ayurveda
        </Text>
      </View>
      <Feather name="chevron-right" size={24} color={colors.text} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  assistantButton: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  assistantIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  assistantTextContainer: {
    flex: 1,
  },
  assistantTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  assistantDescription: {
    fontSize: 12,
  },
})

export default VoiceAssistant
