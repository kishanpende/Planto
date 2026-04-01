"use client"

import { useState, useEffect, useRef } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, ScrollView } from "react-native"
import { useRoute, useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"
import { Card, CardContent } from "../../components/ui/card"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"
import { useAuth } from "../../context/AuthContext"

const AchievementsScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { toast } = useToast()
  const { user } = useAuth()

  const { highlightId } = route.params || {}

  const [loading, setLoading] = useState(true)
  const [achievements, setAchievements] = useState([])
  const [userAchievements, setUserAchievements] = useState([])
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [refreshing, setRefreshing] = useState(false)
  const [showUnlocked, setShowUnlocked] = useState(false)

  const listRef = useRef(null)

  useEffect(() => {
    fetchAchievements()
  }, [])

  useEffect(() => {
    if (highlightId) {
      // Scroll to highlighted achievement
      setTimeout(() => {
        const index = achievements.findIndex((a) => a._id === highlightId)
        if (index !== -1) {
          listRef.current?.scrollToIndex({
            index,
            animated: true,
            viewPosition: 0.5,
          })
        }
      }, 500)
    }
  }, [highlightId, achievements])

  const fetchAchievements = async () => {
    try {
      setLoading(true)

      // Fetch all achievements
      const achievementsResponse = await apiService.get("/achievements")

      // Fetch user achievements
      const userAchievementsResponse = await apiService.get("/achievements/user")

      if (achievementsResponse.data.success && userAchievementsResponse.data.success) {
        const allAchievements = achievementsResponse.data.data
        const userUnlocked = userAchievementsResponse.data.data

        // Mark achievements as unlocked
        const processedAchievements = allAchievements.map((achievement) => {
          const userAchievement = userUnlocked.find((ua) => ua.achievement._id === achievement._id)
          return {
            ...achievement,
            unlocked: !!userAchievement,
            unlockedAt: userAchievement?.unlockedAt,
            progress: userAchievement?.progress || 0,
          }
        })

        setAchievements(processedAchievements)
        setUserAchievements(userUnlocked)
      }
    } catch (error) {
      console.error("Error fetching achievements:", error)
      toast({
        title: "Error",
        description: "Failed to load achievements",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    fetchAchievements()
  }

  const handleCategoryChange = (category) => {
    setSelectedCategory(category)
  }

  const toggleUnlockedFilter = () => {
    setShowUnlocked(!showUnlocked)
  }

  const getFilteredAchievements = () => {
    let filtered = [...achievements]

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((a) => a.category === selectedCategory)
    }

    // Filter by unlocked status
    if (showUnlocked) {
      filtered = filtered.filter((a) => a.unlocked)
    }

    return filtered
  }

  const renderAchievementItem = ({ item }) => {
    return (
      <Card
        style={[
          styles.achievementCard,
          item.unlocked && styles.unlockedCard,
          item._id === highlightId && styles.highlightedCard,
        ]}
      >
        <CardContent style={styles.achievementContent}>
          <View style={styles.achievementHeader}>
            <View
              style={[
                styles.achievementIconContainer,
                { backgroundColor: getCategoryColor(item.category) + "15" },
                !item.unlocked && styles.lockedIconContainer,
              ]}
            >
              <Feather
                name={getCategoryIcon(item.category)}
                size={24}
                color={item.unlocked ? getCategoryColor(item.category) : "#95a5a6"}
              />
            </View>

            <View style={styles.achievementInfo}>
              <Text style={[styles.achievementTitle, !item.unlocked && styles.lockedTitle]}>{item.title}</Text>

              <Text style={styles.achievementDescription}>
                {item.unlocked ? item.description : "Complete the challenge to unlock this achievement"}
              </Text>

              {item.unlocked && item.unlockedAt && (
                <Text style={styles.unlockedDate}>Unlocked on {new Date(item.unlockedAt).toLocaleDateString()}</Text>
              )}
            </View>

            {item.unlocked ? (
              <View style={styles.xpBadge}>
                <Text style={styles.xpText}>+{item.xpReward} XP</Text>
              </View>
            ) : (
              <View style={styles.lockedBadge}>
                <Feather name="lock" size={16} color="#95a5a6" />
              </View>
            )}
          </View>

          {item.progressBased && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min((item.progress / item.targetValue) * 100, 100)}%`,
                      backgroundColor: item.unlocked ? getCategoryColor(item.category) : "#95a5a6",
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {item.progress} / {item.targetValue} {item.progressLabel || "completed"}
              </Text>
            </View>
          )}
        </CardContent>
      </Card>
    )
  }

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading achievements...</Text>
      </View>
    )
  }

  const categories = ["all", "plants", "quiz", "marketplace", "social"]
  const filteredAchievements = getFilteredAchievements()
  const unlockedCount = achievements.filter((a) => a.unlocked).length
  const totalCount = achievements.length
  const completionPercentage = Math.round((unlockedCount / totalCount) * 100)

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Achievements</Text>
        <TouchableOpacity onPress={toggleUnlockedFilter} style={styles.filterButton}>
          <Feather name={showUnlocked ? "eye" : "eye-off"} size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Progress Overview */}
      <Card style={styles.progressCard}>
        <CardContent style={styles.progressCardContent}>
          <View style={styles.progressOverview}>
            <View style={styles.progressCircle}>
              <Text style={styles.progressPercentage}>{completionPercentage}%</Text>
              <Text style={styles.progressLabel}>Complete</Text>
            </View>

            <View style={styles.progressStats}>
              <Text style={styles.progressStatsText}>
                You've unlocked <Text style={styles.highlightText}>{unlockedCount}</Text> out of{" "}
                <Text style={styles.highlightText}>{totalCount}</Text> achievements
              </Text>

              <View style={styles.overallProgressBar}>
                <View style={[styles.overallProgressFill, { width: `${completionPercentage}%` }]} />
              </View>

              <Text style={styles.totalXpText}>
                Total XP Earned:{" "}
                <Text style={styles.highlightText}>
                  {userAchievements.reduce((sum, ua) => sum + (ua.achievement.xpReward || 0), 0)}
                </Text>
              </Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* Category Tabs */}
      <View style={styles.categoryTabs}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryTab,
                selectedCategory === category && styles.selectedCategoryTab,
                { backgroundColor: selectedCategory === category ? getCategoryColor(category) : "rgba(0, 0, 0, 0.05)" },
              ]}
              onPress={() => handleCategoryChange(category)}
            >
              <Feather
                name={getCategoryIcon(category)}
                size={16}
                color={selectedCategory === category ? "#fff" : COLORS.text}
                style={styles.categoryIcon}
              />
              <Text style={[styles.categoryText, selectedCategory === category && styles.selectedCategoryText]}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {filteredAchievements.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="award" size={64} color="#95a5a6" />
          <Text style={styles.emptyText}>No achievements found</Text>
          <Text style={styles.emptySubtext}>
            {showUnlocked
              ? "You haven't unlocked any achievements in this category yet"
              : "No achievements available in this category"}
          </Text>
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={filteredAchievements}
          renderItem={renderAchievementItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          onScrollToIndexFailed={(info) => {
            const wait = new Promise((resolve) => setTimeout(resolve, 500))
            wait.then(() => {
              listRef.current?.scrollToIndex({ index: info.index, animated: true })
            })
          }}
        />
      )}
    </View>
  )
}

// Helper function to get category color
const getCategoryColor = (category) => {
  switch (category?.toLowerCase()) {
    case "plants":
      return "#2ecc71"
    case "quiz":
      return "#9b59b6"
    case "marketplace":
      return "#e67e22"
    case "social":
      return "#3498db"
    case "all":
      return COLORS.primary
    default:
      return COLORS.primary
  }
}

// Helper function to get category icon
const getCategoryIcon = (category) => {
  switch (category?.toLowerCase()) {
    case "plants":
      return "leaf"
    case "quiz":
      return "help-circle"
    case "marketplace":
      return "shopping-bag"
    case "social":
      return "users"
    case "all":
      return "award"
    default:
      return "award"
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.text,
    marginTop: 16,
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
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  progressCard: {
    margin: 16,
    marginBottom: 8,
  },
  progressCardContent: {
    padding: 16,
  },
  progressOverview: {
    flexDirection: "row",
    alignItems: "center",
  },
  progressCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 8,
    borderColor: COLORS.primary + "30",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  progressPercentage: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  progressLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  progressStats: {
    flex: 1,
  },
  progressStatsText: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
  highlightText: {
    fontWeight: "bold",
    color: COLORS.primary,
  },
  overallProgressBar: {
    height: 8,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  overallProgressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  totalXpText: {
    fontSize: 14,
    color: COLORS.text,
  },
  categoryTabs: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  categoryTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  selectedCategoryTab: {
    backgroundColor: COLORS.primary,
  },
  categoryIcon: {
    marginRight: 4,
  },
  categoryText: {
    fontSize: 14,
    color: COLORS.text,
  },
  selectedCategoryText: {
    color: "#fff",
    fontWeight: "500",
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  achievementCard: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
  },
  unlockedCard: {
    borderColor: COLORS.primary + "30",
  },
  highlightedCard: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  achievementContent: {
    padding: 16,
  },
  achievementHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  achievementIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  lockedIconContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  achievementInfo: {
    flex: 1,
    marginRight: 8,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 4,
  },
  lockedTitle: {
    color: COLORS.textSecondary,
  },
  achievementDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
    lineHeight: 20,
  },
  unlockedDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: "italic",
  },
  xpBadge: {
    backgroundColor: COLORS.primary + "15",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  xpText: {
    fontSize: 12,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  lockedBadge: {
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  progressContainer: {
    marginTop: 16,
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
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: "right",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginBottom: 24,
  },
})

export default AchievementsScreen
