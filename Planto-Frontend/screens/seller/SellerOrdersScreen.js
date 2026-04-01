"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"
import { Card, CardContent } from "../../components/ui/card"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"

const SellerOrdersScreen = () => {
  const navigation = useNavigation()
  const { toast } = useToast()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const response = await apiService.get("/marketplace/seller/orders")

      if (response.data.success) {
        setOrders(response.data.data)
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
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    fetchOrders()
  }

  const handleViewOrder = (order) => {
    navigation.navigate("OrderDetails", { order, isSeller: true })
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const renderOrderItem = ({ item }) => (
    <Card style={styles.orderCard}>
      <TouchableOpacity onPress={() => handleViewOrder(item)}>
        <CardContent>
          <View style={styles.orderHeader}>
            <View>
              <Text style={styles.orderNumber}>Order #{item.orderNumber}</Text>
              <Text style={styles.orderDate}>{formatDate(item.createdAt)}</Text>
            </View>
            <View style={[styles.orderStatus, { backgroundColor: getStatusColor(item.status) + "15" }]}>
              <Text style={[styles.orderStatusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
            </View>
          </View>

          <View style={styles.customerInfo}>
            <Feather name="user" size={16} color={COLORS.textSecondary} style={styles.customerIcon} />
            <Text style={styles.customerName}>{item.user ? item.user.name : "Customer"}</Text>
          </View>

          <View style={styles.orderItems}>
            {item.orderItems.slice(0, 2).map((orderItem, index) => (
              <View key={index} style={styles.orderItem}>
                <Text style={styles.orderItemName} numberOfLines={1}>
                  {orderItem.name || (orderItem.product ? orderItem.product.name : "Product")}
                </Text>
                <Text style={styles.orderItemQuantity}>x{orderItem.quantity}</Text>
                <Text style={styles.orderItemPrice}>₹{(orderItem.price * orderItem.quantity).toFixed(2)}</Text>
              </View>
            ))}

            {item.orderItems.length > 2 && (
              <Text style={styles.moreItems}>+{item.orderItems.length - 2} more items</Text>
            )}
          </View>

          <View style={styles.orderFooter}>
            <Text style={styles.orderTotal}>Total: ₹{item.totalPrice.toFixed(2)}</Text>
            <Feather name="chevron-right" size={20} color={COLORS.textSecondary} />
          </View>
        </CardContent>
      </TouchableOpacity>
    </Card>
  )

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Orders</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.ordersList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="shopping-bag" size={64} color="#95a5a6" />
              <Text style={styles.emptyText}>No orders found</Text>
              <Text style={styles.emptySubtext}>
                When customers purchase your products, their orders will appear here.
              </Text>
            </View>
          }
        />
      )}
    </View>
  )
}

// Helper function to get status color
const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case "completed":
    case "delivered":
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
  header: {
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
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
  ordersList: {
    padding: 16,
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
  customerInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  customerIcon: {
    marginRight: 8,
  },
  customerName: {
    fontSize: 14,
    color: COLORS.text,
  },
  orderItems: {
    marginBottom: 12,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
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
  moreItems: {
    fontSize: 14,
    color: COLORS.primary,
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
    color: COLORS.text,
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
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
})

export default SellerOrdersScreen
