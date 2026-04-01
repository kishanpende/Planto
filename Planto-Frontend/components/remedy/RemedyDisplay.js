"use client"

import { StyleSheet, View, Text, TouchableOpacity } from "react-native"
import { useLanguage } from "../../context/LanguageContext"
import { useTheme } from "../../context/ThemeContext"
import { Feather } from "@expo/vector-icons"
import LottieView from "lottie-react-native"

const RemedyDisplay = ({ remedy, onReset }) => {
  const { language, translations } = useLanguage()
  const { colors } = useTheme()

  // Handle case where remedy might not have the expected structure
  const remedyText = remedy?.remedy || "No specific remedy provided"
  const herbs = Array.isArray(remedy?.herbs) ? remedy.herbs : []
  const precautions = Array.isArray(remedy?.precautions)
    ? remedy.precautions
    : []

  const getTranslatedText = (key, defaultText) => {
    return translations?.[language]?.[key] || defaultText
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerAnimation}>
        <LottieView
          source={{uri :"https://lottie.host/44060150-0acd-4254-accc-b40094f745b6/0LwgZj2yeT.lottie"}}
          autoPlay
          loop={false}
          style={styles.animation}
        />
      </View>

      <Text style={[styles.title, { color: colors.primary }]}>
        {getTranslatedText("your_remedy", "Your Ayurvedic Remedy")}
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.cardAlt, borderColor: colors.border }
        ]}
      >
        <View style={styles.cardHeader}>
          <Feather name="book-open" size={18} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            {getTranslatedText("recommended_remedy", "Recommended Remedy")}
          </Text>
        </View>
        <Text style={[styles.remedyText, { color: colors.text }]}>
          {remedyText}
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.cardAlt, borderColor: colors.border }
        ]}
      >
        <View style={styles.cardHeader}>
          <Feather name="feather" size={18} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            {getTranslatedText("recommended_herbs", "Recommended Herbs")}
          </Text>
        </View>
        {herbs.length > 0 ? (
          <View style={styles.listContainer}>
            {herbs.map((herb, index) => (
              <View key={index} style={styles.listItem}>
                <View
                  style={[
                    styles.bulletPoint,
                    { backgroundColor: colors.primary }
                  ]}
                />
                <Text style={[styles.listText, { color: colors.text }]}>
                  {herb}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            {getTranslatedText("no_herbs", "No specific herbs recommended")}
          </Text>
        )}
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.cardAlt, borderColor: colors.border }
        ]}
      >
        <View style={styles.cardHeader}>
          <Feather name="alert-circle" size={18} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            {getTranslatedText("precautions", "Precautions")}
          </Text>
        </View>
        {precautions.length > 0 ? (
          <View style={styles.listContainer}>
            {precautions.map((precaution, index) => (
              <View key={index} style={styles.listItem}>
                <View
                  style={[
                    styles.bulletPoint,
                    { backgroundColor: colors.primary }
                  ]}
                />
                <Text style={[styles.listText, { color: colors.text }]}>
                  {precaution}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            {getTranslatedText(
              "no_precautions",
              "No specific precautions provided"
            )}
          </Text>
        )}
      </View>

      <View style={styles.disclaimer}>
        <Text style={[styles.disclaimerText, { color: colors.muted }]}>
          {getTranslatedText(
            "disclaimer",
            "Disclaimer: This is an AI-generated Ayurvedic recommendation. Please consult with a qualified healthcare professional before following any health advice."
          )}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.primary }]}
        onPress={onReset}
      >
        <Feather
          name="refresh-cw"
          size={16}
          color="#fff"
          style={styles.buttonIcon}
        />
        <Text style={styles.buttonText}>
          {getTranslatedText("new_consultation", "New Consultation")}
        </Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  headerAnimation: {
    alignItems: "center",
    marginBottom: 10,
    height: 80
  },
  animation: {
    width: 100,
    height: 100
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center"
  },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8
  },
  remedyText: {
    fontSize: 15,
    lineHeight: 22
  },
  listContainer: {
    marginTop: 4
  },
  listItem: {
    flexDirection: "row",
    marginBottom: 8,
    alignItems: "flex-start"
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
    marginRight: 8
  },
  listText: {
    fontSize: 15,
    flex: 1,
    lineHeight: 22
  },
  emptyText: {
    fontSize: 15,
    fontStyle: "italic"
  },
  disclaimer: {
    marginTop: 8,
    marginBottom: 20
  },
  disclaimerText: {
    fontSize: 13,
    fontStyle: "italic",
    textAlign: "center"
  },
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center"
  },
  buttonIcon: {
    marginRight: 8
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold"
  }
})

export default RemedyDisplay
