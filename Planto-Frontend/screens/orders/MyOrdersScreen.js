"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useToast } from "../../components/ui/toast"
import { Card, CardContent } from "../../components/ui/card"
import apiService from "../../services/apiService"
import { useTheme } from "../../context/ThemeContext"

const MyOrdersScreen = () => {
  const navigation = useNavigation()
  const { toast } = useToast()
  const { colors } = useTheme()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState("all") // all, ongoing, completed

  useEffect(() => {
    fetchOrders()
  }, [activeTab])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const response = await apiService.get("/orders/myorders")

      if (response.data.success) {
        // Filter orders locally based on activeTab
        let filteredOrders = response.data.data
        if (activeTab === "ongoing") {
          filteredOrders = filteredOrders.filter((order) =>
            ["pending", "processing", "shipped"].includes(order.status),
          )
        } else if (activeTab === "completed") {
          filteredOrders = filteredOrders.filter((order) =>
            ["delivered", "cancelled"].includes(order.status),
          )
        }
        setOrders(filteredOrders)
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to load orders",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching orders:", error)
      toast({
        title: "Error",
        description: "Network error. Please check your connection.",
        variant: "destructive",
      })

      // Create mock data for demo
      createMockOrders()
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const createMockOrders = () => {
    const mockOrders = [
      {
        _id: "order1",
        orderNumber: "ARV10001",
        status: "processing",
        items: [
          { product: { name: "Organic Tulsi Powder" }, quantity: 2, price: 250 },
          { product: { name: "Neem Extract" }, quantity: 1, price: 350 },
        ],
        total: 850,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      },
      {
        _id: "order2",
        orderNumber: "ARV10002",
        status: "shipped",
        items: [{ product: { name: "Herbal Tea Bundle" }, quantity: 1, price: 450 }],
        total: 450,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
      },
      {
        _id: "order3",
        orderNumber: "ARV10003",
        status: "delivered",
        items: [
          { product: { name: "Ayurvedic Face Cream" }, quantity: 1, price: 350 },
          { product: { name: "Herbal Shampoo" }, quantity: 2, price: 280 },
        ],
        total: 910,
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
      },
    ]

    if (activeTab === "ongoing") {
      setOrders(mockOrders.filter((order) => ["pending", "processing", "shipped"].includes(order.status)))
    } else if (activeTab === "completed") {
      setOrders(mockOrders.filter((order) => ["delivered", "cancelled"].includes(order.status)))
    } else {
      setOrders(mockOrders)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    fetchOrders()
  }

  const handleViewOrder = (order) => {
    navigation.navigate("OrderDetails", { orderId: order._id })
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#ffc107" // Yellow
      case "processing":
        return "#3498db" // Blue
      case "shipped":
        return "#9b59b6" // Purple
      case "delivered":
        return "#2ecc71" // Green
      case "cancelled":
        return "#e74c3c" // Red
      default:
        return "#95a5a6" // Gray
    }
  }

  const renderOrderItem = ({ item }) => (
    <Card style={[styles.orderCard, { backgroundColor: colors.card }]}>
      <TouchableOpacity onPress={() => handleViewOrder(item)}>
        <CardContent>
          <View style={styles.orderHeader}>
            <View>
              <Text style={[styles.orderNumber, { color: colors.text }]}>Order #{item.orderNumber}</Text>
              <Text style={[styles.orderDate, { color: colors.textSecondary }]}>{formatDate(item.createdAt)}</Text>
            </View>
            <View style={[styles.orderStatus, { backgroundColor: getStatusColor(item.status) + "15" }]}>
              <Text style={[styles.orderStatusText, { color: getStatusColor(item.status) }]}>
                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
              </Text>
            </View>
          </View>

          <View style={styles.orderItems}>
            {item.items.slice(0, 2).map((orderItem, index) => (
              <View key={index} style={styles.orderItem}>
                <Text style={[styles.orderItemName, { color: colors.text }]} numberOfLines={1}>
                  {orderItem.product.name}
                </Text>
                <Text style={[styles.orderItemQuantity, { color: colors.textSecondary }]}>x{orderItem.quantity}</Text>
                <Text style={[styles.orderItemPrice, { color: colors.text }]}>₹{(orderItem.price * orderItem.quantity).toFixed(2)}</Text>
              </View>
            ))}

            {item.items.length > 2 && <Text style={[styles.moreItems, { color: colors.primary }]}>+{item.items.length - 2} more items</Text>}
          </View>

          <View style={styles.orderFooter}>
            <Text style={[styles.orderTotal, { color: colors.text }]}>Total: ₹{item.total.toFixed(2)}</Text>
            <Feather name="chevron-right" size={20} color={colors.textSecondary} />
          </View>
        </CardContent>
      </TouchableOpacity>
    </Card>
  )

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate("Profile")}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>My Orders</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={[styles.tabs, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "all" && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab("all")}
        >
          <Text style={[styles.tabText, activeTab === "all" && { color: "#fff" }]}>All</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "ongoing" && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab("ongoing")}
        >
          <Text style={[styles.tabText, activeTab === "ongoing" && { color: "#fff" }]}>Ongoing</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "completed" && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab("completed")}
        >
          <Text style={[styles.tabText, activeTab === "completed" && { color: "#fff" }]}>Completed</Text>
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading orders...</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={[styles.ordersList, { paddingTop: 40, paddingBottom: 20 }]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[colors.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="shopping-bag" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.text }]}>No orders found</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>When you place orders, they will appear here</Text>
            </View>
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 0,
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
  },
  placeholder: {
    width: 40,
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  tabText: {
    fontSize: 14,
    color:"#fff",
    fontWeight: "500",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  ordersList: {
    padding: 16,
  },
  orderCard: {
    marginBottom: 16,
    elevation: 0,
    shadowOpacity: 0,
    shadowColor: "transparent",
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
  },
  orderDate: {
    fontSize: 14,
  },
  orderStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  orderStatusText: {
    fontSize: 12,
    fontWeight: "bold",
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
  },
  orderItemQuantity: {
    fontSize: 14,
    marginHorizontal: 8,
  },
  orderItemPrice: {
    fontSize: 14,
    fontWeight: "500",
  },
  moreItems: {
    fontSize: 14,
    fontStyle: "italic",
    paddingVertical: 8,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: "bold",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    marginTop: 48,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: "center",
  },
})

export default MyOrdersScreen
