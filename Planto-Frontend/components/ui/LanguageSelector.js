import React from "react"
import { TouchableOpacity, Text, StyleSheet, View } from "react-native"
import { Feather } from "@expo/vector-icons"
import { getTranslation } from "../../services/translationServices"

const LanguageSelector = ({ selectedLanguage, onSelectLanguage, colors, onClose }) => {
  const languages = [
    { code: "en", name: "English", nativeName: "English" },
    { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
    { code: "mr", name: "Marathi", nativeName: "मराठी" },
    { code: "te", name: "Telugu", nativeName: "తెలుగు" },
    { code: "bn", name: "Bengali", nativeName: "বাংলা" },
  ]

  return (
    <React.Fragment>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors?.text || "#333" }]}>
          {getTranslation("Select Language", "en", selectedLanguage)}
        </Text>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Feather name="x" size={20} color={colors?.textSecondary || "#666"} />
        </TouchableOpacity>
      </View>

      <View style={styles.languageList}>
        {languages.map((language) => (
          <TouchableOpacity
            key={language.code}
            style={[
              styles.languageItem,
              selectedLanguage === language.code && {
                backgroundColor: (colors?.primary || "#4CAF50") + "20",
              },
            ]}
            onPress={() => onSelectLanguage(language.code)}
          >
            <View style={styles.languageInfo}>
              <Text style={[styles.languageName, { color: colors?.text || "#333" }]}>{language.name}</Text>
              <Text style={[styles.nativeName, { color: colors?.textSecondary || "#666" }]}>{language.nativeName}</Text>
            </View>

            {selectedLanguage === language.code && (
              <Feather name="check" size={20} color={colors?.primary || "#4CAF50"} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </React.Fragment>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
  },
  closeButton: {
    padding: 4,
  },
  languageList: {
    marginBottom: 8,
  },
  languageItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 2,
  },
  nativeName: {
    fontSize: 14,
  },
})

export default LanguageSelector
