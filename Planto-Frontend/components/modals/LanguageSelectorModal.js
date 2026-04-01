import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList, SafeAreaView, Platform } from "react-native"
import { Feather } from "@expo/vector-icons"
import { BlurView } from "expo-blur"

const LanguageSelectorModal = ({ visible, onClose, onSelectLanguage, currentLanguage, colors }) => {
  const languages = [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "hi", name: "हिंदी", flag: "🇮🇳" },
    { code: "mr", name: "मराठी", flag: "🇮🇳" },
    { code: "te", name: "తెలుగు", flag: "🇮🇳" },
    { code: "bn", name: "বাংলা", flag: "🇧🇩" },
    { code: "sa", name: "संस्कृत", flag: "🇮🇳" },
  ]

  const handleSelectLanguage = (langCode) => {
    onSelectLanguage(langCode)
    onClose()
  }

  const renderLanguageItem = ({ item }) => {
    const isSelected = currentLanguage === item.code

    return (
      <TouchableOpacity
        style={[styles.languageItem, isSelected && { backgroundColor: colors?.primary + "15" || "#4CAF5015" }]}
        onPress={() => handleSelectLanguage(item.code)}
      >
        <Text style={styles.languageFlag}>{item.flag}</Text>
        <Text style={[styles.languageName, { color: colors?.text || "#000" }]}>{item.name}</Text>
        {isSelected && (
          <View style={[styles.checkmark, { backgroundColor: colors?.primary || "#4CAF50" }]}>
            <Feather name="check" size={14} color="#fff" />
          </View>
        )}
      </TouchableOpacity>
    )
  }

  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.modalContainer}>
        <BlurView intensity={Platform.OS === "ios" ? 50 : 100} tint="dark" style={styles.blurContainer}>
          <View style={[styles.modalContent, { backgroundColor: colors?.background || "#fff" }]}>
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors?.text || "#000" }]}>Select Language</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Feather name="x" size={24} color={colors?.text || "#000"} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={languages}
              renderItem={renderLanguageItem}
              keyExtractor={(item) => item.code}
              contentContainerStyle={styles.languageList}
            />
          </View>
        </BlurView>
      </SafeAreaView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  blurContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "90%",
    maxWidth: 400,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  closeButton: {
    padding: 4,
  },
  languageList: {
    paddingVertical: 8,
  },
  languageItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  languageFlag: {
    fontSize: 24,
    marginRight: 16,
  },
  languageName: {
    fontSize: 16,
    flex: 1,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
})

export default LanguageSelectorModal
