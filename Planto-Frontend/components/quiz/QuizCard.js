"use client"

import { useEffect, useRef } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from "react-native"
import { Feather } from "@expo/vector-icons"

const { width } = Dimensions.get("window")

const QuizCard = ({ question, index, selectedOption, onSelectOption, colors }) => {
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.95)).current

  useEffect(() => {
    // Animate entrance
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start()
  }, [question])

  const handleSelectOption = (option) => {
    onSelectOption(option)
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <View style={styles.questionHeader}>
        <View style={[styles.questionNumber, { backgroundColor: colors.primary + "20" }]}>
          <Text style={[styles.questionNumberText, { color: colors.primary }]}>Question {index + 1}</Text>
        </View>
      </View>

      <Text style={[styles.questionText, { color: colors.text }]}>{question.question}</Text>

      <View style={styles.optionsContainer}>
        {question.options.map((option, optionIndex) => (
          <TouchableOpacity
            key={optionIndex}
            style={[
              styles.optionButton,
              {
                borderColor: selectedOption === option ? colors.primary : colors.border,
                backgroundColor: selectedOption === option ? colors.primary + "15" : colors.card,
              },
            ]}
            onPress={() => handleSelectOption(option)}
          >
            <View
              style={[
                styles.optionIndicator,
                {
                  borderColor: selectedOption === option ? colors.primary : colors.border,
                  backgroundColor: selectedOption === option ? colors.primary : "transparent",
                },
              ]}
            >
              {selectedOption === option && <Feather name="check" size={14} color="#fff" />}
            </View>

            <Text
              style={[
                styles.optionText,
                {
                  color: selectedOption === option ? colors.primary : colors.text,
                  fontWeight: selectedOption === option ? "bold" : "normal",
                },
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  questionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  questionNumber: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  questionNumberText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  questionText: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 24,
    lineHeight: 26,
  },
  optionsContainer: {
    marginTop: 8,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  optionIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
})

export default QuizCard
