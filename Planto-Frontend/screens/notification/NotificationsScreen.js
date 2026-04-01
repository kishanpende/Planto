"use client"

import { useEffect, useState } from "react"
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
} from "react-native"
import { useAuth } from "../../context/AuthContext"
import apiService from "../../services/apiService"
import { Feather } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../../context/ThemeContext"

const NotificationsScreen = () => {
  const { token } = useAuth()
  const navigation = useNavigation()
  const { colors } = useTheme()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchNotifications()
  }, [token])

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await apiService.getNotifications();
      setNotifications(data?.data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Show error message to user
      Alert.alert(
        'Error',
        'Unable to load notifications. Please try again later.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => {
    // Determine notification type and icon
    let iconName = "bell"
    let iconColor = colors?.primary || "#4CAF50"

    if (item.type === "order") {
      iconName = "shopping-bag"
      iconColor = "#FF9800"
    } else if (item.type === "message") {
      iconName = "message-circle"
      iconColor = "#2196F3"
    } else if (item.type === "alert") {
      iconName = "alert-circle"
      iconColor = "#F44336"
    }

    return (
        <TouchableOpacity
          style={[styles.notificationItem, { backgroundColor: colors?.card || "#ffffff" }]}
          onPress={() => {
            // Change from reset to simple navigation
            navigation.navigate('NotificationDetail', { 
              notification: item 
            });
          }}
        >
        <View style={[styles.iconContainer, { backgroundColor: `${iconColor}15` }]}>
          <Feather name={iconName} size={22} color={iconColor} />
        </View>
        <View style={styles.contentContainer}>
          <Text style={[styles.title, { color: colors?.text || "#2c3e50" }]}>{item.title || "No Title"}</Text>
          <Text style={[styles.message, { color: colors?.textSecondary || "#34495e" }]}>
            {item.message || "No Message"}
          </Text>
          <Text style={[styles.date, { color: colors?.textTertiary || "#7f8c8d" }]}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <Feather name="more-vertical" size={18} color={colors?.textSecondary || "#7f8c8d"} />
        </TouchableOpacity>
      </TouchableOpacity>
    )
  }

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Feather name="bell-off" size={60} color={colors?.textSecondary || "#7f8c8d"} />
      <Text style={[styles.emptyStateTitle, { color: colors?.text || "#2c3e50" }]}>No Notifications</Text>
      <Text style={[styles.emptyStateMessage, { color: colors?.textSecondary || "#7f8c8d" }]}>
        You don't have any notifications yet. We'll notify you when something important happens.
      </Text>
    </View>
  )

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors?.background || "#f0f4f8" }]}>
      <StatusBar barStyle={colors?.statusBar || "dark-content"} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors?.card || "#ffffff" }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color={colors?.text || "#2c3e50"} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors?.text || "#2c3e50" }]}>Notifications</Text>
        <TouchableOpacity style={styles.headerAction} onPress={() => fetchNotifications()}>
          <Feather name="refresh-cw" size={20} color={colors?.primary || "#4CAF50"} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors?.primary || "#4CAF50"} />
          <Text style={[styles.loadingText, { color: colors?.textSecondary || "#7f8c8d" }]}>
            Loading notifications...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Feather name="alert-circle" size={50} color={colors?.error || "#e74c3c"} />
          <Text style={[styles.errorText, { color: colors?.error || "#e74c3c" }]}>Error: {error}</Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors?.primary || "#4CAF50" }]}
            onPress={fetchNotifications}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item._id || item.id || Math.random().toString()}
          renderItem={renderItem}
          contentContainerStyle={[styles.listContainer, notifications.length === 0 && styles.emptyListContainer]}
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
          refreshing={loading}
          onRefresh={fetchNotifications}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f4f8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 46,
    borderBottomWidth: 0,
    borderBottomColor: "rgba(0,0,0,0.05)",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  headerAction: {
    padding: 8,
    borderRadius: 20,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  contentContainer: {
    flex: 1,
  },
  title: {
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    marginBottom: 6,
  },
  date: {
    fontSize: 12,
    fontStyle: "italic",
  },
  moreButton: {
    padding: 8,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  errorText: {
    marginTop: 12,
    fontSize: 16,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateMessage: {
    fontSize: 14,
    textAlign: "center",
    maxWidth: "80%",
  },
})

export default NotificationsScreen
