"use client"

import { useState, useEffect, useRef } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from "react-native"
import { useRoute, useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"
import Button from "../../components/ui/button"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"
import { useAuth } from "../../context/AuthContext"
import LottieView from "lottie-react-native"

const QuizDetailScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { toast } = useToast()
  const { user, updateUser } = useAuth()

  const { quiz, isPersonalized = false } = route.params

  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)
  const [answers, setAnswers] = useState([])
  const [timeLeft, setTimeLeft] = useState((quiz.timeLimit || 10) * 60)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(false)
  const [showExplanation, setShowExplanation] = useState(false)

  const timerRef = useRef(null)
  const scrollViewRef = useRef(null)

  useEffect(() => {
    // Initialize answers array
    setAnswers(new Array(quiz.questions.length).fill(null))

    // Start timer
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          handleQuizComplete()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  const handleSelectOption = (optionIndex) => {
    setSelectedOption(optionIndex)

    // Update answers
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = optionIndex
    setAnswers(newAnswers)
  }

  const handleNextQuestion = () => {
    if (selectedOption === null) {
      toast({
        title: "Select an Option",
        description: "Please select an answer to continue",
        variant: "default",
      })
      return
    }

    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedOption(answers[currentQuestion + 1])
      setShowExplanation(false)

      // Scroll to top
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: true })
      }
    } else {
      handleQuizComplete()
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
      setSelectedOption(answers[currentQuestion - 1])
      setShowExplanation(false)

      // Scroll to top
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: true })
      }
    }
  }

  const handleQuizComplete = async () => {
    if (quizCompleted) return

    // Clear timer
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    setLoading(true)

    try {
      // Calculate score
      let correctAnswers = 0
      quiz.questions.forEach((question, index) => {
        if (answers[index] === question.correctOption) {
          correctAnswers++
        }
      })

      const scorePercentage = Math.round((correctAnswers / quiz.questions.length) * 100)
      setScore(scorePercentage)

      // Submit quiz results to backend
      let response
      if (isPersonalized) {
        // For personalized quizzes, submit directly without quiz ID
        response = await apiService.post("/quizzes/submit", {
          title: quiz.title,
          score: scorePercentage,
          totalQuestions: quiz.questions.length,
          correctAnswers,
          xpEarned: calculateXP(scorePercentage, quiz.xpReward || 100),
        })
      } else {
        // For regular quizzes, submit with quiz ID
        response = await apiService.post(`/quizzes/${quiz._id}/submit`, {
          score: scorePercentage,
          answers,
        })
      }

      if (response.data.success) {
        // Update user XP
        if (response.data.data.xpEarned) {
          updateUser({
            ...user,
            xp: (user.xp || 0) + response.data.data.xpEarned,
          })
        }

        // Check for achievements
        if (response.data.data.achievements && response.data.data.achievements.length > 0) {
          // Show achievement notification
          setTimeout(() => {
            toast({
              title: "Achievement Unlocked!",
              description: `You've unlocked ${response.data.data.achievements.length} new achievement(s)!`,
              variant: "success",
            })
          }, 1500)
        }
      }
    } catch (error) {
      console.error("Error submitting quiz:", error)
      toast({
        title: "Error",
        description: "Failed to submit quiz results",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setQuizCompleted(true)
    }
  }

  const calculateXP = (score, baseXP) => {
    // Calculate XP based on score percentage
    return Math.round((score / 100) * baseXP)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleViewExplanation = () => {
    setShowExplanation(!showExplanation)
  }

  const handleExitQuiz = () => {
    Alert.alert(
      "Exit Quiz",
      "Are you sure you want to exit? Your progress will be lost.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Exit",
          onPress: () => navigation.goBack(),
        },
      ],
      { cancelable: true },
    )
  }

  const handleRetakeQuiz = () => {
    // Reset quiz state
    setCurrentQuestion(0)
    setSelectedOption(null)
    setAnswers(new Array(quiz.questions.length).fill(null))
    setTimeLeft((quiz.timeLimit || 10) * 60)
    setQuizCompleted(false)
    setScore(0)
    setShowExplanation(false)

    // Restart timer
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          handleQuizComplete()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const handleViewLeaderboard = () => {
    navigation.navigate("Leaderboard", { quizId: isPersonalized ? null : quiz._id })
  }

  const currentQuestionData = quiz.questions[currentQuestion]

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleExitQuiz} style={styles.backButton}>
          <Feather name="x" size={24} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }]}
            />
          </View>
          <Text style={styles.progressText}>
            {currentQuestion + 1}/{quiz.questions.length}
          </Text>
        </View>

        <View style={styles.timerContainer}>
          <Feather name="clock" size={16} color={timeLeft < 60 ? "#e74c3c" : COLORS.text} />
          <Text style={[styles.timerText, timeLeft < 60 && { color: "#e74c3c" }]}>{formatTime(timeLeft)}</Text>
        </View>
      </View>

      {quizCompleted ? (
        // Quiz Results
        <ScrollView contentContainerStyle={styles.resultsContainer}>
          <View style={styles.resultsContent}>
            <LottieView
              source={
                score >= 80
                  ? source={{ uri: "https://lottie.host/9c59adf7-dc20-4728-8f7a-dd55cab14045/ZzVhN1finO.lottie" }}
                  : score >= 50
                    ? source={{ uri: "https://lottie.host/9c59adf7-dc20-4728-8f7a-dd55cab14045/ZzVhN1finO.lottie" }}
                    : source={{ uri: "https://lottie.host/9c59adf7-dc20-4728-8f7a-dd55cab14045/ZzVhN1finO.lottie" }}
              }
              autoPlay
              loop={false}
              style={styles.resultsAnimation}
            />

            <Text style={styles.resultsTitle}>
              {score >= 80 ? "Excellent!" : score >= 50 ? "Good Job!" : "Keep Learning!"}
            </Text>

            <Text style={styles.resultsScore}>Your Score: {score}%</Text>

            <View style={styles.scoreBreakdown}>
              <View style={styles.scoreItem}>
                <Text style={styles.scoreItemLabel}>Correct Answers</Text>
                <Text style={styles.scoreItemValue}>
                  {answers.filter((ans, idx) => ans === quiz.questions[idx].correctOption).length}
                </Text>
              </View>

              <View style={styles.scoreItem}>
                <Text style={styles.scoreItemLabel}>Total Questions</Text>
                <Text style={styles.scoreItemValue}>{quiz.questions.length}</Text>
              </View>

              <View style={styles.scoreItem}>
                <Text style={styles.scoreItemLabel}>XP Earned</Text>
                <Text style={styles.scoreItemValue}>+{calculateXP(score, quiz.xpReward || 100)}</Text>
              </View>
            </View>

            <View style={styles.resultsActions}>
              <Button title="View Leaderboard" onPress={handleViewLeaderboard} style={styles.leaderboardButton} />

              <Button title="Retake Quiz" variant="outline" onPress={handleRetakeQuiz} style={styles.retakeButton} />

              <Button
                title="Back to Quizzes"
                variant="ghost"
                onPress={() => navigation.goBack()}
                style={styles.backToQuizzesButton}
              />
            </View>
          </View>
        </ScrollView>
      ) : (
        // Quiz Questions
        <ScrollView ref={scrollViewRef} style={styles.questionContainer} contentContainerStyle={styles.questionContent}>
          <Text style={styles.questionNumber}>Question {currentQuestion + 1}</Text>
          <Text style={styles.questionText}>{currentQuestionData.question}</Text>

          <View style={styles.optionsContainer}>
            {currentQuestionData.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionCard,
                  selectedOption === index && styles.selectedOptionCard,
                  quizCompleted && index === currentQuestionData.correctOption && styles.correctOptionCard,
                  quizCompleted &&
                    selectedOption === index &&
                    index !== currentQuestionData.correctOption &&
                    styles.incorrectOptionCard,
                ]}
                onPress={() => handleSelectOption(index)}
                disabled={quizCompleted}
              >
                <View style={styles.optionContent}>
                  <View
                    style={[
                      styles.optionIndicator,
                      selectedOption === index && styles.selectedOptionIndicator,
                      quizCompleted && index === currentQuestionData.correctOption && styles.correctOptionIndicator,
                      quizCompleted &&
                        selectedOption === index &&
                        index !== currentQuestionData.correctOption &&
                        styles.incorrectOptionIndicator,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionIndicatorText,
                        selectedOption === index && styles.selectedOptionIndicatorText,
                        quizCompleted &&
                          (index === currentQuestionData.correctOption ||
                            (selectedOption === index && index !== currentQuestionData.correctOption)) &&
                          styles.resultOptionIndicatorText,
                      ]}
                    >
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>

                  <Text style={[styles.optionText, selectedOption === index && styles.selectedOptionText]}>
                    {option}
                  </Text>
                </View>

                {quizCompleted && index === currentQuestionData.correctOption && (
                  <Feather name="check" size={20} color="#2ecc71" style={styles.optionIcon} />
                )}

                {quizCompleted && selectedOption === index && index !== currentQuestionData.correctOption && (
                  <Feather name="x" size={20} color="#e74c3c" style={styles.optionIcon} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {quizCompleted && currentQuestionData.explanation && (
            <View style={styles.explanationContainer}>
              <TouchableOpacity style={styles.explanationHeader} onPress={handleViewExplanation}>
                <Text style={styles.explanationTitle}>Explanation</Text>
                <Feather name={showExplanation ? "chevron-up" : "chevron-down"} size={20} color={COLORS.primary} />
              </TouchableOpacity>

              {showExplanation && <Text style={styles.explanationText}>{currentQuestionData.explanation}</Text>}
            </View>
          )}
        </ScrollView>
      )}

      {/* Navigation Buttons */}
      {!quizCompleted && (
        <View style={styles.navigationContainer}>
          <Button
            title="Previous"
            variant="outline"
            onPress={handlePreviousQuestion}
            disabled={currentQuestion === 0 || loading}
            style={[styles.navButton, styles.prevButton]}
          />

          <Button
            title={currentQuestion === quiz.questions.length - 1 ? "Finish" : "Next"}
            onPress={handleNextQuestion}
            disabled={selectedOption === null || loading}
            style={[styles.navButton, styles.nextButton]}
          />
        </View>
      )}

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Submitting your answers...</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 4,
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  timerContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  timerText: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.text,
    marginLeft: 4,
  },
  questionContainer: {
    flex: 1,
  },
  questionContent: {
    padding: 16,
    paddingBottom: 100,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.primary,
    marginBottom: 8,
  },
  questionText: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 24,
    lineHeight: 28,
  },
  optionsContainer: {
    marginBottom: 24,
  },
  optionCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  selectedOptionCard: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + "10",
  },
  correctOptionCard: {
    borderColor: "#2ecc71",
    backgroundColor: "#2ecc7110",
  },
  incorrectOptionCard: {
    borderColor: "#e74c3c",
    backgroundColor: "#e74c3c10",
  },
  optionContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  optionIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  selectedOptionIndicator: {
    backgroundColor: COLORS.primary,
  },
  correctOptionIndicator: {
    backgroundColor: "#2ecc71",
  },
  incorrectOptionIndicator: {
    backgroundColor: "#e74c3c",
  },
  optionIndicatorText: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.text,
  },
  selectedOptionIndicatorText: {
    color: "#fff",
  },
  resultOptionIndicatorText: {
    color: "#fff",
  },
  optionText: {
    fontSize: 16,
    color: COLORS.text,
    flex: 1,
  },
  selectedOptionText: {
    fontWeight: "500",
  },
  optionIcon: {
    marginLeft: 8,
  },
  explanationContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primary + "30",
  },
  explanationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  explanationText: {
    fontSize: 14,
    color: COLORS.text,
    marginTop: 12,
    lineHeight: 22,
  },
})

export default QuizDetailScreen
