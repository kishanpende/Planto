"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Share, Alert } from "react-native"
import { useRoute, useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"
import { Card, CardContent } from "../../components/ui/card"
import Button from "../../components/ui/button"
import apiService from "../../services/apiService"
import receiptService from "../../services/receiptService"
import { useToast } from "../../components/ui/toast"

const ReceiptScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { toast } = useToast()

  const { orderId, orderNumber } = route.params

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloadingReceipt, setDownloadingReceipt] = useState(false)

  useEffect(() => {
    fetchOrderDetails()
  }, [orderId])

  const fetchOrderDetails = async () => {
    setLoading(true)
    try {
      const response = await apiService.get(`/orders/${orderId}`)

      if (response.data.success) {
        setOrder(response.data.data)
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to load order details",
          variant: "destructive",
        })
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

  const handleShare = async () => {
    if (!order) return

    try {
      await Share.share({
        message: `I just placed an order on ARVeda! Order #${order.orderNumber || orderNumber} for ₹${order.totalPrice.toFixed(2)}`,
        title: "ARVeda Order",
      })
    } catch (error) {
      console.error("Error sharing order:", error)
    }
  }

  const handleDownloadReceipt = async () => {
    if (!order) return

    try {
      setDownloadingReceipt(true)

      // Download receipt
      const fileUri = await receiptService.downloadReceipt(
        orderId,
        `ARVeda_Receipt_${order.orderNumber || orderNumber}.pdf`,
      )

      // Open receipt
      await receiptService.openReceipt(fileUri)

      toast({
        title: "Success",
        description: "Receipt downloaded successfully",
        variant: "success",
      })
    } catch (error) {
      console.error("Error downloading receipt:", error)
      toast({
        title: "Error",
        description: "Failed to download receipt",
        variant: "destructive",
      })
    } finally {
      setDownloadingReceipt(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  }

  const handleTrackOrder = () => {
    // Navigate to order tracking screen (to be implemented)
    Alert.alert("Track Order", "Order tracking will be available soon!", [{ text: "OK" }])
  }

  const handleContinueShopping = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: "MainTabs" }],
    })
  }

  const handleViewAllOrders = () => {
    navigation.navigate("Orders")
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

  // Determine which property names to use based on the order structure
  const orderItems = order.orderItems || order.items || []
  const shippingAddress = order.shippingAddress || order.address || {}
  const itemsPrice = order.itemsPrice || order.subtotal || 0
  const taxPrice = order.taxPrice || 0
  const shippingPrice = order.shippingPrice || 0
  const totalPrice = order.totalPrice || order.total || 0

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Feather name="check" size={48} color="#fff" />
        </View>
        <Text style={styles.successTitle}>Order Placed!</Text>
        <Text style={styles.successMessage}>Your order has been placed successfully</Text>
      </View>

      <Card style={styles.orderCard}>
        <CardContent>
          <View style={styles.orderHeader}>
            <View>
              <Text style={styles.orderNumberLabel}>Order Number</Text>
              <Text style={styles.orderNumber}>{order.orderNumber || orderNumber}</Text>
            </View>

            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Feather name="share-2" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.orderInfo}>
            <View style={styles.orderInfoItem}>
              <Text style={styles.orderInfoLabel}>Order Date</Text>
              <Text style={styles.orderInfoValue}>{formatDate(order.createdAt)}</Text>
            </View>

            <View style={styles.orderInfoItem}>
              <Text style={styles.orderInfoLabel}>Payment Method</Text>
              <Text style={styles.orderInfoValue}>
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : order.paymentMethod === "card"
                    ? "Credit/Debit Card"
                    : "UPI"}
              </Text>
            </View>

            <View style={styles.orderInfoItem}>
              <Text style={styles.orderInfoLabel}>Payment Status</Text>
              <View style={[styles.statusBadge, { backgroundColor: order.isPaid ? "#2ecc71" : "#f39c12" }]}>
                <Text style={styles.statusText}>{order.isPaid ? "PAID" : "PENDING"}</Text>
              </View>
            </View>

            <View style={styles.orderInfoItem}>
              <Text style={styles.orderInfoLabel}>Delivery Address</Text>
              <Text style={styles.orderInfoValue}>
                {shippingAddress.name}, {shippingAddress.street || shippingAddress.address},{shippingAddress.city},{" "}
                {shippingAddress.state} - {shippingAddress.pincode || shippingAddress.postalCode}
              </Text>
            </View>
          </View>
        </CardContent>
      </Card>

      <Text style={styles.sectionTitle}>Order Items</Text>

      <Card style={styles.itemsCard}>
        <CardContent>
          {orderItems.map((item, index) => (
            <View key={index} style={[styles.orderItem, index < orderItems.length - 1 && styles.orderItemBorder]}>
              <View style={styles.orderItemInfo}>
                <Text style={styles.orderItemName}>{item.name || (item.product && item.product.name)}</Text>

                {item.variant && <Text style={styles.orderItemVariant}>{item.variant}</Text>}

                <View style={styles.orderItemPrice}>
                  <Text style={styles.orderItemPriceValue}>₹{item.price.toFixed(2)}</Text>
                  <Text style={styles.orderItemQuantity}>x{item.quantity}</Text>
                </View>
              </View>

              <Text style={styles.orderItemTotal}>₹{(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
        </CardContent>
      </Card>

      <Text style={styles.sectionTitle}>Price Details</Text>

      <Card style={styles.priceCard}>
        <CardContent>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceValue}>₹{itemsPrice.toFixed(2)}</Text>
          </View>

          {taxPrice > 0 && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Tax</Text>
              <Text style={styles.priceValue}>₹{taxPrice.toFixed(2)}</Text>
            </View>
          )}

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Shipping</Text>
            <Text style={styles.priceValue}>{shippingPrice > 0 ? `₹${shippingPrice.toFixed(2)}` : "Free"}</Text>
          </View>

          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{totalPrice.toFixed(2)}</Text>
          </View>
        </CardContent>
      </Card>

      <View style={styles.deliveryInfo}>
        <Feather name="truck" size={24} color={COLORS.primary} style={styles.deliveryIcon} />
        <View>
          <Text style={styles.deliveryTitle}>Estimated Delivery</Text>
          <Text style={styles.deliveryDate}>
            {formatDate(order.estimatedDeliveryTime || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))}
          </Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <Button
          title="Download Receipt"
          onPress={handleDownloadReceipt}
          loading={downloadingReceipt}
          disabled={downloadingReceipt}
          style={styles.receiptButton}
          leftIcon={<Feather name="download" size={18} color="#fff" />}
        />

        <Button
          title="Track Order"
          variant="outline"
          onPress={handleTrackOrder}
          style={styles.trackButton}
          leftIcon={<Feather name="map-pin" size={18} color={COLORS.primary} />}
        />
      </View>

      <View style={styles.actionButtons}>
        <Button title="View All Orders" variant="outline" onPress={handleViewAllOrders} style={styles.ordersButton} />

        <Button title="Continue Shopping" onPress={handleContinueShopping} style={styles.continueButton} />
      </View>

      <View style={styles.supportSection}>
        <Text style={styles.supportTitle}>Need Help?</Text>
        <Text style={styles.supportText}>
          If you have any questions about your order, please contact our customer support.
        </Text>
        <TouchableOpacity
          style={styles.supportButton}
          onPress={() => {
            // Navigate to support screen or open contact options
            Alert.alert("Contact Support", "How would you like to contact us?", [
              {
                text: "Email",
                onPress: () => console.log("Email support"),
              },
              {
                text: "Call",
                onPress: () => console.log("Call support"),
              },
              {
                text: "Cancel",
                style: "cancel",
              },
            ])
          }}
        >
          <Feather name="help-circle" size={16} color={COLORS.primary} style={styles.supportIcon} />
          <Text style={styles.supportButtonText}>Contact Support</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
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
    padding: 24,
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
  successContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#2ecc71",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 8,
  },
  successMessage: {
    fontSize: 16,
    color: "#95a5a6",
    textAlign: "center",
  },
  orderCard: {
    marginBottom: 24,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  orderNumberLabel: {
    fontSize: 14,
    color: "#95a5a6",
    marginBottom: 4,
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(46, 204, 113, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  orderInfo: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 16,
  },
  orderInfoItem: {
    marginBottom: 12,
  },
  orderInfoLabel: {
    fontSize: 14,
    color: "#95a5a6",
    marginBottom: 4,
  },
  orderInfoValue: {
    fontSize: 16,
    color: COLORS.text,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 12,
  },
  itemsCard: {
    marginBottom: 24,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  orderItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  orderItemInfo: {
    flex: 1,
    marginRight: 16,
  },
  orderItemName: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
    marginBottom: 4,
  },
  orderItemVariant: {
    fontSize: 14,
    color: "#95a5a6",
    marginBottom: 4,
  },
  orderItemPrice: {
    flexDirection: "row",
    alignItems: "center",
  },
  orderItemPriceValue: {
    fontSize: 14,
    color: COLORS.text,
  },
  orderItemQuantity: {
    fontSize: 14,
    color: "#95a5a6",
    marginLeft: 8,
  },
  orderItemTotal: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  priceCard: {
    marginBottom: 24,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 16,
    color: COLORS.text,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  deliveryInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(46, 204, 113, 0.1)",
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  deliveryIcon: {
    marginRight: 16,
  },
  deliveryTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 4,
  },
  deliveryDate: {
    fontSize: 14,
    color: COLORS.text,
  },
  actionButtons: {
    flexDirection: "row",
    marginBottom: 16,
  },
  receiptButton: {
    flex: 1,
    marginRight: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  trackButton: {
    flex: 1,
    marginLeft: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  ordersButton: {
    flex: 1,
    marginRight: 8,
  },
  continueButton: {
    flex: 1,
    marginLeft: 8,
  },
  supportSection: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginTop: 8,
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 8,
  },
  supportText: {
    fontSize: 14,
    color: "#95a5a6",
    marginBottom: 16,
    lineHeight: 20,
  },
  supportButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
  },
  supportIcon: {
    marginRight: 8,
  },
  supportButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.primary,
  },
})

export default ReceiptScreen
