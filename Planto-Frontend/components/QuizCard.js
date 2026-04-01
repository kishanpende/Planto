import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { Feather } from "@expo/vector-icons"

const QuizCard = ({
  question,
  options,
  selectedOption,
  onSelectOption,
  isAnswered,
  correctAnswer,
  explanation,
  style,
  colors,
}) => {
  return (
    <View style={[styles.container, { backgroundColor: colors.card }, style]}>
      <Text style={[styles.question, { color: colors.text }]}>{question}</Text>

      <View style={styles.optionsContainer}>
        {options.map((option, index) => {
          const isSelected = selectedOption === option
          const isCorrect = isAnswered && option === correctAnswer
          const isIncorrect = isAnswered && isSelected && option !== correctAnswer

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionButton,
                {
                  borderColor: isSelected
                    ? isIncorrect
                      ? colors.destructive
                      : colors.primary
                    : isCorrect
                      ? colors.primary
                      : colors.border,
                  backgroundColor: isSelected
                    ? isIncorrect
                      ? colors.destructive + "15"
                      : colors.primary + "15"
                    : isCorrect
                      ? colors.primary + "15"
                      : "transparent",
                },
              ]}
              onPress={() => onSelectOption(option)}
              disabled={isAnswered}
            >
              <Text
                style={[
                  styles.optionText,
                  {
                    color: isSelected
                      ? isIncorrect
                        ? colors.destructive
                        : colors.primary
                      : isCorrect
                        ? colors.primary
                        : colors.text,
                  },
                ]}
              >
                {option}
              </Text>

              {isAnswered && (
                <View
                  style={[
                    styles.resultIcon,
                    {
                      backgroundColor: isCorrect ? colors.primary : isIncorrect ? colors.destructive : "transparent",
                    },
                  ]}
                >
                  <Feather name={isCorrect ? "check" : isIncorrect ? "x" : ""} size={16} color="#fff" />
                </View>
              )}
            </TouchableOpacity>
          )
        })}
      </View>

      {isAnswered && explanation && (
        <View style={[styles.explanationContainer, { backgroundColor: colors.primary + "10" }]}>
          <Text style={[styles.explanationTitle, { color: colors.primary }]}>Explanation:</Text>
          <Text style={[styles.explanationText, { color: colors.text }]}>{explanation}</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  question: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
  resultIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  explanationContainer: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
  },
  explanationTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  explanationText: {
    fontSize: 14,
    lineHeight: 20,
  },
})

export default QuizCard
