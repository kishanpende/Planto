"use client"

import { useState, useEffect, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Share,
  Dimensions,
  SafeAreaView,
} from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import LottieView from "lottie-react-native"
import { useTheme } from "../../context/ThemeContext"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"

const { width } = Dimensions.get("window")

const QuizResultScreen = ({ route }) => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { toast } = useToast()

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.9)).current

  // Get params from route
  const { score, totalQuestions, correctAnswers, quizTitle } = route.params

  // State
  const [quizAttempts, setQuizAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [userRank, setUserRank] = useState(null)

  useEffect(() => {
    // Animate entrance
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start()

    // Fetch user's previous attempts at this quiz
    fetchQuizAttempts()

    // Fetch user's rank for this quiz
    fetchUserRank()
  }, [])

  const fetchQuizAttempts = async () => {
    try {
      const response = await apiService.get(`/quizzes/attempts?topic=${encodeURIComponent(quizTitle)}`)

      if (response.data.success) {
        setQuizAttempts(response.data.data)
      }
    } catch (error) {
      console.error("Error fetching quiz attempts:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserRank = async () => {
    try {
      const response = await apiService.get(`/leaderboard/rank?topic=${encodeURIComponent(quizTitle)}`)

      if (response.data.success) {
        setUserRank(response.data.data.rank)
      }
    } catch (error) {
      console.error("Error fetching user rank:", error)
    }
  }

  const calculatePercentage = () => {
    return Math.round((score / (totalQuestions * 100)) * 100)
  }

  const getPerformanceMessage = () => {
    const percentage = calculatePercentage()

    if (percentage >= 90) {
      return "Excellent! You're a true Ayurveda expert!"
    } else if (percentage >= 70) {
      return "Great job! You have solid knowledge of Ayurveda."
    } else if (percentage >= 50) {
      return "Good effort! Keep learning about Ayurveda."
    } else {
      return "Keep practicing! Ayurveda has much to teach."
    }
  }

  const getPerformanceColor = () => {
    const percentage = calculatePercentage()

    if (percentage >= 90) {
      return colors.success
    } else if (percentage >= 70) {
      return colors.primary
    } else if (percentage >= 50) {
      return colors.warning
    } else {
      return colors.error
    }
  }

  const handleShareResults = async () => {
    try {
      const result = await Share.share({
        message: `I scored ${score} points (${calculatePercentage()}%) on the ${quizTitle} quiz in the ARVeda app! Can you beat my score?`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to share results",
        variant: "destructive",
      })
    }
  }

  const handleTryAgain = () => {
    navigation.goBack()
  }

  const handleViewLeaderboard = () => {
    navigation.navigate("Leaderboard", { topic: quizTitle })
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.text }]}>Quiz Results</Text>

        <TouchableOpacity style={styles.shareButton} onPress={handleShareResults}>
          <Feather name="share-2" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Results Card */}
        <Animated.View
          style={[
            styles.resultsCard,
            {
              backgroundColor: colors.card,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Text style={[styles.quizTitle, { color: colors.text }]}>{quizTitle}</Text>

          <View style={styles.scoreCircle}>
            <Text style={[styles.scorePercentage, { color: getPerformanceColor() }]}>{calculatePercentage()}%</Text>
            <Text style={[styles.scorePoints, { color: colors.textSecondary }]}>
              {score} / {totalQuestions * 100} points
            </Text>
          </View>

          <Text style={[styles.performanceMessage, { color: getPerformanceColor() }]}>{getPerformanceMessage()}</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Feather name="check-circle" size={20} color={colors.success} />
              <Text style={[styles.statValue, { color: colors.text }]}>{correctAnswers}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Correct</Text>
            </View>

            <View style={styles.statItem}>
              <Feather name="x-circle" size={20} color={colors.error} />
              <Text style={[styles.statValue, { color: colors.text }]}>{totalQuestions - correctAnswers}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Wrong</Text>
            </View>

            <View style={styles.statItem}>
              <Feather name="award" size={20} color={colors.warning} />
              <Text style={[styles.statValue, { color: colors.text }]}>{userRank || "-"}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Rank</Text>
            </View>
          </View>
        </Animated.View>

        {/* Previous Attempts */}
        <Animated.View
          style={[
            styles.attemptsCard,
            {
              backgroundColor: colors.card,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Text style={[styles.attemptsTitle, { color: colors.text }]}>Your Progress</Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <LottieView
                source={{ uri: "https://assets9.lottiefiles.com/packages/lf20_b88nh30c.json" }}
                autoPlay
                loop
                style={styles.loadingAnimation}
              />
            </View>
          ) : quizAttempts.length > 0 ? (
            <View style={styles.attemptsContainer}>
              {quizAttempts.map((attempt, index) => (
                <View
                  key={index}
                  style={[
                    styles.attemptItem,
                    { borderBottomColor: colors.border },
                    index === quizAttempts.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={styles.attemptInfo}>
                    <Text style={[styles.attemptDate, { color: colors.textSecondary }]}>
                      {new Date(attempt.createdAt).toLocaleDateString()}
                    </Text>
                    <Text style={[styles.attemptScore, { color: colors.text }]}>{attempt.score} points</Text>
                  </View>

                  <View
                    style={[
                      styles.attemptBadge,
                      {
                        backgroundColor:
                          attempt.score >= totalQuestions * 90
                            ? colors.success + "20"
                            : attempt.score >= totalQuestions * 70
                              ? colors.primary + "20"
                              : attempt.score >= totalQuestions * 50
                                ? colors.warning + "20"
                                : colors.error + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.attemptBadgeText,
                        {
                          color:
                            attempt.score >= totalQuestions * 90
                              ? colors.success
                              : attempt.score >= totalQuestions * 70
                                ? colors.primary
                                : attempt.score >= totalQuestions * 50
                                  ? colors.warning
                                  : colors.error,
                        },
                      ]}
                    >
                      {Math.round((attempt.score / (totalQuestions * 100)) * 100)}%
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Feather name="clipboard" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                This is your first attempt at this quiz!
              </Text>
            </View>
          )}
        </Animated.View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: colors.primary }]} onPress={handleTryAgain}>
            <Feather name="refresh-cw" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Try Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
            onPress={handleViewLeaderboard}
          >
            <Feather name="award" size={20} color={colors.text} />
            <Text style={[styles.actionButtonText, { color: colors.text }]}>Leaderboard</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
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
    padding: 16,
    backgroundColor: "#fff", // Ensures visibility
    borderBottomWidth: 1,
    borderBottomColor: "rgb(238, 14, 14)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3, // for Android
    zIndex: 10, // ensures it stays above other components
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  shareButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    padding: 16,
    paddingBottom: 32,
  },
  resultsCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    alignItems: "center",
  },
  quizTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 24,
    textAlign: "center",
  },
  scoreCircle: {
    alignItems: "center",
    marginBottom: 24,
  },
  scorePercentage: {
    fontSize: 48,
    fontWeight: "bold",
  },
  scorePoints: {
    fontSize: 16,
    marginTop: 8,
  },
  performanceMessage: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 24,
    textAlign: "center",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
  },
  attemptsCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
  },
  attemptsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    height: 150,
  },
  loadingAnimation: {
    width: 100,
    height: 100,
  },
  attemptsContainer: {
    width: "100%",
  },
  attemptItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  attemptInfo: {
    flex: 1,
  },
  attemptDate: {
    fontSize: 14,
    marginBottom: 4,
  },
  attemptScore: {
    fontSize: 16,
    fontWeight: "500",
  },
  attemptBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  attemptBadgeText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
  actionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 30,
    flex: 1,
    marginHorizontal: 8,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
})

export default QuizResultScreen
