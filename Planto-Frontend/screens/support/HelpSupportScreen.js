"use client"

import { useState, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../../context/ThemeContext"
import { useLanguage } from "../../context/LanguageContext"
import { useToast } from "../../components/ui/toast"
import { LinearGradient } from "expo-linear-gradient"

const { width } = Dimensions.get("window")

const HelpSupportScreen = () => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { language, translations } = useLanguage()
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState("faq")
  const [expandedFaq, setExpandedFaq] = useState(null)
  const [contactName, setContactName] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [contactSubject, setContactSubject] = useState("")
  const [contactMessage, setContactMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Animation for tab indicator
  const tabIndicatorPosition = useRef(new Animated.Value(0)).current

  // Get translated text
  const getTranslatedText = (key, defaultText) => {
    return translations?.[language]?.[key] || defaultText
  }

  // FAQ data
  const faqData = [
    {
      id: "1",
      question: getTranslatedText("faq_1_question", "What is ARveda?"),
      answer: getTranslatedText(
        "faq_1_answer",
        "ARveda is an innovative mobile application that combines Augmented Reality (AR) technology with traditional Ayurvedic knowledge. It helps users identify medicinal plants, learn about their properties, and understand their applications in Ayurvedic medicine.",
      ),
    },
    {
      id: "2",
      question: getTranslatedText("faq_2_question", "How does plant identification work?"),
      answer: getTranslatedText(
        "faq_2_answer",
        "ARveda uses advanced image recognition technology powered by AI to identify plants. Simply take a photo of a plant using the app's camera feature, and our system will analyze it to provide information about the plant's identity, properties, and uses in Ayurveda.",
      ),
    },
    {
      id: "3",
      question: getTranslatedText("faq_3_question", "Is ARveda available in multiple languages?"),
      answer: getTranslatedText(
        "faq_3_answer",
        "Yes, ARveda supports multiple languages including English, Hindi, Marathi, Telugu, Bengali, and Sanskrit. You can change your language preference in the app settings.",
      ),
    },
    {
      id: "4",
      question: getTranslatedText("faq_4_question", "How accurate is the plant identification?"),
      answer: getTranslatedText(
        "faq_4_answer",
        "Our plant identification system has a high accuracy rate, but it's important to note that it should not be used as the sole basis for identifying plants for consumption or medicinal use. Always consult with a qualified Ayurvedic practitioner before using any plant for medicinal purposes.",
      ),
    },
    {
      id: "5",
      question: getTranslatedText("faq_5_question", "How do I earn points and badges in the app?"),
      answer: getTranslatedText(
        "faq_5_answer",
        "You can earn points and badges by identifying new plants, completing quizzes, participating in challenges, and engaging with the community. These points contribute to your overall ranking and unlock special features and rewards.",
      ),
    },
  ]

  // Support topics
  const supportTopics = [
    {
      id: "1",
      title: getTranslatedText("account_issues", "Account Issues"),
      icon: "user",
      color: "#4CAF50",
    },
    {
      id: "2",
      title: getTranslatedText("plant_identification", "Plant Identification"),
      icon: "search",
      color: "#2196F3",
    },
    {
      id: "3",
      title: getTranslatedText("app_functionality", "App Functionality"),
      icon: "smartphone",
      color: "#9C27B0",
    },
    {
      id: "4",
      title: getTranslatedText("payment_issues", "Payment Issues"),
      icon: "credit-card",
      color: "#F44336",
    },
    {
      id: "5",
      title: getTranslatedText("technical_support", "Technical Support"),
      icon: "tool",
      color: "#FF9800",
    },
    {
      id: "6",
      title: getTranslatedText("other", "Other"),
      icon: "more-horizontal",
      color: "#607D8B",
    },
  ]

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    Animated.spring(tabIndicatorPosition, {
      toValue: tab === "faq" ? 0 : width / 2,
      friction: 8,
      tension: 70,
      useNativeDriver: false,
    }).start()
  }

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id)
  }

  const handleSupportTopicPress = (topic) => {
    setContactSubject(topic.title)
    setActiveTab("contact")
    Animated.spring(tabIndicatorPosition, {
      toValue: width / 2,
      friction: 8,
      tension: 70,
      useNativeDriver: false,
    }).start()
  }

  const handleSubmitContact = async () => {
    // Validate form
    if (!contactName.trim() || !contactEmail.trim() || !contactSubject.trim() || !contactMessage.trim()) {
      toast({
        title: getTranslatedText("error", "Error"),
        description: getTranslatedText("fill_all_fields", "Please fill all fields"),
        variant: "destructive",
      })
      return
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(contactEmail)) {
      toast({
        title: getTranslatedText("error", "Error"),
        description: getTranslatedText("invalid_email", "Please enter a valid email address"),
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      // In a real app, this would be an API call to submit the contact form
      // For now, we'll simulate it with a timeout
      setTimeout(() => {
        setIsSubmitting(false)
        setContactName("")
        setContactEmail("")
        setContactSubject("")
        setContactMessage("")

        toast({
          title: getTranslatedText("success", "Success"),
          description: getTranslatedText("message_sent", "Your message has been sent. We'll get back to you soon!"),
          variant: "success",
        })
      }, 1500)
    } catch (error) {
      console.error("Error submitting contact form:", error)
      setIsSubmitting(false)
      toast({
        title: getTranslatedText("error", "Error"),
        description: getTranslatedText("message_error", "Failed to send message. Please try again."),
        variant: "destructive",
      })
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {getTranslatedText("help_support", "Help & Support")}
        </Text>
        <View style={styles.headerRight} />
      </View>

      {/* Tabs */}
      <View style={[styles.tabsContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.tabButtons}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "faq" && styles.activeTabButton]}
            onPress={() => handleTabChange("faq")}
          >
            <Text
              style={[
                styles.tabButtonText,
                { color: colors.textSecondary },
                activeTab === "faq" && { color: colors.primary, fontWeight: "600" },
              ]}
            >
              {getTranslatedText("faqs", "FAQs")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === "contact" && styles.activeTabButton]}
            onPress={() => handleTabChange("contact")}
          >
            <Text
              style={[
                styles.tabButtonText,
                { color: colors.textSecondary },
                activeTab === "contact" && { color: colors.primary, fontWeight: "600" },
              ]}
            >
              {getTranslatedText("contact_us", "Contact Us")}
            </Text>
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.tabIndicator,
              { backgroundColor: colors.primary, left: tabIndicatorPosition, width: width / 2 - 40 },
            ]}
          />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "faq" ? (
          <>
            {/* FAQ Section */}
            <View style={styles.faqContainer}>
              {faqData.map((faq) => (
                <TouchableOpacity
                  key={faq.id}
                  style={[
                    styles.faqItem,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    expandedFaq === faq.id && { borderColor: colors.primary },
                  ]}
                  onPress={() => toggleFaq(faq.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.faqHeader}>
                    <Text style={[styles.faqQuestion, { color: colors.text }]}>{faq.question}</Text>
                    <Feather
                      name={expandedFaq === faq.id ? "chevron-up" : "chevron-down"}
                      size={20}
                      color={colors.textSecondary}
                    />
                  </View>
                  {expandedFaq === faq.id && (
                    <Text style={[styles.faqAnswer, { color: colors.textSecondary }]}>{faq.answer}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Support Topics */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {getTranslatedText("common_topics", "Common Support Topics")}
            </Text>

            <View style={styles.topicsGrid}>
              {supportTopics.map((topic) => (
                <TouchableOpacity
                  key={topic.id}
                  style={[styles.topicItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => handleSupportTopicPress(topic)}
                >
                  <View style={[styles.topicIconContainer, { backgroundColor: topic.color + "15" }]}>
                    <Feather name={topic.icon} size={24} color={topic.color} />
                  </View>
                  <Text style={[styles.topicTitle, { color: colors.text }]}>{topic.title}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Still Need Help */}
            <View style={[styles.needHelpContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.needHelpTitle, { color: colors.text }]}>
                {getTranslatedText("still_need_help", "Still Need Help?")}
              </Text>
              <Text style={[styles.needHelpText, { color: colors.textSecondary }]}>
                {getTranslatedText(
                  "contact_us_message",
                  "If you couldn't find what you're looking for, please contact our support team.",
                )}
              </Text>
              <TouchableOpacity
                style={[styles.contactButton, { backgroundColor: colors.primary }]}
                onPress={() => handleTabChange("contact")}
              >
                <Text style={styles.contactButtonText}>{getTranslatedText("contact_support", "Contact Support")}</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {/* Contact Form */}
            <View style={[styles.contactFormContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.contactFormTitle, { color: colors.text }]}>
                {getTranslatedText("get_in_touch", "Get in Touch")}
              </Text>
              <Text style={[styles.contactFormSubtitle, { color: colors.textSecondary }]}>
                {getTranslatedText(
                  "contact_form_message",
                  "Fill out the form below and our support team will get back to you as soon as possible.",
                )}
              </Text>

              <View style={styles.formGroup}>
                <Text style={[styles.formLabel, { color: colors.text }]}>
                  {getTranslatedText("your_name", "Your Name")}
                </Text>
                <TextInput
                  style={[
                    styles.formInput,
                    { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                  ]}
                  placeholder={getTranslatedText("enter_name", "Enter your name")}
                  placeholderTextColor={colors.textSecondary}
                  value={contactName}
                  onChangeText={setContactName}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.formLabel, { color: colors.text }]}>
                  {getTranslatedText("email_address", "Email Address")}
                </Text>
                <TextInput
                  style={[
                    styles.formInput,
                    { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                  ]}
                  placeholder={getTranslatedText("enter_email", "Enter your email")}
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={contactEmail}
                  onChangeText={setContactEmail}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.formLabel, { color: colors.text }]}>
                  {getTranslatedText("subject", "Subject")}
                </Text>
                <TextInput
                  style={[
                    styles.formInput,
                    { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                  ]}
                  placeholder={getTranslatedText("enter_subject", "Enter subject")}
                  placeholderTextColor={colors.textSecondary}
                  value={contactSubject}
                  onChangeText={setContactSubject}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.formLabel, { color: colors.text }]}>
                  {getTranslatedText("message", "Message")}
                </Text>
                <TextInput
                  style={[
                    styles.formTextarea,
                    { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                  ]}
                  placeholder={getTranslatedText("enter_message", "Enter your message")}
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  value={contactMessage}
                  onChangeText={setContactMessage}
                />
              </View>

              <TouchableOpacity
                style={styles.submitButtonContainer}
                onPress={handleSubmitContact}
                disabled={isSubmitting}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primary + "CC"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.submitButton, isSubmitting && { opacity: 0.7 }]}
                >
                  {isSubmitting ? (
                    <Text style={styles.submitButtonText}>{getTranslatedText("sending", "Sending...")}</Text>
                  ) : (
                    <Text style={styles.submitButtonText}>{getTranslatedText("send_message", "Send Message")}</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Contact Info */}
            <View style={[styles.contactInfoContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.contactInfoTitle, { color: colors.text }]}>
                {getTranslatedText("contact_info", "Contact Information")}
              </Text>

              <View style={styles.contactInfoItem}>
                <View style={[styles.contactInfoIcon, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="mail" size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.contactInfoLabel, { color: colors.textSecondary }]}>
                    {getTranslatedText("email", "Email")}
                  </Text>
                  <Text style={[styles.contactInfoValue, { color: colors.text }]}>support@arveda.com</Text>
                </View>
              </View>

              <View style={styles.contactInfoItem}>
                <View style={[styles.contactInfoIcon, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="phone" size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.contactInfoLabel, { color: colors.textSecondary }]}>
                    {getTranslatedText("phone", "Phone")}
                  </Text>
                  <Text style={[styles.contactInfoValue, { color: colors.text }]}>+91 9876543210</Text>
                </View>
              </View>

              <View style={styles.contactInfoItem}>
                <View style={[styles.contactInfoIcon, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="clock" size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.contactInfoLabel, { color: colors.textSecondary }]}>
                    {getTranslatedText("hours", "Hours")}
                  </Text>
                  <Text style={[styles.contactInfoValue, { color: colors.text }]}>
                    {getTranslatedText("business_hours", "Monday - Friday, 9:00 AM - 6:00 PM IST")}
                  </Text>
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 60 : 56,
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
  tabsContainer: {
    borderBottomWidth: 1,
  },
  tabButtons: {
    flexDirection: "row",
    position: "relative",
    paddingHorizontal: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
  },
  activeTabButton: {},
  tabButtonText: {
    fontSize: 16,
  },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  // FAQ Styles
  faqContainer: {
    marginBottom: 24,
  },
  faqItem: {
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: "500",
    flex: 1,
    marginRight: 16,
  },
  faqAnswer: {
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  // Topics Styles
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  topicsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  topicItem: {
    width: "48%",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  topicIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  topicTitle: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  // Need Help Styles
  needHelpContainer: {
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    marginBottom: 24,
  },
  needHelpTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  needHelpText: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },
  contactButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  contactButtonText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 16,
  },
  // Contact Form Styles
  contactFormContainer: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    marginBottom: 24,
  },
  contactFormTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  contactFormSubtitle: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  formTextarea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    minHeight: 120,
  },
  submitButtonContainer: {
    marginTop: 8,
  },
  submitButton: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  // Contact Info Styles
  contactInfoContainer: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
  },
  contactInfoTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  contactInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  contactInfoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  contactInfoLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  contactInfoValue: {
    fontSize: 14,
    fontWeight: "500",
  },
})

export default HelpSupportScreen
