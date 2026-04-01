"use client"

import { useRef, useEffect } from "react"
import { View, Text, StyleSheet, Animated, Easing, Image } from "react-native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../config"
import Button from "./ui/button"

const CardUnlockAnimation = ({ card, onClose }) => {
  const scaleAnim = useRef(new Animated.Value(0.5)).current
  const opacityAnim = useRef(new Animated.Value(0)).current
  const rotateAnim = useRef(new Animated.Value(0)).current
  const glowAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Sequence of animations
    Animated.sequence([
      // Fade in
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      // Scale up and rotate
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.elastic(1.2),
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.elastic(1.2),
          useNativeDriver: true,
        }),
      ]),
      // Glow effect
      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: false,
      }),
    ]).start()
  }, [])

  // Interpolate rotation
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  })

  // Interpolate glow
  const glow = glowAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 10, 0],
  })

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>New Card Unlocked!</Text>

        <Animated.View
          style={[
            styles.cardContainer,
            {
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }, { rotate: spin }],
              shadowColor: COLORS.primary,
              shadowOpacity: 0.8,
              shadowRadius: glow,
            },
          ]}
        >
          {card.image ? (
            <Image source={{ uri: card.image }} style={styles.cardImage} />
          ) : (
            <View style={styles.placeholderImage}>
              <Feather name="image" size={40} color="#fff" />
            </View>
          )}

          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{card.name}</Text>
            <View style={styles.rarityContainer}>
              <Text style={styles.rarityText}>{card.rarity || "Common"}</Text>
            </View>
          </View>
        </Animated.View>

        <Text style={styles.description}>
          You've discovered {card.name}! Learn more about this plant in your collection.
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Feather name="award" size={20} color={COLORS.primary} />
            <Text style={styles.statText}>+50 XP</Text>
          </View>
          <View style={styles.statItem}>
            <Feather name="star" size={20} color="#f39c12" />
            <Text style={styles.statText}>{card.rarity || "Common"}</Text>
          </View>
        </View>

        <Button title="Add to Collection" onPress={onClose} style={styles.button} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  content: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: "85%",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 24,
    textAlign: "center",
  },
  cardContainer: {
    width: 200,
    height: 280,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  cardImage: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  placeholderImage: {
    width: "100%",
    height: 200,
    backgroundColor: "#95a5a6",
    justifyContent: "center",
    alignItems: "center",
  },
  cardInfo: {
    padding: 12,
  },
  cardName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  rarityContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  rarityText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  description: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 24,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 24,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  statText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
  },
  button: {
    width: "100%",
  },
})

export default CardUnlockAnimation
