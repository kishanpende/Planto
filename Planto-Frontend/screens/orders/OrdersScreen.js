"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"
import { Card, CardContent } from "../../components/ui/card"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"

const OrdersScreen = () => {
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
      const response = await apiService.get("/orders/myorders")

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
        description: "Failed to load orders",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const onRefresh = () => {
    setRefreshing(true)
    fetchOrders()
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "#2ecc71"
      case "shipped":
        return "#3498db"
      case "processing":
        return "#f39c12"
      case "cancelled":
        return "#e74c3c"
      default:
        return "#95a5a6"
    }
  }

  const renderOrderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate("Receipt", { orderId: item._id, orderNumber: item.orderNumber })}
    >
      <Card style={styles.orderCard}>
        <CardContent>
          <View style={styles.orderHeader}>
            <View>
              <Text style={styles.orderNumberLabel}>Order #{item.orderNumber}</Text>
              <Text style={styles.orderDate}>{formatDate(item.createdAt)}</Text>
            </View>

            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "15" }]}>
              <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.orderDetails}>
            <View style={styles.orderInfo}>
              <Text style={styles.infoLabel}>Items</Text>
              <Text style={styles.infoValue}>{item.orderItems.length}</Text>
            </View>

            <View style={styles.orderInfo}>
              <Text style={styles.infoLabel}>Total</Text>
              <Text style={styles.infoValue}>₹{item.totalPrice.toFixed(2)}</Text>
            </View>

            <View style={styles.orderInfo}>
              <Text style={styles.infoLabel}>Payment</Text>
              <Text style={styles.infoValue}>
                {item.paymentMethod === "cod" ? "COD" : item.paymentMethod.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.orderFooter}>
            <Text style={styles.deliveryText}>
              {item.status === "delivered"
                ? "Delivered on " + formatDate(item.deliveredAt || item.updatedAt)
                : "Expected delivery by " + formatDate(item.estimatedDeliveryTime)}
            </Text>

            <Feather name="chevron-right" size={20} color="#95a5a6" />
          </View>
        </CardContent>
      </Card>
    </TouchableOpacity>
  )

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading your orders...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Orders</Text>
      </View>

      <FlatList
        data={orders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="shopping-bag" size={64} color="#95a5a6" />
            <Text style={styles.emptyText}>You haven't placed any orders yet</Text>
            <TouchableOpacity style={styles.shopButton} onPress={() => navigation.navigate("Marketplace")}>
              <Text style={styles.shopButtonText}>Start Shopping</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  )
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
    borderBottomColor: COLORS.border,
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
    padding: 24,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.text,
    marginTop: 16,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  orderCard: {
    marginBottom: 16,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  orderNumberLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: "#95a5a6",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  orderDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 12,
  },
  orderInfo: {
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 12,
    color: "#95a5a6",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.text,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deliveryText: {
    fontSize: 14,
    color: COLORS.text,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    marginTop: 32,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 24,
    textAlign: "center",
  },
  shopButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
})

export default OrdersScreen
