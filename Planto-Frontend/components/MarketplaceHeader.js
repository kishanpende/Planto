import React from "react"
import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { Feather } from "@expo/vector-icons"
import LottieView from "lottie-react-native"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../context/ThemeContext"

const MarketplaceHeader = ({ title, subtitle, showBackButton = true, lottieSource }) => {
  const navigation = useNavigation()
  const { colors } = useTheme()

  return (
    <View style={[styles.headerContainer, { backgroundColor: colors.card }]}>
      {showBackButton && (
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
      )}
      <View style={styles.titleContainer}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1} ellipsizeMode="tail">
          {title}
        </Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
      </View>
      {lottieSource && (
        <LottieView
          source={lottieSource}
          autoPlay
          loop
          style={styles.lottieAnimation}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  titleContainer: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  lottieAnimation: {
    width: 50,
    height: 50,
  },
})

export default MarketplaceHeader
