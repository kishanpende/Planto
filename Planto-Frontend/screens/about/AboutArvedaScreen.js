"use client"

import { useState, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
  Animated,
  Dimensions,
  Linking,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../../context/ThemeContext"
import { useLanguage } from "../../context/LanguageContext"

const { width } = Dimensions.get("window")

const AboutArvedaScreen = () => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { language, translations } = useLanguage()

  const [activeTab, setActiveTab] = useState("about")
  const scrollY = useRef(new Animated.Value(0)).current
  const tabIndicatorPosition = useRef(new Animated.Value(0)).current

  // Get translated text
  const getTranslatedText = (key, defaultText) => {
    return translations?.[language]?.[key] || defaultText
  }

  // Team members data
  const teamMembers = [
    {
      id: "1",
      name: "Tanushree Jatav",
      role: getTranslatedText("founder_ceo", "Founder & CEO"),
      image: "https://media.licdn.com/dms/image/v2/D5603AQGIvTIxZikPaw/profile-displayphoto-shrink_800_800/B56ZXNR6GfHoAg-/0/1742905779315?e=1750896000&v=beta&t=vqFeNixzyzd8tYuU0Nd2pYc84MoQgBACU7l7aX7RGHY",
      bio: getTranslatedText(
        "Tanushree Jatav",
        "Tanushree Jatav is the visionary founder of Planto. With a deep passion for tech-driven social impact, he leads innovation by merging ancient Ayurvedic wisdom with cutting-edge AR/AI technology."
      ),
    },
    
  ];
  

  // App features
  const appFeatures = [
    {
      id: "1",
      title: getTranslatedText("plant_identification", "Plant Identification"),
      description: getTranslatedText(
        "plant_identification_desc",
        "Identify medicinal plants instantly using our advanced AI-powered image recognition technology.",
      ),
      icon: "search",
      color: "#4CAF50",
    },
    {
      id: "2",
      title: getTranslatedText("ar_visualization", "AR Visualization"),
      description: getTranslatedText(
        "ar_visualization_desc",
        "Experience plants in 3D with our augmented reality feature that brings Ayurvedic knowledge to life.",
      ),
      icon: "eye",
      color: "#2196F3",
    },
    {
      id: "3",
      title: getTranslatedText("multilingual_support", "Multilingual Support"),
      description: getTranslatedText(
        "multilingual_support_desc",
        "Access information in multiple Indian languages including Hindi, Marathi, Telugu, Bengali, and Sanskrit.",
      ),
      icon: "globe",
      color: "#9C27B0",
    },
    {
      id: "4",
      title: getTranslatedText("gamified_learning", "Gamified Learning"),
      description: getTranslatedText(
        "gamified_learning_desc",
        "Learn about Ayurvedic plants while earning points, badges, and climbing the leaderboard.",
      ),
      icon: "award",
      color: "#FF9800",
    },
  ]

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    Animated.spring(tabIndicatorPosition, {
      toValue: tab === "about" ? 0 : tab === "team" ? width / 3 : (width / 3) * 2,
      friction: 8,
      tension: 70,
      useNativeDriver: false,
    }).start()
  }

  // Header animation
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: "clamp",
  })

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Animated Header */}
      <Animated.View
        style={[
          styles.animatedHeader,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            opacity: headerOpacity,
          },
        ]}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {getTranslatedText("about_planto", "About Planto")}
        </Text>
        <View style={styles.headerRight} />
      </Animated.View>

      {/* Main Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
      >
        {/* App Logo and Header */}
        <View style={styles.heroSection}>
          <Image
            source={{ uri: "https://via.placeholder.com/200x200?text=ARveda" }}
            style={styles.appLogo}
            resizeMode="contain"
          />
          <Text style={[styles.appName, { color: colors.text }]}>Planto</Text>
          <Text style={[styles.appTagline, { color: colors.textSecondary }]}>
            {getTranslatedText("app_tagline", "Ayurveda Meets Augmented Reality")}
          </Text>
          <Text style={[styles.appVersion, { color: colors.textSecondary }]}>Version 1.0.0</Text>
        </View>

        {/* Tabs */}
        <View style={[styles.tabsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.tabButtons}>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === "about" && styles.activeTabButton]}
              onPress={() => handleTabChange("about")}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  { color: colors.textSecondary },
                  activeTab === "about" && { color: colors.primary, fontWeight: "600" },
                ]}
              >
                {getTranslatedText("about", "About")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabButton, activeTab === "team" && styles.activeTabButton]}
              onPress={() => handleTabChange("team")}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  { color: colors.textSecondary },
                  activeTab === "team" && { color: colors.primary, fontWeight: "600" },
                ]}
              >
                {getTranslatedText("team", "Team")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabButton, activeTab === "features" && styles.activeTabButton]}
              onPress={() => handleTabChange("features")}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  { color: colors.textSecondary },
                  activeTab === "features" && { color: colors.primary, fontWeight: "600" },
                ]}
              >
                {getTranslatedText("features", "Features")}
              </Text>
            </TouchableOpacity>

            <Animated.View
              style={[
                styles.tabIndicator,
                { backgroundColor: colors.primary, left: tabIndicatorPosition, width: width / 3 - 40 },
              ]}
            />
          </View>
        </View>

        {/* Tab Content */}
        {activeTab === "about" && (
          <View style={styles.aboutContainer}>
            <View style={[styles.aboutCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.aboutTitle, { color: colors.text }]}>
                {getTranslatedText("our_mission", "Our Mission")}
              </Text>
              <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
                {getTranslatedText(
                  "mission_text",
                  "Planto mission is to bridge the gap between ancient Ayurvedic wisdom and modern technology. We aim to make the identification and understanding of medicinal plants accessible to everyone, preserving traditional knowledge while leveraging cutting-edge augmented reality and artificial intelligence.",
                )}
              </Text>
            </View>

            <View style={[styles.aboutCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.aboutTitle, { color: colors.text }]}>
                {getTranslatedText("our_story", "Our Story")}
              </Text>
              <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
                {getTranslatedText(
                  "story_text",
                  "Planto was founded in 2025 by a team of Ayurvedic practitioners, botanists, and technology experts who recognized the need for a modern approach to preserving and sharing Ayurvedic plant knowledge. What began as a simple plant identification app has evolved into a comprehensive platform that combines education, community, and commerce around Ayurvedic plants.\n\nOur journey has been guided by a deep respect for traditional knowledge and a commitment to scientific accuracy. Every plant in our database has been verified by experts, and our content is continuously updated based on the latest research.",
                )}
              </Text>
            </View>

            <View style={[styles.aboutCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.aboutTitle, { color: colors.text }]}>
                {getTranslatedText("our_values", "Our Values")}
              </Text>
              <View style={styles.valuesList}>
                <View style={styles.valueItem}>
                  <View style={[styles.valueBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.valueText, { color: colors.textSecondary }]}>
                    {getTranslatedText("authenticity", "Authenticity in preserving traditional knowledge")}
                  </Text>
                </View>
                <View style={styles.valueItem}>
                  <View style={[styles.valueBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.valueText, { color: colors.textSecondary }]}>
                    {getTranslatedText("innovation", "Innovation in technology application")}
                  </Text>
                </View>
                <View style={styles.valueItem}>
                  <View style={[styles.valueBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.valueText, { color: colors.textSecondary }]}>
                    {getTranslatedText("accessibility", "Accessibility for users of all backgrounds")}
                  </Text>
                </View>
                <View style={styles.valueItem}>
                  <View style={[styles.valueBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.valueText, { color: colors.textSecondary }]}>
                    {getTranslatedText("sustainability", "Sustainability and respect for nature")}
                  </Text>
                </View>
                <View style={styles.valueItem}>
                  <View style={[styles.valueBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.valueText, { color: colors.textSecondary }]}>
                    {getTranslatedText("community", "Community engagement and knowledge sharing")}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {activeTab === "team" && (
          <View style={styles.teamContainer}>
            {teamMembers.map((member) => (
              <View
                key={member.id}
                style={[styles.teamMemberCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Image source={{ uri: member.image }} style={styles.teamMemberImage} />
                <View style={styles.teamMemberInfo}>
                  <Text style={[styles.teamMemberName, { color: colors.text }]}>{member.name}</Text>
                  <Text style={[styles.teamMemberRole, { color: colors.primary }]}>{member.role}</Text>
                  <Text style={[styles.teamMemberBio, { color: colors.textSecondary }]}>{member.bio}</Text>
                </View>
              </View>
            ))}

            <View style={[styles.joinTeamCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.joinTeamTitle, { color: colors.text }]}>
                {getTranslatedText("join_our_team", "Join Our Team")}
              </Text>
              <Text style={[styles.joinTeamText, { color: colors.textSecondary }]}>
                {getTranslatedText(
                  "join_team_text",
                  "We're always looking for talented individuals who are passionate about Ayurveda and technology. Check out our careers page for current openings.",
                )}
              </Text>
              <TouchableOpacity
                style={[styles.joinTeamButton, { backgroundColor: colors.primary }]}
                onPress={() => {
                  // In a real app, this would navigate to a careers page or open a web view
                  Linking.openURL("https://www.planto.com/careers")
                }}
              >
                <Text style={styles.joinTeamButtonText}>{getTranslatedText("view_openings", "View Openings")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === "features" && (
          <View style={styles.featuresContainer}>
            {appFeatures.map((feature) => (
              <View
                key={feature.id}
                style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.featureIconContainer, { backgroundColor: feature.color + "15" }]}>
                  <Feather name={feature.icon} size={24} color={feature.color} />
                </View>
                <Text style={[styles.featureTitle, { color: colors.text }]}>{feature.title}</Text>
                <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>{feature.description}</Text>
              </View>
            ))}

            <View style={[styles.roadmapCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.roadmapTitle, { color: colors.text }]}>
                {getTranslatedText("roadmap", "Future Roadmap")}
              </Text>
              <View style={styles.roadmapList}>
                <View style={styles.roadmapItem}>
                  <View style={[styles.roadmapBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.roadmapText, { color: colors.textSecondary }]}>
                    {getTranslatedText("roadmap_1", "Community marketplace for Ayurvedic practitioners and suppliers")}
                  </Text>
                </View>
                <View style={styles.roadmapItem}>
                  <View style={[styles.roadmapBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.roadmapText, { color: colors.textSecondary }]}>
                    {getTranslatedText("roadmap_2", "Virtual reality garden for immersive learning experiences")}
                  </Text>
                </View>
                <View style={styles.roadmapItem}>
                  <View style={[styles.roadmapBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.roadmapText, { color: colors.textSecondary }]}>
                    {getTranslatedText(
                      "roadmap_3",
                      "Personalized health recommendations based on Ayurvedic principles",
                    )}
                  </Text>
                </View>
                <View style={styles.roadmapItem}>
                  <View style={[styles.roadmapBullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.roadmapText, { color: colors.textSecondary }]}>
                    {getTranslatedText("roadmap_4", "Integration with wearable devices for health tracking")}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Social Media Links */}
        <View style={styles.socialLinksContainer}>
          <Text style={[styles.socialLinksTitle, { color: colors.text }]}>
            {getTranslatedText("connect_with_us", "Connect With Us")}
          </Text>
          <View style={styles.socialButtons}>
            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: "#3b5998" }]}
              onPress={() => Linking.openURL("https://facebook.com")}
            >
              <Feather name="facebook" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: "#1da1f2" }]}
              onPress={() => Linking.openURL("https://twitter.com")}
            >
              <Feather name="twitter" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: "#c32aa3" }]}
              onPress={() => Linking.openURL("https://instagram.com")}
            >
              <Feather name="instagram" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: "#0a66c2" }]}
              onPress={() => Linking.openURL("https://linkedin.com")}
            >
              <Feather name="linkedin" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: "#ff0000" }]}
              onPress={() => Linking.openURL("https://youtube.com")}
            >
              <Feather name="youtube" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.footerLink}
            onPress={() => {
              // In a real app, this would navigate to a terms page or open a web view
              Linking.openURL("https://www.planto.com/terms")
            }}
          >
            <Text style={[styles.footerLinkText, { color: colors.primary }]}>
              {getTranslatedText("terms_of_service", "Terms of Service")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.footerLink}
            onPress={() => {
              // In a real app, this would navigate to a privacy policy page or open a web view
              Linking.openURL("https://www.planto.com/privacy")
            }}
          >
            <Text style={[styles.footerLinkText, { color: colors.primary }]}>
              {getTranslatedText("privacy_policy", "Privacy Policy")}
            </Text>
          </TouchableOpacity>
          <Text style={[styles.copyright, { color: colors.textSecondary }]}>
            © 2025 Planto. {getTranslatedText("all_rights_reserved", "All rights reserved.")}
          </Text>
        </View>
      </ScrollView>

      {/* Static Header */}
      {/* <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {getTranslatedText("about_arveda", "About ARveda")}
        </Text>
        <View style={styles.headerRight} />
      </View> */}
    </View>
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
    paddingTop: Platform.OS === "ios" ? 50 : 6,
    paddingBottom: 1,
    borderBottomWidth: 1,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  animatedHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 56,
    paddingTop: Platform.OS === "ios" ? 60 : 56,
    paddingBottom: 19,
    borderBottomWidth: 1,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9,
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
    paddingTop: Platform.OS === "ios" ? 0 : 0,
    paddingBottom: 30,
  },
  // Hero Section
  heroSection: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  appLogo: {
    width: 100,
    height: 100,
    borderRadius: 20,
    marginBottom: 16,
  },
  appName: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  appTagline: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: "center",
  },
  appVersion: {
    fontSize: 12,
  },
  // Tabs
  tabsContainer: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: 20,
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
  // About Tab
  aboutContainer: {
    paddingHorizontal: 16,
  },
  aboutCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
  },
  valuesList: {
    marginTop: 8,
  },
  valueItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  valueBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 12,
  },
  valueText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  // Team Tab
  teamContainer: {
    paddingHorizontal: 16,
  },
  teamMemberCard: {
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  teamMemberImage: {
    width: "100%",
    height: 200,
  },
  teamMemberInfo: {
    padding: 20,
  },
  teamMemberName: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  teamMemberRole: {
    fontSize: 14,
    marginBottom: 12,
  },
  teamMemberBio: {
    fontSize: 14,
    lineHeight: 20,
  },
  joinTeamCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    alignItems: "center",
  },
  joinTeamTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  joinTeamText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 16,
  },
  joinTeamButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  joinTeamButtonText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 16,
  },
  // Features Tab
  featuresContainer: {
    paddingHorizontal: 16,
  },
  featureCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  featureIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  roadmapCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  roadmapTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  roadmapList: {
    marginTop: 8,
  },
  roadmapItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  roadmapBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 12,
  },
  roadmapText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  // Social Links
  socialLinksContainer: {
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 30,
  },
  socialLinksTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  socialButtons: {
    flexDirection: "row",
    justifyContent: "center",
  },
  socialButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 8,
  },
  // Footer
  footer: {
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  footerLink: {
    marginBottom: 8,
  },
  footerLinkText: {
    fontSize: 14,
  },
  copyright: {
    fontSize: 12,
    marginTop: 8,
  },
})

export default AboutArvedaScreen
