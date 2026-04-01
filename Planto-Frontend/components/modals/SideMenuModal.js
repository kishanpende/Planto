"use client"

import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView } from "react-native"
import { Feather } from "@expo/vector-icons"
import { useAuth } from "../../context/AuthContext"
import { useState } from "react"
import AyurvedicRemedyModal from "../remedy/AyurvedicRemedyModal"
import { useLanguage } from "../../context/LanguageContext"
import LanguageSelectorModal from "./LanguageSelectorModal"

const SideMenuModal = ({ visible, onClose, user, navigation, colors }) => {
  const { logout } = useAuth()
  const { language, changeLanguage, translations } = useLanguage()
  const [showRemedyModal, setShowRemedyModal] = useState(false)
  const [showLanguageModal, setShowLanguageModal] = useState(false)

  const getTranslatedText = (key, defaultText) => {
    return translations?.[language]?.[key] || defaultText
  }

  const menuItems = [
    { icon: "home", label: getTranslatedText("home", "Home"), screen: "Home" },
    { icon: "shopping-bag", label: getTranslatedText("marketplace", "Marketplace"), screen: "Marketplace" },
    { icon: "feather", label: getTranslatedText("plant_cards", "Plant Cards"), screen: "Cards" },
    { icon: "radio", label: getTranslatedText("quiz", "Quiz"), screen: "Quiz" },
    { icon: "award", label: getTranslatedText("leaderboard", "Leaderboard"), screen: "Leaderboard" },
    { icon: "message-circle", label: getTranslatedText("assistant", "Assistant"), screen: "Assistant" },
    { icon: "user", label: getTranslatedText("profile", "Profile"), screen: "Profile" },
    { icon: "settings", label: getTranslatedText("settings", "Settings"), screen: "Settings" },
  ]

  const handleNavigation = (screen) => {
    onClose()
    navigation.navigate(screen)
  }

  const handleLogout = async () => {
    try {
      await logout()
      onClose()
    } catch (error) {
      console.error("Error logging out:", error)
    }
  }

  const openRemedyModal = () => {
    setShowRemedyModal(true)
  }

  const closeRemedyModal = () => {
    setShowRemedyModal(false)
  }

  const handleLanguageChange = (selectedLanguage) => {
    changeLanguage(selectedLanguage)
    setShowLanguageModal(false)
  }

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
        <View style={styles.modalOverlay}>
          <View style={[styles.menuContainer, { backgroundColor: colors.card }]}>
            <View style={styles.menuHeader}>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Feather name="x" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.userSection}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.userAvatar} />
              ) : (
                <View style={[styles.userAvatarPlaceholder, { backgroundColor: colors.primary }]}>
                  <Text style={styles.userAvatarText}>{user?.name?.charAt(0) || "U"}</Text>
                </View>
              )}
              <Text style={[styles.userName, { color: colors.text }]}>{user?.name || "User"}</Text>
              <Text style={[styles.userRole, { color: colors.primary }]}>
                {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Explorer"}
              </Text>
            </View>

            <ScrollView style={styles.menuItems}>
              {/* Language Selector Button - New Addition */}
              <TouchableOpacity
                style={[styles.languageButton, { backgroundColor: colors.primary + "15" }]}
                onPress={() => setShowLanguageModal(true)}
              >
                <View style={styles.languageButtonContent}>
                  <Feather name="globe" size={20} color={colors.primary} style={styles.languageIcon} />
                  <View>
                    <Text style={[styles.languageButtonText, { color: colors.text }]}>
                      {getTranslatedText("app_language", "App Language")}
                    </Text>
                    <Text style={[styles.currentLanguage, { color: colors.textSecondary }]}>
                      {language === "en"
                        ? "English"
                        : language === "hi"
                          ? "हिंदी (Hindi)"
                          : language === "mr"
                            ? "मराठी (Marathi)"
                            : language === "te"
                              ? "తెలుగు (Telugu)"
                              : language === "bn"
                                ? "বাংলা (Bengali)"
                                : "संस्कृत (Sanskrit)"}
                    </Text>
                  </View>
                </View>
                <Feather name="chevron-right" size={20} color={colors.textSecondary} />
              </TouchableOpacity>

              {/* Ayurvedic Remedy Button */}
              <TouchableOpacity
                style={[styles.remedyButton, { backgroundColor: colors.primary }]}
                onPress={openRemedyModal}
              >
                <Feather name="heart" size={20} color="#fff" style={styles.remedyIcon} />
                <Text style={styles.remedyButtonText}>{getTranslatedText("ayurvedic_remedy", "Ayurvedic Remedy")}</Text>
              </TouchableOpacity>

              {menuItems.map((item) => (
                <TouchableOpacity
                  key={item.screen}
                  style={[styles.menuItem, { borderBottomColor: colors.border }]}
                  onPress={() => handleNavigation(item.screen)}
                >
                  <View style={[styles.menuIconContainer, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name={item.icon} size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.menuItemText, { color: colors.text }]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.footerSection}>
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Feather name="log-out" size={20} color={colors.primary} />
                <Text style={[styles.logoutText, { color: colors.primary }]}>
                  {getTranslatedText("logout", "Log Out")}
                </Text>
              </TouchableOpacity>

              <View style={styles.appInfo}>
                <Text style={[styles.appVersion, { color: colors.textSecondary }]}>PlantO v1.0.0</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Ayurvedic Remedy Modal */}
      <AyurvedicRemedyModal visible={showRemedyModal} onClose={closeRemedyModal} />

      {/* Language Selector Modal */}
      <LanguageSelectorModal
        visible={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onSelectLanguage={handleLanguageChange}
        currentLanguage={language}
        colors={colors}
      />
    </>
  )
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  menuContainer: {
    width: "80%",
    height: "100%",
    paddingVertical: 20,
  },
  menuHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  closeButton: {
    padding: 4,
  },
  userSection: {
    alignItems: "center",
    marginBottom: 30,
  },
  userAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  userAvatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  userAvatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  userRole: {
    fontSize: 14,
  },
  menuItems: {
    flex: 1,
  },
  languageButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  languageButtonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  languageIcon: {
    marginRight: 12,
  },
  languageButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  currentLanguage: {
    fontSize: 12,
    marginTop: 2,
  },
  remedyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 20,
    marginBottom: 20,
    paddingVertical: 12,
    borderRadius: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  remedyIcon: {
    marginRight: 8,
  },
  remedyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  menuItemText: {
    fontSize: 16,
  },
  footerSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  logoutText: {
    fontSize: 16,
    marginLeft: 12,
  },
  appInfo: {
    alignItems: "center",
    marginTop: 20,
  },
  appVersion: {
    fontSize: 12,
  },
})

export default SideMenuModal
