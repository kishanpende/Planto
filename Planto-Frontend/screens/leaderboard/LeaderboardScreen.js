"use client"

import { useState, useEffect, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Animated,
  Dimensions,
  SafeAreaView,
  ScrollView, // Added ScrollView import
} from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import LottieView from "lottie-react-native"
import { useTheme } from "../../context/ThemeContext"
import { useAuth } from "../../context/AuthContext"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"

const { width } = Dimensions.get("window")

const LeaderboardScreen = ({ route }) => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { user } = useAuth()
  const { toast } = useToast()

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.9)).current

  // Get topic from route params or use default
  const topic = route?.params?.topic || "All Topics"

  // State
  const [leaderboardData, setLeaderboardData] = useState([])
  const [userRank, setUserRank] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState("weekly") // weekly, monthly, allTime
  const [topics, setTopics] = useState([])
  const [selectedTopic, setSelectedTopic] = useState(topic)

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

    // Fetch leaderboard data
    fetchLeaderboardData()

    // Fetch available topics
    fetchTopics()
  }, [timeframe, selectedTopic])

  const fetchLeaderboardData = async () => {
    setLoading(true)
    try {
      const response = await apiService.get(
        `/leaderboard?timeframe=${timeframe}&topic=${encodeURIComponent(selectedTopic)}`,
      )

      if (response.data.success) {
        setLeaderboardData(response.data.data.leaderboard)
        setUserRank(response.data.data.userRank)
      }
    } catch (error) {
      console.error("Error fetching leaderboard data:", error)

      // Set fallback data
      setLeaderboardData(getFallbackLeaderboardData())
      setUserRank({
        rank: Math.floor(Math.random() * 20) + 10,
        score: Math.floor(Math.random() * 500) + 100,
        user: {
          _id: user?.id || "user123",
          name: user?.name || "You",
          avatar: user?.avatar || null,
        },
      })

      toast({
        title: "Error",
        description: "Failed to load leaderboard data. Showing sample data.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchTopics = async () => {
    try {
      const response = await apiService.get("/quizzes/topics")

      if (response.data.success) {
        setTopics(["All Topics", ...response.data.data])
      }
    } catch (error) {
      console.error("Error fetching topics:", error)

      // Set fallback topics
      setTopics([
        "All Topics",
        "Ayurvedic Plants",
        "Medicinal Herbs",
        "Ayurveda Basics",
        "Plant Identification",
        "Herbal Remedies",
      ])
    }
  }

  const getFallbackLeaderboardData = () => {
    return [
      {
        _id: "user1",
        user: {
          _id: "user1",
          name: "Ayush Sharma",
          avatar: "https://randomuser.me/api/portraits/men/32.jpg",
        },
        score: 950,
        rank: 1,
      },
      {
        _id: "user2",
        user: {
          _id: "user2",
          name: "Priya Patel",
          avatar: "https://randomuser.me/api/portraits/women/44.jpg",
        },
        score: 820,
        rank: 2,
      },
      {
        _id: "user3",
        user: {
          _id: "user3",
          name: "Rajesh Kumar",
          avatar: "https://randomuser.me/api/portraits/men/62.jpg",
        },
        score: 780,
        rank: 3,
      },
      {
        _id: "user4",
        user: {
          _id: "user4",
          name: "Ananya Singh",
          avatar: "https://randomuser.me/api/portraits/women/26.jpg",
        },
        score: 720,
        rank: 4,
      },
      {
        _id: "user5",
        user: {
          _id: "user5",
          name: "Vikram Mehta",
          avatar: "https://randomuser.me/api/portraits/men/22.jpg",
        },
        score: 690,
        rank: 5,
      },
      {
        _id: "user6",
        user: {
          _id: "user6",
          name: "Neha Gupta",
          avatar: "https://randomuser.me/api/portraits/women/65.jpg",
        },
        score: 650,
        rank: 6,
      },
      {
        _id: "user7",
        user: {
          _id: "user7",
          name: "Arjun Reddy",
          avatar: "https://randomuser.me/api/portraits/men/11.jpg",
        },
        score: 620,
        rank: 7,
      },
      {
        _id: "user8",
        user: {
          _id: "user8",
          name: "Kavita Sharma",
          avatar: "https://randomuser.me/api/portraits/women/54.jpg",
        },
        score: 590,
        rank: 8,
      },
      {
        _id: "user9",
        user: {
          _id: "user9",
          name: "Rahul Verma",
          avatar: "https://randomuser.me/api/portraits/men/42.jpg",
        },
        score: 560,
        rank: 9,
      },
      {
        _id: "user10",
        user: {
          _id: "user10",
          name: "Meera Joshi",
          avatar: "https://randomuser.me/api/portraits/women/33.jpg",
        },
        score: 530,
        rank: 10,
      },
    ]
  }

  const renderLeaderboardItem = ({ item, index }) => {
    const isCurrentUser = item.user._id === user?.id
    const isTopThree = index < 3

    return (
      <Animated.View
        style={[
          styles.leaderboardItem,
          {
            backgroundColor: isCurrentUser ? colors.primary + "15" : colors.card,
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Rank */}
        <View style={styles.rankContainer}>
          {isTopThree ? (
            <View
              style={[
                styles.medalContainer,
                {
                  backgroundColor: index === 0 ? "#FFD700" : index === 1 ? "#C0C0C0" : "#CD7F32",
                },
              ]}
            >
              <Text style={styles.medalText}>{index + 1}</Text>
            </View>
          ) : (
            <Text style={[styles.rankText, { color: colors.textSecondary }]}>{index + 1}</Text>
          )}
        </View>

        {/* User Info */}
        <View style={styles.userContainer}>
          {item.user.avatar ? (
            <Image source={{ uri: item.user.avatar }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>{item.user.name.charAt(0)}</Text>
            </View>
          )}

          <View style={styles.userInfo}>
            <Text
              style={[
                styles.userName,
                {
                  color: isCurrentUser ? colors.primary : colors.text,
                  fontWeight: isCurrentUser ? "bold" : "500",
                },
              ]}
            >
              {item.user.name} {isCurrentUser && "(You)"}
            </Text>

            <View style={styles.badgeContainer}>
              {isTopThree && (
                <View style={[styles.badge, { backgroundColor: colors.primary + "20" }]}>
                  <Text style={[styles.badgeText, { color: colors.primary }]}>
                    {index === 0 ? "Champion" : index === 1 ? "Expert" : "Master"}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Score */}
        <View style={styles.scoreContainer}>
          <Text style={[styles.scoreText, { color: isCurrentUser ? colors.primary : colors.text }]}>{item.score}</Text>
          <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>points</Text>
        </View>
      </Animated.View>
    )
  }

  const renderUserRankCard = () => {
    if (!userRank) return null

    return (
      <Animated.View
        style={[
          styles.userRankCard,
          {
            backgroundColor: colors.card,
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.userRankHeader}>
          <Text style={[styles.userRankTitle, { color: colors.text }]}>Your Ranking</Text>
          <View style={[styles.userRankBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.userRankBadgeText}>#{userRank.rank}</Text>
          </View>
        </View>

        <View style={styles.userRankContent}>
          {userRank.user.avatar ? (
            <Image source={{ uri: userRank.user.avatar }} style={styles.userRankAvatar} />
          ) : (
            <View style={[styles.userRankAvatarPlaceholder, { backgroundColor: colors.primary }]}>
              <Text style={styles.userRankAvatarText}>{userRank.user.name.charAt(0)}</Text>
            </View>
          )}

          <View style={styles.userRankInfo}>
            <Text style={[styles.userRankName, { color: colors.text }]}>{userRank.user.name}</Text>
            <Text style={[styles.userRankScore, { color: colors.primary }]}>{userRank.score} points</Text>
          </View>

          <LottieView
            source={{ uri: "https://assets5.lottiefiles.com/packages/lf20_touohxv0.json" }}
            autoPlay
            loop
            style={styles.userRankAnimation}
          />
        </View>
      </Animated.View>
    )
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.text }]}>Leaderboard</Text>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.refreshButton} onPress={fetchLeaderboardData}>
            <Feather name="refresh-cw" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters */}
      <View style={[styles.filtersContainer, { backgroundColor: colors.card }]}>
        {/* Timeframe Filter */}
        <View style={styles.filterGroup}>
          <TouchableOpacity
            style={[styles.filterButton, timeframe === "weekly" && { backgroundColor: colors.primary }]}
            onPress={() => setTimeframe("weekly")}
          >
            <Text style={[styles.filterButtonText, { color: timeframe === "weekly" ? "#fff" : colors.textSecondary }]}>
              Weekly
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterButton, timeframe === "monthly" && { backgroundColor: colors.primary }]}
            onPress={() => setTimeframe("monthly")}
          >
            <Text style={[styles.filterButtonText, { color: timeframe === "monthly" ? "#fff" : colors.textSecondary }]}>
              Monthly
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterButton, timeframe === "allTime" && { backgroundColor: colors.primary }]}
            onPress={() => setTimeframe("allTime")}
          >
            <Text style={[styles.filterButtonText, { color: timeframe === "allTime" ? "#fff" : colors.textSecondary }]}>
              All Time
            </Text>
          </TouchableOpacity>
        </View>

        {/* Topic Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topicsContainer}>
          {topics.map((topicItem, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.topicButton,
                {
                  backgroundColor: selectedTopic === topicItem ? colors.primary : colors.card,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => setSelectedTopic(topicItem)}
            >
              <Text style={[styles.topicButtonText, { color: selectedTopic === topicItem ? "#fff" : colors.text }]}>
                {topicItem}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
          <LottieView
            source={{ uri: "https://assets9.lottiefiles.com/packages/lf20_b88nh30c.json" }}
            autoPlay
            loop
            style={styles.loadingAnimation}
          />
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading leaderboard...</Text>
        </View>
      ) : (
        <FlatList
          data={leaderboardData}
          renderItem={renderLeaderboardItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderUserRankCard}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="users" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No leaderboard data available for this topic yet.
              </Text>
            </View>
          }
        />
      )}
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
    padding: 46,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  headerRight: {
    flexDirection: "row",
  },
  refreshButton: {
    padding: 8,
  },
  filtersContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  filterGroup: {
    flexDirection: "row",
    marginBottom: 16,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  topicsContainer: {
    paddingRight: 16,
  },
  topicButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  topicButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingAnimation: {
    width: 150,
    height: 150,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  leaderboardItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  rankContainer: {
    width: 40,
    alignItems: "center",
  },
  medalContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  medalText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  rankText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  userContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  userInfo: {
    marginLeft: 12,
    flex: 1,
  },
  userName: {
    fontSize: 16,
    marginBottom: 4,
  },
  badgeContainer: {
    flexDirection: "row",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  scoreContainer: {
    alignItems: "flex-end",
  },
  scoreText: {
    fontSize: 18,
    fontWeight: "bold",
  },
  scoreLabel: {
    fontSize: 12,
  },
  userRankCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  userRankHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  userRankTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  userRankBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  userRankBadgeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  userRankContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  userRankAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  userRankAvatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  userRankAvatarText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  userRankInfo: {
    marginLeft: 16,
    flex: 1,
  },
  userRankName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  userRankScore: {
    fontSize: 16,
    fontWeight: "500",
  },
  userRankAnimation: {
    width: 80,
    height: 80,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 16,
  },
})

export default LeaderboardScreen
