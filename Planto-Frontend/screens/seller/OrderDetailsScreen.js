"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from "react-native"
import { useRoute, useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"
import { Card, CardContent } from "../../components/ui/card"
import Button from "../../components/ui/button"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"
import { useAuth } from "../../context/AuthContext"

const OrderDetailsScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { toast } = useToast()
  const { user } = useAuth()

  const { orderId, isSellerView = user?.role === "seller" } = route.params

  const [loading, setLoading] = useState(true)
  const [order, setOrder] = useState(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    fetchOrderDetails()
  }, [orderId])

  const fetchOrderDetails = async () => {
    try {
      setLoading(true)

      let response
      if (isSellerView) {
        // Seller view - get order from seller endpoint
        response = await apiService.get(`/marketplace/seller/orders/${orderId}`)
      } else {
        // Customer view - get order from customer endpoint
        response = await apiService.get(`/orders/${orderId}`)
      }

      if (response.data.success) {
        setOrder(response.data.data)
      }
    } catch (error) {
      console.error("Error fetching order details:", error)
      toast({
        title: "Error",
        description: "Failed to load order details",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (newStatus) => {
    try {
      setUpdatingStatus(true)

      const response = await apiService.put(`/marketplace/seller/orders/${orderId}`, {
        status: newStatus,
      })

      if (response.data.success) {
        toast({
          title: "Status Updated",
          description: `Order status updated to ${newStatus}`,
          variant: "success",
        })

        // Update local state
        setOrder({
          ...order,
          status: newStatus,
        })

        // Send notification to customer
        try {
          await apiService.post("/notifications/send", {
            userId: order.user._id,
            title: "Order Status Updated",
            message: `Your order #${order.orderNumber} has been ${newStatus}`,
            type: "order",
            data: {
              orderId: order._id,
            },
          })
        } catch (notifError) {
          console.error("Error sending notification:", notifError)
        }
      }
    } catch (error) {
      console.error("Error updating order status:", error)
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      })
    } finally {
      setUpdatingStatus(false)
    }
  }

  const confirmStatusUpdate = (newStatus) => {
    Alert.alert(
      "Update Order Status",
      `Are you sure you want to mark this order as ${newStatus}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Update",
          onPress: () => handleUpdateStatus(newStatus),
        },
      ],
      { cancelable: true },
    )
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading order details...</Text>
      </View>
    )
  }

  if (!order) {
    return (
      <View style={styles.errorContainer}>
        <Feather name="alert-circle" size={64} color="#e74c3c" />
        <Text style={styles.errorText}>Order not found</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} style={styles.errorButton} />
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Order Details</Text>
        <View style={styles.placeholder} />
      </View>

      <Card style={styles.orderInfoCard}>
        <CardContent>
          <View style={styles.orderHeader}>
            <View>
              <Text style={styles.orderNumber}>Order #{order.orderNumber}</Text>
              <Text style={styles.orderDate}>{new Date(order.createdAt).toLocaleDateString()}</Text>
            </View>
            <View style={[styles.orderStatus, { backgroundColor: getStatusColor(order.status) + "15" }]}>
              <Text style={[styles.orderStatusText, { color: getStatusColor(order.status) }]}>{order.status}</Text>
            </View>
          </View>

          {isSellerView && (
            <View style={styles.customerInfo}>
              <Text style={styles.sectionTitle}>Customer Information</Text>
              <Text style={styles.customerName}>{order.user.name}</Text>
              <Text style={styles.customerEmail}>{order.user.email}</Text>
            </View>
          )}

          <View style={styles.shippingInfo}>
            <Text style={styles.sectionTitle}>Shipping Address</Text>
            <Text style={styles.addressName}>{order.shippingAddress.name}</Text>
            <Text style={styles.addressDetails}>
              {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.zipCode}
            </Text>
            <Text style={styles.addressPhone}>{order.shippingAddress.phone}</Text>
          </View>

          <View style={styles.paymentInfo}>
            <Text style={styles.sectionTitle}>Payment Information</Text>
            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Method:</Text>
              <Text style={styles.paymentValue}>
                {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}
              </Text>
            </View>
            <View style={styles.paymentRow}>
              <Text style={styles.paymentLabel}>Status:</Text>
              <Text style={[styles.paymentStatus, { color: order.isPaid ? "#2ecc71" : "#e74c3c" }]}>
                {order.isPaid ? "Paid" : "Pending"}
              </Text>
            </View>
          </View>
        </CardContent>
      </Card>

      <Card style={styles.itemsCard}>
        <CardContent>
          <Text style={styles.sectionTitle}>Order Items</Text>

          {order.items.map((item) => (
            <View key={item._id} style={styles.orderItem}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.product.name}</Text>
                {item.variant && <Text style={styles.itemVariant}>{item.variant.name}</Text>}
              </View>
              <View style={styles.itemPriceInfo}>
                <Text style={styles.itemQuantity}>x{item.quantity}</Text>
                <Text style={styles.itemPrice}>₹{(item.price * item.quantity).toFixed(2)}</Text>
              </View>
            </View>
          ))}

          <View style={styles.priceBreakdown}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Subtotal</Text>
              <Text style={styles.priceValue}>₹{order.subtotal.toFixed(2)}</Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Shipping Fee</Text>
              <Text style={styles.priceValue}>
                {order.shippingFee === 0 ? "Free" : `₹${order.shippingFee.toFixed(2)}`}
              </Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Tax</Text>
              <Text style={styles.priceValue}>₹{order.tax.toFixed(2)}</Text>
            </View>

            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₹{order.total.toFixed(2)}</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* Order Timeline */}
      <Card style={styles.timelineCard}>
        <CardContent>
          <Text style={styles.sectionTitle}>Order Timeline</Text>

          <View style={styles.timeline}>
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, styles.timelineDotActive]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Order Placed</Text>
                <Text style={styles.timelineDate}>
                  {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                </Text>
              </View>
            </View>

            <View style={styles.timelineConnector} />

            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, order.status !== "pending" && styles.timelineDotActive]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Processing</Text>
                {order.status !== "pending" && order.statusUpdates?.processing && (
                  <Text style={styles.timelineDate}>
                    {new Date(order.statusUpdates.processing).toLocaleDateString()}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.timelineConnector} />

            <View style={styles.timelineItem}>
              <View
                style={[
                  styles.timelineDot,
                  (order.status === "shipped" || order.status === "delivered") && styles.timelineDotActive,
                ]}
              />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Shipped</Text>
                {(order.status === "shipped" || order.status === "delivered") && order.statusUpdates?.shipped && (
                  <Text style={styles.timelineDate}>{new Date(order.statusUpdates.shipped).toLocaleDateString()}</Text>
                )}
              </View>
            </View>

            <View style={styles.timelineConnector} />

            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, order.status === "delivered" && styles.timelineDotActive]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Delivered</Text>
                {order.status === "delivered" && order.statusUpdates?.delivered && (
                  <Text style={styles.timelineDate}>
                    {new Date(order.statusUpdates.delivered).toLocaleDateString()}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* Seller Actions */}
      {isSellerView && (
        <Card style={styles.actionsCard}>
          <CardContent>
            <Text style={styles.sectionTitle}>Update Order Status</Text>

            <View style={styles.statusButtons}>
              <Button
                title="Processing"
                onPress={() => confirmStatusUpdate("processing")}
                disabled={updatingStatus || order.status !== "pending"}
                style={[styles.statusButton, order.status === "processing" && styles.activeStatusButton]}
                variant={order.status === "processing" ? "default" : "outline"}
              />

              <Button
                title="Shipped"
                onPress={() => confirmStatusUpdate("shipped")}
                disabled={updatingStatus || (order.status !== "processing" && order.status !== "shipped")}
                style={[styles.statusButton, order.status === "shipped" && styles.activeStatusButton]}
                variant={order.status === "shipped" ? "default" : "outline"}
              />

              <Button
                title="Delivered"
                onPress={() => confirmStatusUpdate("delivered")}
                disabled={updatingStatus || (order.status !== "shipped" && order.status !== "delivered")}
                style={[styles.statusButton, order.status === "delivered" && styles.activeStatusButton]}
                variant={order.status === "delivered" ? "default" : "outline"}
              />

              <Button
                title="Cancel Order"
                onPress={() => confirmStatusUpdate("cancelled")}
                disabled={updatingStatus || order.status === "delivered" || order.status === "cancelled"}
                style={[styles.statusButton, order.status === "cancelled" && styles.cancelledStatusButton]}
                variant={order.status === "cancelled" ? "destructive" : "outline"}
              />
            </View>

            {updatingStatus && (
              <View style={styles.updatingContainer}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.updatingText}>Updating order status...</Text>
              </View>
            )}
          </CardContent>
        </Card>
      )}
    </ScrollView>
  )
}

// Helper function to get status color
const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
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
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  errorText: {
    fontSize: 18,
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 24,
  },
  errorButton: {
    minWidth: 120,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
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
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },
  placeholder: {
    width: 40,
  },
  orderInfoCard: {
    marginBottom: 16,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 12,
  },
  customerInfo: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  customerName: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
    marginBottom: 4,
  },
  customerEmail: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  shippingInfo: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  addressName: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
    marginBottom: 4,
  },
  addressDetails: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 4,
  },
  addressPhone: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  paymentInfo: {
    marginBottom: 8,
  },
  paymentRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  paymentLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    width: 80,
  },
  paymentValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: "500",
  },
  paymentStatus: {
    fontSize: 14,
    fontWeight: "bold",
  },
  itemsCard: {
    marginBottom: 16,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 4,
  },
  itemVariant: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  itemPriceInfo: {
    alignItems: "flex-end",
  },
  itemQuantity: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
  },
  priceBreakdown: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  priceValue: {
    fontSize: 14,
    color: COLORS.text,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.1)",
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  timelineCard: {
    marginBottom: 16,
  },
  timeline: {
    marginTop: 8,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#e0e0e0",
    marginRight: 12,
    marginTop: 4,
  },
  timelineDotActive: {
    backgroundColor: COLORS.primary,
  },
  timelineContent: {
    flex: 1,
    paddingVertical: 4,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
    marginBottom: 4,
  },
  timelineDate: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  timelineConnector: {
    width: 2,
    height: 24,
    backgroundColor: "#e0e0e0",
    marginLeft: 7,
    marginVertical: 4,
  },
  actionsCard: {
    marginBottom: 16,
  },
  statusButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 8,
  },
  statusButton: {
    width: "48%",
    marginBottom: 12,
  },
  activeStatusButton: {
    backgroundColor: COLORS.primary,
  },
  cancelledStatusButton: {
    backgroundColor: "#e74c3c",
  },
  updatingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  updatingText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 8,
  },
})

export default OrderDetailsScreen
