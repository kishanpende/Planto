"use client"

import { useState, useEffect, useRef } from "react"
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Animated,
  StatusBar,
} from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useAuth } from "../../context/AuthContext"
import { useUser } from "../../context/UserContext"
import { useTheme } from "../../context/ThemeContext"
import { Card, CardContent } from "../../components/ui/card"
import Button from "../../components/ui/button"
import Input from "../../components/ui/input"
import { useToast } from "../../components/ui/toast"
import { LinearGradient } from "expo-linear-gradient"

const { width } = Dimensions.get("window")

const ProfileScreen = () => {
  const navigation = useNavigation()
  const { user, logout } = useAuth()
  const { userProfile, userStats, userAchievements, updateProfile, loading: userLoading } = useUser()
  const { colors, isDark } = useTheme()
  const { toast } = useToast()

  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState("")
  const [bio, setBio] = useState("")
  const [saving, setSaving] = useState(false)
  const [nextLevelXP, setNextLevelXP] = useState(1000)
  const [currentLevelXP, setCurrentLevelXP] = useState(0)
  const [activeTab, setActiveTab] = useState('stats')

  // Animated values
  const xpProgress = useRef(new Animated.Value(0)).current
  const scrollY = useRef(new Animated.Value(0)).current
  const headerHeight = useRef(new Animated.Value(200)).current

  // Header animations
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })

  const headerScale = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.9],
    extrapolate: 'clamp',
  })

  const compactHeaderOpacity = scrollY.interpolate({
    inputRange: [80, 120],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name || "")
      setBio(userProfile.bio || "")
    }
  }, [userProfile])

  useEffect(() => {
    if (userStats) {
      // Calculate XP progress for current level
      const currentXP = userStats.xp || 0
      const level = Math.floor(currentXP / 1000) + 1
      const currentLevelMinXP = (level - 1) * 1000
      const nextLevelMinXP = level * 1000

      setCurrentLevelXP(currentLevelMinXP)
      setNextLevelXP(nextLevelMinXP)

      // Animate XP progress bar
      const progress = (currentXP - currentLevelMinXP) / (nextLevelMinXP - currentLevelMinXP)
      Animated.timing(xpProgress, {
        toValue: progress,
        duration: 1000,
        useNativeDriver: false,
      }).start()
    }
  }, [userStats, xpProgress])

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const success = await updateProfile({
        name,
        bio,
      })

      if (success) {
        setIsEditing(false)
        toast({
          title: "Success",
          description: "Profile updated successfully",
          variant: "success",
        })
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      toast({
        title: "Success",
        description: "Logged out successfully",
        variant: "success",
      })
    } catch (error) {
      console.error("Error logging out:", error)
      toast({
        title: "Error",
        description: "Failed to log out",
        variant: "destructive",
      })
    }
  }

  const navigateToScreen = (screenName) => {
    if (navigation && navigation.navigate) {
      navigation.navigate(screenName)
    } else {
      console.error("Navigation is not available")
    }
  }

  if (userLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading profile...</Text>
      </View>
    )
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'stats':
        return (
          <>
            {/* Stats Cards */}
            <View style={styles.statsGrid}>
              <Card style={[styles.statCard, { backgroundColor: colors.card }]}>
                <CardContent style={styles.statCardContent}>
                  <View style={[styles.statIconContainer, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="award" size={24} color={colors.primary} />
                  </View>
                  <Text style={[styles.statValue, { color: colors.text }]}>{userStats?.xp || 0}</Text>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>XP Points</Text>
                </CardContent>
              </Card>

              <Card style={[styles.statCard, { backgroundColor: colors.card }]}>
                <CardContent style={styles.statCardContent}>
                  <View style={[styles.statIconContainer, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="feather" size={24} color={colors.primary} />
                  </View>
                  <Text style={[styles.statValue, { color: colors.text }]}>{userStats?.plantsDiscovered || 0}</Text>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Plants</Text>
                </CardContent>
              </Card>

              <Card style={[styles.statCard, { backgroundColor: colors.card }]}>
                <CardContent style={styles.statCardContent}>
                  <View style={[styles.statIconContainer, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="radio" size={24} color={colors.primary} />
                  </View>
                  <Text style={[styles.statValue, { color: colors.text }]}>{userStats?.quizzesCompleted || 0}</Text>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Quizzes</Text>
                </CardContent>
              </Card>

              <Card style={[styles.statCard, { backgroundColor: colors.card }]}>
                <CardContent style={styles.statCardContent}>
                  <View style={[styles.statIconContainer, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="bar-chart-2" size={24} color={colors.primary} />
                  </View>
                  <Text style={[styles.statValue, { color: colors.text }]}>{userStats?.rank || "-"}</Text>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Rank</Text>
                </CardContent>
              </Card>
            </View>

            {/* Achievements Section */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Achievements</Text>
              <TouchableOpacity onPress={() => navigateToScreen("Achievements")}>
                <Text style={[styles.seeAllText, { color: colors.primary }]}>See All</Text>
              </TouchableOpacity>
            </View>

            {userAchievements && userAchievements.length === 0 ? (
              <Card style={[styles.emptyCard, { backgroundColor: colors.card }]}>
                <CardContent style={styles.emptyContent}>
                  <Feather name="award" size={48} color={colors.textSecondary} />
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    No achievements yet. Keep exploring to earn badges!
                  </Text>
                </CardContent>
              </Card>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.achievementsContainer}
              >
                {userAchievements &&
                  userAchievements.map((achievement) => (
                    <Card key={achievement._id} style={[styles.achievementCard, { backgroundColor: colors.card }]}>
                      <CardContent style={styles.achievementContent}>
                        {achievement.icon ? (
                          <Image source={{ uri: achievement.icon }} style={styles.achievementIcon} />
                        ) : (
                          <View style={[styles.achievementIconPlaceholder, { backgroundColor: colors.primary }]}>
                            <Feather name="award" size={32} color="#fff" />
                          </View>
                        )}

                        <Text style={[styles.achievementName, { color: colors.text }]}>{achievement.name}</Text>
                        <Text style={[styles.achievementDescription, { color: colors.textSecondary }]}>
                          {achievement.description}
                        </Text>

                        <View style={styles.achievementDate}>
                          <Feather name="calendar" size={12} color={colors.textSecondary} />
                          <Text style={[styles.achievementDateText, { color: colors.textSecondary }]}>
                            {new Date(achievement.earnedAt).toLocaleDateString()}
                          </Text>
                        </View>
                      </CardContent>
                    </Card>
                  ))}
              </ScrollView>
            )}
          </>
        );
      case 'activity':
        return (
          <>
            <Card style={[styles.activityCard, { backgroundColor: colors.card }]}>
              <CardContent>
                <View style={styles.activityItem}>
                  <View style={[styles.activityIconContainer, { backgroundColor: "#3498db15" }]}>
                    <Feather name="search" size={20} color="#3498db" />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={[styles.activityText, { color: colors.text }]}>
                      You identified <Text style={{ fontWeight: "bold" }}>Tulsi</Text> plant
                    </Text>
                    <Text style={[styles.activityTime, { color: colors.textSecondary }]}>2 hours ago</Text>
                  </View>
                </View>

                <View style={styles.activityItem}>
                  <View style={[styles.activityIconContainer, { backgroundColor: "#e74c3c15" }]}>
                    <Feather name="award" size={20} color="#e74c3c" />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={[styles.activityText, { color: colors.text }]}>
                      You earned <Text style={{ fontWeight: "bold" }}>Plant Explorer</Text> badge
                    </Text>
                    <Text style={[styles.activityTime, { color: colors.textSecondary }]}>Yesterday</Text>
                  </View>
                </View>

                <View style={styles.activityItem}>
                  <View style={[styles.activityIconContainer, { backgroundColor: "#2ecc7115" }]}>
                    <Feather name="check-circle" size={20} color="#2ecc71" />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={[styles.activityText, { color: colors.text }]}>
                      You completed <Text style={{ fontWeight: "bold" }}>Ayurveda Basics</Text> quiz
                    </Text>
                    <Text style={[styles.activityTime, { color: colors.textSecondary }]}>3 days ago</Text>
                  </View>
                </View>
                
                <View style={styles.activityItem}>
                  <View style={[styles.activityIconContainer, { backgroundColor: "#9b59b615" }]}>
                    <Feather name="bookmark" size={20} color="#9b59b6" />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={[styles.activityText, { color: colors.text }]}>
                      You saved <Text style={{ fontWeight: "bold" }}>Ashwagandha</Text> to favorites
                    </Text>
                    <Text style={[styles.activityTime, { color: colors.textSecondary }]}>5 days ago</Text>
                  </View>
                </View>
                
                <View style={styles.activityItem}>
                  <View style={[styles.activityIconContainer, { backgroundColor: "#f39c1215" }]}>
                    <Feather name="shopping-bag" size={20} color="#f39c12" />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={[styles.activityText, { color: colors.text }]}>
                      You purchased <Text style={{ fontWeight: "bold" }}>Herbal Tea Kit</Text>
                    </Text>
                    <Text style={[styles.activityTime, { color: colors.textSecondary }]}>1 week ago</Text>
                  </View>
                </View>
              </CardContent>
            </Card>
          </>
        );
      case 'account':
        return (
          <>
            <Card style={[styles.accountCard, { backgroundColor: colors.card }]}>
              <CardContent>
                <TouchableOpacity
                  style={[styles.accountItem, { borderBottomColor: colors.border }]}
                  onPress={() => navigation.navigate("Settings")}
                >
                  <View style={[styles.accountItemIcon, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="user" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.accountItemText, { color: colors.text }]}>Account Settings</Text>
                  <Feather name="chevron-right" size={20} color={colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.accountItem, { borderBottomColor: colors.border }]}
                  onPress={() => navigation.navigate("Marketplace", { screen: "MyOrders" })}
                >
                  <View style={[styles.accountItemIcon, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="shopping-bag" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.accountItemText, { color: colors.text }]}>My Orders</Text>
                  <Feather name="chevron-right" size={20} color={colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.accountItem, { borderBottomColor: colors.border }]}
                  onPress={() => navigateToScreen("SellerDashboard")}
                >
                  <View style={[styles.accountItemIcon, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="shopping-cart" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.accountItemText, { color: colors.text }]}>Seller Dashboard</Text>
                  <Feather name="chevron-right" size={20} color={colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.accountItem, { borderBottomColor: colors.border }]}
                  onPress={() => navigation.navigate("Notifications")}
                >
                  <View style={[styles.accountItemIcon, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="bell" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.accountItemText, { color: colors.text }]}>Notifications</Text>
                  <Feather name="chevron-right" size={20} color={colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.accountItem, { borderBottomColor: colors.border }]}
                  onPress={() => navigation.navigate("HelpSupport")}
                >
                  <View style={[styles.accountItemIcon, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="help-circle" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.accountItemText, { color: colors.text }]}>Help & Support</Text>
                  <Feather name="chevron-right" size={20} color={colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.accountItem}
                  onPress={() => navigation.navigate("AboutArveda")}
                >
                  <View style={[styles.accountItemIcon, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="info" size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.accountItemText, { color: colors.text }]}>About ARVeda</Text>
                  <Feather name="chevron-right" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </CardContent>
            </Card>

            <Button title="Log Out" variant="outline" onPress={handleLogout} style={styles.logoutButton} />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      {/* Compact Header (appears on scroll) */}
      <Animated.View 
        style={[
          styles.compactHeader, 
          { 
            backgroundColor: colors.card,
            opacity: compactHeaderOpacity,
            borderBottomColor: colors.border,
          }
        ]}
      >
        <View style={styles.compactHeaderContent}>
          <Text style={[styles.compactHeaderTitle, { color: colors.text }]}>
            {userProfile?.name || user?.name || "User"}
          </Text>
          <TouchableOpacity 
            style={[styles.settingsButton, { backgroundColor: colors.primary + '20' }]}
            onPress={() => navigation.navigate("Settings")}
          >
            <Feather name="settings" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Animated Header */}
        <Animated.View 
          style={[
            styles.headerContainer,
            {
              opacity: headerOpacity,
              transform: [{ scale: headerScale }],
            }
          ]}
        >
          <LinearGradient
            colors={[colors.primary + '30', colors.background]}
            style={styles.headerGradient}
          >
            <View style={styles.profileHeader}>
              <View style={styles.profileImageContainer}>
                {userProfile?.avatar ? (
                  <Image source={{ uri: userProfile.avatar }} style={styles.profileImage} />
                ) : (
                  <View style={[styles.profileImagePlaceholder, { backgroundColor: colors.primary }]}>
                    <Text style={styles.profileImageText}>
                      {userProfile?.name?.charAt(0) || user?.name?.charAt(0) || "U"}
                    </Text>
                  </View>
                )}

                {!isEditing && (
                  <TouchableOpacity
                    style={[styles.editProfileButton, { backgroundColor: colors.primary }]}
                    onPress={() => setIsEditing(true)}
                  >
                    <Feather name="edit-2" size={16} color="#fff" />
                  </TouchableOpacity>
                )}
              </View>

              {isEditing ? (
                <View style={styles.editForm}>
                  <Input label="Name" value={name} onChangeText={setName} style={styles.input} />

                  <Input label="Bio" value={bio} onChangeText={setBio} multiline numberOfLines={3} style={styles.input} />

                  <View style={styles.editButtons}>
                    <Button
                      title="Cancel"
                      variant="outline"
                      onPress={() => {
                        setIsEditing(false)
                        setName(userProfile?.name || "")
                        setBio(userProfile?.bio || "")
                      }}
                      style={styles.cancelButton}
                    />

                    <Button
                      title="Save"
                      onPress={handleSaveProfile}
                      loading={saving}
                      disabled={saving}
                      style={styles.saveButton}
                    />
                  </View>
                </View>
              ) : (
                <View style={styles.profileInfo}>
                  <Text style={[styles.profileName, { color: colors.text }]}>
                    {userProfile?.name || user?.name || "User"}
                  </Text>

                  <Text style={[styles.profileRole, { color: colors.primary }]}>
                    {userProfile?.role
                      ? userProfile.role.charAt(0).toUpperCase() + userProfile.role.slice(1)
                      : "Explorer"}
                  </Text>

                  {userProfile?.bio && (
                    <Text style={[styles.profileBio, { color: colors.textSecondary }]}>{userProfile.bio}</Text>
                  )}
                </View>
              )}
            </View>

            {/* XP Progress Bar */}
            <View style={styles.xpContainer}>
              <View style={styles.xpLabelContainer}>
                <Text style={[styles.xpLabel, { color: colors.textSecondary }]}>
                  Level {Math.floor((userStats?.xp || 0) / 1000) + 1}
                </Text>
                <Text style={[styles.xpValue, { color: colors.text }]}>
                  {userStats?.xp || 0}/{nextLevelXP} XP
                </Text>
              </View>

              <View style={[styles.xpProgressBackground, { backgroundColor: colors.border }]}>
                <Animated.View
                  style={[
                    styles.xpProgressFill,
                    {
                      backgroundColor: colors.primary,
                      width: xpProgress.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0%", "100%"],
                      }),
                    },
                  ]}
                />
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Tab Navigation */}
        <View style={[styles.tabContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity 
            style={[
              styles.tab, 
              activeTab === 'stats' && [styles.activeTab, { borderBottomColor: colors.primary }]
            ]}
            onPress={() => setActiveTab('stats')}
          >
            <Feather 
              name="bar-chart-2" 
              size={20} 
              color={activeTab === 'stats' ? colors.primary : colors.textSecondary} 
            />
            <Text 
              style={[
                styles.tabText, 
                { color: activeTab === 'stats' ? colors.primary : colors.textSecondary }
              ]}
            >
              Stats
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.tab, 
              activeTab === 'activity' && [styles.activeTab, { borderBottomColor: colors.primary }]
            ]}
            onPress={() => setActiveTab('activity')}
          >
            <Feather 
              name="activity" 
              size={20} 
              color={activeTab === 'activity' ? colors.primary : colors.textSecondary} 
            />
            <Text 
              style={[
                styles.tabText, 
                { color: activeTab === 'activity' ? colors.primary : colors.textSecondary }
              ]}
            >
              Activity
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.tab, 
              activeTab === 'account' && [styles.activeTab, { borderBottomColor: colors.primary }]
            ]}
            onPress={() => setActiveTab('account')}
          >
            <Feather 
              name="user" 
              size={20} 
              color={activeTab === 'account' ? colors.primary : colors.textSecondary} 
            />
            <Text 
              style={[
                styles.tabText, 
                { color: activeTab === 'account' ? colors.primary : colors.textSecondary }
              ]}
            >
              Account
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {renderTabContent()}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  // Compact Header
  compactHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 10,
    borderBottomWidth: 1,
  },
  compactHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: '100%',
    paddingTop: StatusBar.currentHeight || 0,
  },
  compactHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Header
  headerContainer: {
    overflow: 'hidden',
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: 20,
  },
  profileHeader: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  profileImageContainer: {
    alignItems: "center",
    marginBottom: 16,
    position: "relative",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: 'white',
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: 'white',
  },
  profileImageText: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#fff",
  },
  editProfileButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  profileInfo: {
    alignItems: "center",
  },
  profileName: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 16,
    marginBottom: 12,
    fontWeight: "500",
  },
  profileBio: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  // XP Progress
  xpContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  xpLabelContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  xpLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  xpValue: {
    fontSize: 14,
    fontWeight: "bold",
  },
  xpProgressBackground: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  xpProgressFill: {
    height: "100%",
    borderRadius: 4,
  },
  // Edit Form
  editForm: {
    width: "100%",
    paddingHorizontal: 16,
  },
  input: {
    marginBottom: 16,
  },
  editButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    flex: 1,
    marginLeft: 8,
  },
  // Tab Navigation
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  tabContent: {
    paddingHorizontal: 16,
  },
  // Stats Grid
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  statCard: {
    width: (width - 40) / 2,
    marginBottom: 8,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statCardContent: {
    padding: 16,
    alignItems: "center",
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  // Sections
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "500",
  },
  // Achievements
  emptyCard: {
    marginBottom: 24,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  emptyContent: {
    alignItems: "center",
    padding: 24,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 16,
    lineHeight: 20,
  },
  achievementsContainer: {
    paddingBottom: 8,
    marginBottom: 16,
  },
  achievementCard: {
    width: 160,
    marginRight: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  achievementContent: {
    alignItems: "center",
    padding: 16,
  },
  achievementIcon: {
    width: 64,
    height: 64,
    marginBottom: 12,
    borderRadius: 32,
  },
  achievementIconPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  achievementDescription: {
    fontSize: 12,
    textAlign: "center",
    marginBottom: 8,
    lineHeight: 16,
  },
  achievementDate: {
    flexDirection: "row",
    alignItems: "center",
  },
  achievementDateText: {
    fontSize: 10,
    marginLeft: 4,
  },
  // Activity
  activityCard: {
    marginBottom: 24,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  activityInfo: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    marginBottom: 4,
    lineHeight: 20,
  },
  activityTime: {
    fontSize: 12,
  },
  // Account
  accountCard: {
    marginBottom: 24,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  accountItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  accountItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  accountItemText: {
    flex: 1,
    fontSize: 16,
  },
  logoutButton: {
    marginBottom: 16,
  },
});

export default ProfileScreen

// Note: This enhanced version requires the expo-linear-gradient package.
// Install it with: npm install expo-linear-gradient
console.log("Profile screen enhanced with modern UI elements, animations, and tabbed interface");