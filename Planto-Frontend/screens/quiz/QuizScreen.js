"use client"

import { useState, useEffect, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  SafeAreaView,
  Platform,
} from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import LottieView from "lottie-react-native"
import { useTheme } from "../../context/ThemeContext"
import { useUser } from "../../context/UserContext"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"
import geminiService from "../../services/geminiService"
import QuizCard from "../../components/quiz/QuizCard"
import ProgressBar from "../../components/quiz/ProgressBar"
import AchievementPopup from "../../components/quiz/AchievementPopup"

const { width, height } = Dimensions.get("window")

const QuizScreen = ({ route }) => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { userProfile, updateUserStats } = useUser()
  const { toast } = useToast()

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.9)).current
  const progressAnim = useRef(new Animated.Value(0)).current
  const lottieRef = useRef(null)

  // Quiz state
  const [loading, setLoading] = useState(true)
  const [quizData, setQuizData] = useState(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [timeLeft, setTimeLeft] = useState(30)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [score, setScore] = useState(0)
  const [showAchievement, setShowAchievement] = useState(false)
  const [achievementData, setAchievementData] = useState(null)
  const [quizStarted, setQuizStarted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Timer ref
  const timerRef = useRef(null)

  // Get quiz topic from route params or use default
  const quizTopic = route?.params?.topic || "Ayurvedic Plants"
  const quizDifficulty = route?.params?.difficulty || "medium"
  const plantInfo = route?.params?.plantInfo || null

  useEffect(() => {
    // Fetch quiz questions when component mounts
    fetchQuizQuestions()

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

    // Cleanup timer on unmount
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Update progress bar when current question changes
  useEffect(() => {
    if (quizData && quizData.questions) {
      const progress = currentQuestionIndex / quizData.questions.length
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 300,
        useNativeDriver: false,
      }).start()
    }
  }, [currentQuestionIndex, quizData])

  // Timer countdown effect
  useEffect(() => {
    if (quizStarted && !quizCompleted) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Time's up for this question, move to next
            handleNextQuestion()
            return 30 // Reset timer
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [quizStarted, quizCompleted, currentQuestionIndex])

  const fetchQuizQuestions = async () => {
    setLoading(true)
    try {
      let quizQuestions

      // Try to get questions from the API
      try {
        const response = await apiService.post("/quizzes/generate", {
          topic: quizTopic,
          difficulty: quizDifficulty,
          plantInfo: plantInfo,
          count: 5, // Number of questions
        })

        if (response.data.success) {
          quizQuestions = response.data.data
        }
      } catch (apiError) {
        console.warn("API error, falling back to local generation:", apiError)

        // Fallback to local generation using Gemini service
        quizQuestions = await generateLocalQuizQuestions()
      }

      // Format and set quiz data
      setQuizData({
        _id: `local_quiz_${Date.now()}`,
        title: `${quizTopic} Quiz`,
        description: `Test your knowledge about ${quizTopic}`,
        difficulty: quizDifficulty,
        questions: quizQuestions,
        timeLimit: 30, // seconds per question
        totalPoints: quizQuestions.length * 100,
      })
    } catch (error) {
      console.error("Error fetching quiz questions:", error)
      toast({
        title: "Error",
        description: "Failed to load quiz questions. Please try again.",
        variant: "destructive",
      })

      // Set fallback quiz data
      setQuizData({
        _id: `local_quiz_${Date.now()}`,
        title: "Ayurvedic Plants Quiz",
        description: "Test your knowledge about Ayurvedic plants and their benefits",
        difficulty: "medium",
        questions: getFallbackQuestions(),
        timeLimit: 30,
        totalPoints: 500,
      })
    } finally {
      setLoading(false)
    }
  }

  const generateLocalQuizQuestions = async () => {
    try {
      // Use the Gemini service to generate questions
      const questions = await geminiService.generateQuizQuestions(plantInfo || { topic: quizTopic }, 5, quizDifficulty)

      return questions
    } catch (error) {
      console.error("Error generating local quiz questions:", error)
      return getFallbackQuestions()
    }
  }

  const getFallbackQuestions = () => {
    return [
      {
        question: "Which Ayurvedic herb is known as the 'Queen of Herbs'?",
        options: ["Ashwagandha", "Tulsi", "Brahmi", "Neem"],
        correctAnswer: "Tulsi",
        explanation:
          "Tulsi (Holy Basil) is known as the 'Queen of Herbs' in Ayurveda for its numerous health benefits and spiritual significance.",
      },
      {
        question: "Which dosha is associated with the element of fire?",
        options: ["Vata", "Pitta", "Kapha", "Tridosha"],
        correctAnswer: "Pitta",
        explanation:
          "Pitta dosha is associated with the elements of fire and water, governing metabolism and digestion.",
      },
      {
        question: "Which herb is commonly used in Ayurveda for improving memory and cognitive function?",
        options: ["Ashwagandha", "Brahmi", "Turmeric", "Triphala"],
        correctAnswer: "Brahmi",
        explanation:
          "Brahmi (Bacopa monnieri) is known for its cognitive-enhancing properties and is used to improve memory and concentration.",
      },
      {
        question: "What is the Sanskrit term for the science of life?",
        options: ["Yoga", "Ayurveda", "Vedanta", "Dharma"],
        correctAnswer: "Ayurveda",
        explanation: "Ayurveda translates to 'science of life' or 'knowledge of longevity' in Sanskrit.",
      },
      {
        question: "Which Ayurvedic herb is known for its adaptogenic properties that help the body resist stress?",
        options: ["Ashwagandha", "Shatavari", "Guduchi", "Licorice"],
        correctAnswer: "Ashwagandha",
        explanation:
          "Ashwagandha is a powerful adaptogen that helps the body manage stress and promotes overall wellbeing.",
      },
    ]
  }

  const handleStartQuiz = () => {
    setQuizStarted(true)
    if (lottieRef.current) {
      lottieRef.current.play()
    }
  }

  const handleSelectAnswer = (questionIndex, selectedOption) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionIndex]: selectedOption,
    })
  }

  const handleNextQuestion = () => {
    // Clear the timer
    if (timerRef.current) clearInterval(timerRef.current)

    // If this is the last question, complete the quiz
    if (currentQuestionIndex === quizData.questions.length - 1) {
      completeQuiz()
      return
    }

    // Move to next question and reset timer
    setCurrentQuestionIndex(currentQuestionIndex + 1)
    setTimeLeft(30)
  }

  const completeQuiz = async () => {
    setQuizCompleted(true)
    if (timerRef.current) clearInterval(timerRef.current)

    // Calculate score
    let totalScore = 0
    quizData.questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correctAnswer) {
        totalScore += 100 // 100 points per correct answer
      }
    })

    setScore(totalScore)

    // Submit score to backend
    try {
      setSubmitting(true)
      const response = await apiService.post("/quizzes/submit", {
        quizId: quizData._id,
        score: totalScore,
        answers: selectedAnswers,
        timeSpent: quizData.questions.length * 30 - timeLeft,
        topic: quizTopic,
      })

      if (response.data.success) {
        // Update user stats locally
        updateUserStats({
          xp: response.data.data.xpEarned,
          quizzesCompleted: 1,
        })

        // Check if user earned an achievement
        if (response.data.data.achievement) {
          setAchievementData(response.data.data.achievement)
          setShowAchievement(true)
        }

        toast({
          title: "Quiz Completed!",
          description: `You earned ${response.data.data.xpEarned} XP points!`,
          variant: "success",
        })
      }
    } catch (error) {
      console.error("Error submitting quiz results:", error)

      // Even if submission fails, still update local stats
      updateUserStats({
        xp: Math.floor(totalScore / 10), // Estimate XP earned
        quizzesCompleted: 1,
      })

      toast({
        title: "Quiz Completed!",
        description: "Your score has been saved locally.",
        variant: "default",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleViewResults = () => {
    navigation.navigate("QuizResult", {
      score,
      totalQuestions: quizData.questions.length,
      correctAnswers: Object.keys(selectedAnswers).filter(
        (key) => selectedAnswers[key] === quizData.questions[key].correctAnswer,
      ).length,
      quizTitle: quizData.title,
    })
  }

  const handleViewLeaderboard = () => {
    navigation.navigate("Leaderboard", { topic: quizTopic })
  }

  const handleCloseAchievement = () => {
    setShowAchievement(false)
  }

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <LottieView
          source={{ uri: "https://assets9.lottiefiles.com/packages/lf20_b88nh30c.json" }}
          autoPlay
          loop
          style={styles.loadingAnimation}
        />
        <Text style={[styles.loadingText, { color: colors.text }]}>Preparing your quiz...</Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Quiz Header */}
      <Animated.View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <LottieView
            source={{ uri: "https://assets9.lottiefiles.com/packages/lf20_1pxqjqps.json" }}
            autoPlay
            loop={false}
            style={{ width: 40, height: 40 }}
          />
        </TouchableOpacity>

        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: colors.text }]}>{quizData.title}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {quizDifficulty.charAt(0).toUpperCase() + quizDifficulty.slice(1)} • {quizData.questions.length} Questions
          </Text>
        </View>
      </Animated.View>

      {!quizStarted ? (
        <Animated.View
          style={[
            styles.startContainer,
            {
              backgroundColor: colors.background,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.startContent}>
            <Image source={{ uri: "https://cdn-icons-png.flaticon.com/512/2641/2641409.png" }} style={styles.quizImage} />

            <Text style={[styles.startTitle, { color: colors.text }]}>Ready to Test Your Knowledge?</Text>
            <Text style={[styles.startDescription, { color: colors.textSecondary }]}>
              This quiz contains {quizData.questions.length} questions about {quizTopic}. You'll have 30 seconds for each
              question.
            </Text>

            <LottieView
              ref={lottieRef}
              source={{ uri: "https://assets2.lottiefiles.com/packages/lf20_rbtawnwz.json" }}
              style={styles.startAnimation}
              loop={false}
              autoPlay={false}
            />

            <TouchableOpacity style={[styles.startButton, { backgroundColor: colors.primary }]} onPress={handleStartQuiz}>
              <Text style={styles.startButtonText}>Start Quiz</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      ) : !quizCompleted ? (
        <Animated.View
          style={[
            styles.quizContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Progress Bar */}
          <ProgressBar
            progress={progressAnim}
            total={quizData.questions.length}
            current={currentQuestionIndex + 1}
            colors={colors}
          />

          {/* Timer */}
          <View style={styles.timerContainer}>
            <Feather name="clock" size={18} color={timeLeft < 10 ? colors.error : colors.textSecondary} />
            <Text
              style={[
                styles.timerText,
                {
                  color: timeLeft < 10 ? colors.error : colors.textSecondary,
                  fontWeight: timeLeft < 10 ? "bold" : "normal",
                },
              ]}
            >
              {timeLeft}s
            </Text>
          </View>

          {/* Question Card */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollViewContent}
            showsVerticalScrollIndicator={false}
          >
            <QuizCard
              question={quizData.questions[currentQuestionIndex]}
              index={currentQuestionIndex}
              selectedOption={selectedAnswers[currentQuestionIndex]}
              onSelectOption={(option) => handleSelectAnswer(currentQuestionIndex, option)}
              colors={colors}
            />
          </ScrollView>

          {/* Navigation Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.nextButton,
                {
                  backgroundColor: selectedAnswers[currentQuestionIndex] ? colors.primary : colors.border,
                  opacity: selectedAnswers[currentQuestionIndex] ? 1 : 0.7,
                },
              ]}
              onPress={handleNextQuestion}
              disabled={!selectedAnswers[currentQuestionIndex]}
            >
              <Text style={styles.nextButtonText}>
                {currentQuestionIndex === quizData.questions.length - 1 ? "Finish Quiz" : "Next Question"}
              </Text>
              <Feather
                name={currentQuestionIndex === quizData.questions.length - 1 ? "check-circle" : "arrow-right"}
                size={20}
                color="#fff"
              />
            </TouchableOpacity>
          </View>
        </Animated.View>
      ) : (
        <Animated.View
          style={[
            styles.completedContainer,
            {
              backgroundColor: colors.card,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <LottieView
            source={{ uri: "https://assets9.lottiefiles.com/packages/lf20_touohxv0.json" }}
            autoPlay
            loop={false}
            style={styles.completedAnimation}
          />

          <Text style={[styles.completedTitle, { color: colors.text }]}>Quiz Completed!</Text>

          <View style={styles.scoreContainer}>
            <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>Your Score</Text>
            <Text style={[styles.scoreValue, { color: colors.primary }]}>
              {score}/{quizData.questions.length * 100}
            </Text>

            <View style={styles.scoreDetails}>
              <View style={styles.scoreDetailItem}>
                <Feather name="check-circle" size={20} color={colors.success} />
                <Text style={[styles.scoreDetailText, { color: colors.text }]}>
                  {
                    Object.keys(selectedAnswers).filter(
                      (key) => selectedAnswers[key] === quizData.questions[key].correctAnswer,
                    ).length
                  }{" "}
                  Correct
                </Text>
              </View>

              <View style={styles.scoreDetailItem}>
                <Feather name="x-circle" size={20} color={colors.error} />
                <Text style={[styles.scoreDetailText, { color: colors.text }]}>
                  {quizData.questions.length -
                    Object.keys(selectedAnswers).filter(
                      (key) => selectedAnswers[key] === quizData.questions[key].correctAnswer,
                    ).length}{" "}
                  Wrong
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.completedButtonContainer}>
            <TouchableOpacity
              style={[styles.completedButton, { backgroundColor: colors.primary }]}
              onPress={handleViewResults}
            >
              <Text style={styles.completedButtonText}>View Detailed Results</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.completedButton,
                { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
              ]}
              onPress={handleViewLeaderboard}
            >
              <Text style={[styles.completedButtonText, { color: colors.text }]}>View Leaderboard</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.completedButton,
                { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
              ]}
              onPress={() => navigation.navigate("Home")}
            >
              <Text style={[styles.completedButtonText, { color: colors.text }]}>Back to Home</Text>
            </TouchableOpacity>
          </View>

          {submitting && (
            <View style={styles.submittingContainer}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.submittingText, { color: colors.textSecondary }]}>Submitting your score...</Text>
            </View>
          )}
        </Animated.View>
      )}

      {/* Achievement Popup */}
      {showAchievement && achievementData && (
        <AchievementPopup achievement={achievementData} onClose={handleCloseAchievement} colors={colors} />
      )}
    </SafeAreaView>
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
  loadingAnimation: {
    width: 200,
    height: 200,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  header: {
    paddingTop: Platform.OS === "ios" ? 10 : 45,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    padding: 8,
  },
  titleContainer: {
    marginLeft: 12,
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    flex: 1,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
  startContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    paddingTop:80,
    paddingBottom: 100,
    textAlign: "center",
  },
  startContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    marginTop: 0,
    marginBottom: 0,
  },
  startButton: {
    paddingVertical: 6,
    paddingHorizontal: 70,
    borderRadius: 16,
    marginTop: 0,
    marginBottom: 0,
    alignSelf: "center",
  },
  quizImage: {
    width: 120,
    height: 120,
    marginBottom: 24,
  },
  startTitle: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
  },
  startDescription: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 24,
  },
  startAnimation: {
    width: 200,
    height: 200,
  },
  startButton: {
    paddingVertical: 16,
    paddingHorizontal: 52,
    borderRadius: 16,
    marginTop: 0,
  },
  startButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },
  quizContainer: {
    flex: 1,
    padding: 20,
  },
  timerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  timerText: {
    fontSize: 16,
    marginLeft: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingBottom: 16,
  },
  buttonContainer: {
    marginTop: 16,
    paddingBottom: 16,
  },
  nextButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
  },
  nextButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 8,
  },
  completedContainer: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    margin: 16,
  },
  completedAnimation: {
    width: 200,
    height: 200,
  },
  completedTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 24,
    textAlign: "center",
  },
  scoreContainer: {
    alignItems: "center",
    marginBottom: 32,
    width: "100%",
  },
  scoreLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: "bold",
    marginBottom: 16,
  },
  scoreDetails: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  scoreDetailItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  scoreDetailText: {
    fontSize: 16,
    marginLeft: 8,
  },
  completedButtonContainer: {
    width: "100%",
  },
  completedButton: {
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 12,
    alignItems: "center",
  },
  completedButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  submittingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
  },
  submittingText: {
    fontSize: 14,
    marginLeft: 8,
  },
})

export default QuizScreen
