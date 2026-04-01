"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useAuth } from "../../context/AuthContext"
import { useTheme } from "../../context/ThemeContext"
import { useLanguage } from "../../context/LanguageContext"
import { useToast } from "../../components/ui/toast"
import LanguageSelectorModal from "../../components/modals/LanguageSelectorModal"

const AccountSettingsScreen = () => {
  const navigation = useNavigation()
  const { user, updateUser, logout } = useAuth()
  const { theme, toggleTheme, colors } = useTheme()
  const { language, changeLanguage, translations } = useLanguage()
  const { toast } = useToast()

  const [loading, setLoading] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [locationEnabled, setLocationEnabled] = useState(true)
  const [biometricEnabled, setBiometricEnabled] = useState(false)
  const [darkModeEnabled, setDarkModeEnabled] = useState(theme === "dark")
  const [showLanguageModal, setShowLanguageModal] = useState(false)
  const [userSettings, setUserSettings] = useState(null)

  // Get translated text
  const getTranslatedText = (key, defaultText) => {
    return translations?.[language]?.[key] || defaultText
  }

  useEffect(() => {
    fetchUserSettings()
  }, [])

  const fetchUserSettings = async () => {
    setLoading(true)
    try {
      // In a real app, this would be an API call to get user settings
      // For now, we'll simulate it with a timeout
      setTimeout(() => {
        setUserSettings({
          notifications: true,
          location: true,
          biometric: false,
          language: language,
          theme: theme,
        })
        setLoading(false)
      }, 1000)
    } catch (error) {
      console.error("Error fetching user settings:", error)
      toast({
        title: getTranslatedText("error", "Error"),
        description: getTranslatedText("settings_fetch_error", "Failed to load settings"),
        variant: "destructive",
      })
      setLoading(false)
    }
  }

  const handleToggleNotifications = (value) => {
    setNotificationsEnabled(value)
    // In a real app, you would save this to the user's settings
    toast({
      title: getTranslatedText("success", "Success"),
      description: value
        ? getTranslatedText("notifications_enabled", "Notifications enabled")
        : getTranslatedText("notifications_disabled", "Notifications disabled"),
      variant: "success",
    })
  }

  const handleToggleLocation = (value) => {
    setLocationEnabled(value)
    // In a real app, you would save this to the user's settings
    toast({
      title: getTranslatedText("success", "Success"),
      description: value
        ? getTranslatedText("location_enabled", "Location services enabled")
        : getTranslatedText("location_disabled", "Location services disabled"),
      variant: "success",
    })
  }

  const handleToggleBiometric = (value) => {
    setBiometricEnabled(value)
    // In a real app, you would save this to the user's settings
    toast({
      title: getTranslatedText("success", "Success"),
      description: value
        ? getTranslatedText("biometric_enabled", "Biometric authentication enabled")
        : getTranslatedText("biometric_disabled", "Biometric authentication disabled"),
      variant: "success",
    })
  }

  const handleToggleDarkMode = (value) => {
    setDarkModeEnabled(value)
    toggleTheme()
  }

  const handleLanguageChange = (selectedLanguage) => {
    changeLanguage(selectedLanguage)
    setShowLanguageModal(false)
    toast({
      title: getTranslatedText("success", "Success"),
      description: getTranslatedText("language_changed", "Language changed successfully"),
      variant: "success",
    })
  }

  const handleDeleteAccount = () => {
    Alert.alert(
      getTranslatedText("delete_account", "Delete Account"),
      getTranslatedText(
        "delete_account_confirm",
        "Are you sure you want to delete your account? This action cannot be undone.",
      ),
      [
        {
          text: getTranslatedText("cancel", "Cancel"),
          style: "cancel",
        },
        {
          text: getTranslatedText("delete", "Delete"),
          style: "destructive",
          onPress: async () => {
            try {
              // In a real app, this would be an API call to delete the user's account
              // For now, we'll just log them out
              await logout()
              toast({
                title: getTranslatedText("account_deleted", "Account Deleted"),
                description: getTranslatedText("account_deleted_message", "Your account has been successfully deleted"),
                variant: "success",
              })
            } catch (error) {
              console.error("Error deleting account:", error)
              toast({
                title: getTranslatedText("error", "Error"),
                description: getTranslatedText("delete_account_error", "Failed to delete account"),
                variant: "destructive",
              })
            }
          },
        },
      ],
    )
  }

  const getLanguageName = (code) => {
    const languages = {
      en: "English",
      hi: "हिंदी (Hindi)",
      mr: "मराठी (Marathi)",
      te: "తెలుగు (Telugu)",
      bn: "বাংলা (Bengali)",
      sa: "संस्कृत (Sanskrit)",
    }
    return languages[code] || code
  }

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>
          {getTranslatedText("loading_settings", "Loading settings...")}
        </Text>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {getTranslatedText("account_settings", "Account Settings")}
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        {/* Profile Section */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{getTranslatedText("profile", "Profile")}</Text>

          <TouchableOpacity
            style={[styles.settingItem, { borderBottomColor: colors.border }]}
            onPress={() => navigation.navigate("Profile")}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primary + "15" }]}>
                <Feather name="user" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("edit_profile", "Edit Profile")}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingItem, { borderBottomColor: colors.border }]}
            onPress={() => navigation.navigate("ChangePassword")}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primary + "15" }]}>
                <Feather name="lock" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("change_password", "Change Password")}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => navigation.navigate("Marketplace", { screen: "Notification" })}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primary + "15" }]}>
                <Feather name="bell" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("notifications", "Notifications")}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Preferences Section */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {getTranslatedText("preferences", "Preferences")}
          </Text>

          <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#9C27B015" }]}>
                <Feather name="bell" size={20} color="#9C27B0" />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("push_notifications", "Push Notifications")}
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: colors.border, true: colors.primary + "80" }}
              thumbColor={notificationsEnabled ? colors.primary : colors.textSecondary}
              ios_backgroundColor={colors.border}
            />
          </View>

          <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#2196F315" }]}>
                <Feather name="map-pin" size={20} color="#2196F3" />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("location_services", "Location Services")}
              </Text>
            </View>
            <Switch
              value={locationEnabled}
              onValueChange={handleToggleLocation}
              trackColor={{ false: colors.border, true: colors.primary + "80" }}
              thumbColor={locationEnabled ? colors.primary : colors.textSecondary}
              ios_backgroundColor={colors.border}
            />
          </View>

          <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#F4433615" }]}>
                <Feather name="fingerprint" size={20} color="#F44336" />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("biometric_auth", "Biometric Authentication")}
              </Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={handleToggleBiometric}
              trackColor={{ false: colors.border, true: colors.primary + "80" }}
              thumbColor={biometricEnabled ? colors.primary : colors.textSecondary}
              ios_backgroundColor={colors.border}
            />
          </View>

          <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#79554815" }]}>
                <Feather name="moon" size={20} color="#795548" />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("dark_mode", "Dark Mode")}
              </Text>
            </View>
            <Switch
              value={darkModeEnabled}
              onValueChange={handleToggleDarkMode}
              trackColor={{ false: colors.border, true: colors.primary + "80" }}
              thumbColor={darkModeEnabled ? colors.primary : colors.textSecondary}
              ios_backgroundColor={colors.border}
            />
          </View>

          <TouchableOpacity style={styles.settingItem} onPress={() => setShowLanguageModal(true)}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#00968715" }]}>
                <Feather name="globe" size={20} color="#009688" />
              </View>
              <View>
                <Text style={[styles.settingText, { color: colors.text }]}>
                  {getTranslatedText("language", "Language")}
                </Text>
                <Text style={[styles.settingSubtext, { color: colors.textSecondary }]}>
                  {getLanguageName(language)}
                </Text>
              </View>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Support Section */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{getTranslatedText("support", "Support")}</Text>

          <TouchableOpacity
            style={[styles.settingItem, { borderBottomColor: colors.border }]}
            onPress={() => navigation.navigate("HelpSupport")}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#4CAF5015" }]}>
                <Feather name="help-circle" size={20} color="#4CAF50" />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("help_support", "Help & Support")}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingItem, { borderBottomColor: colors.border }]}
            onPress={() => navigation.navigate("AboutArveda")}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#3F51B515" }]}>
                <Feather name="info" size={20} color="#3F51B5" />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("about_arveda", "About ARveda")}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => {
              // Open privacy policy
              // In a real app, this would navigate to a privacy policy screen or open a web view
              toast({
                title: getTranslatedText("privacy_policy", "Privacy Policy"),
                description: getTranslatedText("opening_privacy_policy", "Opening privacy policy..."),
                variant: "default",
              })
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#FF980015" }]}>
                <Feather name="shield" size={20} color="#FF9800" />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>
                {getTranslatedText("privacy_policy", "Privacy Policy")}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Account Section */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{getTranslatedText("account", "Account")}</Text>

          <TouchableOpacity
            style={[styles.settingItem, { borderBottomColor: colors.border }]}
            onPress={async () => {
              try {
                await logout()
                toast({
                  title: getTranslatedText("logged_out", "Logged Out"),
                  description: getTranslatedText("logged_out_message", "You have been logged out successfully"),
                  variant: "success",
                })
              } catch (error) {
                console.error("Error logging out:", error)
                toast({
                  title: getTranslatedText("error", "Error"),
                  description: getTranslatedText("logout_error", "Failed to log out"),
                  variant: "destructive",
                })
              }
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#FF570015" }]}>
                <Feather name="log-out" size={20} color="#FF5722" />
              </View>
              <Text style={[styles.settingText, { color: colors.text }]}>{getTranslatedText("logout", "Log Out")}</Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={handleDeleteAccount}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconContainer, { backgroundColor: "#F4433615" }]}>
                <Feather name="trash-2" size={20} color="#F44336" />
              </View>
              <Text style={[styles.settingText, { color: "#F44336" }]}>
                {getTranslatedText("delete_account", "Delete Account")}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={[styles.versionText, { color: colors.textSecondary }]}>PlantO v1.0.0</Text>
        </View>
      </ScrollView>

      {/* Language Selector Modal */}
      <LanguageSelectorModal
        visible={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onSelectLanguage={handleLanguageChange}
        currentLanguage={language}
        colors={colors}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 70 : 66,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  headerRight: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  settingText: {
    fontSize: 16,
  },
  settingSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  versionContainer: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 24,
  },
  versionText: {
    fontSize: 12,
  },
})

export default AccountSettingsScreen
