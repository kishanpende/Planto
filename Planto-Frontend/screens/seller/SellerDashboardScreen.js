"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, useColorScheme } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"
import { Card, CardContent } from "../../components/ui/card"
import Button from "../../components/ui/button"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"

const SellerDashboardScreen = () => {
  const navigation = useNavigation()
  const { toast } = useToast()
  const colorScheme = useColorScheme()
  const isDarkMode = colorScheme === "dark"

  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalSales: 0,
    totalRevenue: 0,
    recentOrders: [],
  })

  useEffect(() => {
    fetchSellerStats()
  }, [])

  const fetchSellerStats = async () => {
    try {
      setLoading(true)
      const response = await apiService.get("/marketplace/seller/stats")

      if (response.data.success) {
        setStats(response.data.data)
      }
    } catch (error) {
      console.error("Error fetching seller stats:", error)
      toast({
        title: "Error",
        description: "Failed to load seller dashboard",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleViewProducts = () => {
    navigation.navigate("MyProducts")
  }

  const handleAddProduct = () => {
    navigation.navigate("AddEditProduct")
  }

  const handleViewOrders = () => {
    navigation.navigate("SellerOrders")
  }

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: isDarkMode ? "#1a1a1a" : COLORS.background }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={[styles.loadingText, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>Loading seller dashboard...</Text>
      </View>
    )
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDarkMode ? "#1a1a1a" : COLORS.background }]} contentContainerStyle={styles.contentContainer}>
      {/* <View style={[styles.header, { backgroundColor: isDarkMode ? "#2a2a2a" : COLORS.card }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={isDarkMode ? "#ffffff" : COLORS.text} />
        </TouchableOpacity>
       
      </View> */}

      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <CardContent style={styles.statCardContent}>
            <View style={[styles.statIconContainer, { backgroundColor: (isDarkMode ? COLORS.primary : COLORS.primary) + "15" }]}>
              <Feather name="package" size={24} color={isDarkMode ? COLORS.primary : COLORS.primary} />
            </View>
            <Text style={[styles.statValue, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>{stats.totalProducts}</Text>
            <Text style={[styles.statLabel, { color: isDarkMode ? "#cccccc" : "#666666" }]}>Products</Text>
          </CardContent>
        </Card>

        <Card style={styles.statCard}>
          <CardContent style={styles.statCardContent}>
            <View style={[styles.statIconContainer, { backgroundColor: "#2ecc7115" }]}>
              <Feather name="shopping-bag" size={24} color="#2ecc71" />
            </View>
            <Text style={[styles.statValue, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>{stats.totalSales}</Text>
            <Text style={[styles.statLabel, { color: isDarkMode ? "#cccccc" : "#666666" }]}>Sales</Text>
          </CardContent>
        </Card>

        <Card style={styles.statCard}>
          <CardContent style={styles.statCardContent}>
            <View style={[styles.statIconContainer, { backgroundColor: "#3498db15" }]}>
              <Feather name="dollar-sign" size={24} color="#3498db" />
            </View>
            <Text style={[styles.statValue, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>₹{stats.totalRevenue.toFixed(2)}</Text>
            <Text style={[styles.statLabel, { color: isDarkMode ? "#cccccc" : "#666666" }]}>Revenue</Text>
          </CardContent>
        </Card>
      </View>

      <View style={styles.actionButtons}>
        <Button title="View My Products" onPress={handleViewProducts} style={styles.actionButton} />

        <Button title="Add New Product" onPress={handleAddProduct} style={styles.actionButton} />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>Recent Orders</Text>
        <TouchableOpacity onPress={handleViewOrders}>
          <Text style={[styles.seeAllText, { color: COLORS.primary }]}>See All</Text>
        </TouchableOpacity>
      </View>

      {stats.recentOrders.length === 0 ? (
        <Card style={styles.emptyCard}>
          <CardContent style={styles.emptyContent}>
            <Feather name="shopping-bag" size={48} color="#95a5a6" />
            <Text style={[styles.emptyText, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>No orders yet</Text>
            <Text style={[styles.emptySubtext, { color: isDarkMode ? "#cccccc" : "#666666", textAlign: "center" }]}>
              When customers purchase your products, their orders will appear here.
            </Text>
          </CardContent>
        </Card>
      ) : (
        stats.recentOrders.map((order) => (
          <Card key={order._id} style={styles.orderCard}>
            <CardContent>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={[styles.orderNumber, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>Order #{order.orderNumber}</Text>
                  <Text style={[styles.orderDate, { color: isDarkMode ? "#cccccc" : "#666666" }]}>{new Date(order.createdAt).toLocaleDateString()}</Text>
                </View>
                <View style={[styles.orderStatus, { backgroundColor: getStatusColor(order.status) + "15" }]}>
                  <Text style={[styles.orderStatusText, { color: getStatusColor(order.status) }]}>{order.status}</Text>
                </View>
              </View>

              <View style={styles.orderItems}>
                {order.items.map((item) => (
                  <View key={item._id} style={styles.orderItem}>
                    <Text style={[styles.orderItemName, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>{item.product.name}</Text>
                    <Text style={[styles.orderItemQuantity, { color: isDarkMode ? "#cccccc" : "#666666" }]}>x{item.quantity}</Text>
                    <Text style={[styles.orderItemPrice, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>₹{(item.price * item.quantity).toFixed(2)}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.orderFooter}>
                <Text style={[styles.orderTotal, { color: isDarkMode ? "#ffffff" : COLORS.text }]}>Total: ₹{order.total.toFixed(2)}</Text>
                <Button
                  title="View Details"
                  variant="outline"
                  onPress={() => navigation.navigate("OrderDetails", { orderId: order._id })}
                  style={styles.orderButton}
                />
              </View>
            </CardContent>
          </Card>
        ))
      )}
    </ScrollView>
  )

}

// Helper function to get status color
const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
    case "completed":
      return "#2ecc71"
    case "processing":
      return "#3498db"
    case "shipped":
      return "#9b59b6"
    case "cancelled":
      return "#e74c3c"
    default:
      return "#95a5a6"
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 0,
    backgroundColor: "transparent",
  },
  backButton: {
    marginRight: 12,
    padding: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    flex: 1,
    color: COLORS.text,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  statCardContent: {
    alignItems: "center",
    padding: 16,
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
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: "500",
  },
  emptyCard: {
    marginBottom: 16,
  },
  emptyContent: {
    alignItems: "center",
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  orderCard: {
    marginBottom: 16,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  orderDate: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  orderStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  orderStatusText: {
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  orderItems: {
    marginBottom: 12,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  orderItemName: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  orderItemQuantity: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginHorizontal: 8,
  },
  orderItemPrice: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.text,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  orderButton: {
    height: 36,
  },
})

export default SellerDashboardScreen
