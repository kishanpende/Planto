"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from "react-native"
import { useRoute, useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"
import { Card, CardContent } from "../../components/ui/card"
import Button from "../../components/ui/button"
import { useToast } from "../../components/ui/toast"
import { useAuth } from "../../context/AuthContext"
import apiService from "../../services/apiService"

const CheckoutScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { toast } = useToast()
  const { user } = useAuth()

  const { items = [] } = route.params || {}

  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [addresses, setAddresses] = useState([])
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState("cod") // cod = Cash on Delivery, online = Online Payment
  const [subtotal, setSubtotal] = useState(0)
  const [shippingFee, setShippingFee] = useState(50) // Default shipping fee
  const [tax, setTax] = useState(0)
  const [total, setTotal] = useState(0)
  const [note, setNote] = useState("")

  useEffect(() => {
    // Calculate total
    const itemsSubtotal = items.reduce(
      (sum, item) => sum + (item.variant?.price || item.product.price) * item.quantity,
      0,
    )
    setSubtotal(itemsSubtotal)

    // Free shipping for orders over ₹500
    const shipping = itemsSubtotal >= 500 ? 0 : 50
    setShippingFee(shipping)

    // 5% tax
    const calculatedTax = Math.round(itemsSubtotal * 0.05)
    setTax(calculatedTax)

    // Total amount
    setTotal(itemsSubtotal + shipping + calculatedTax)

    // Fetch user addresses
    fetchAddresses()
  }, [items])

  const fetchAddresses = async () => {
    setLoading(true)
    try {
      const response = await apiService.get("/users/addresses")

      if (response.data.success) {
        setAddresses(response.data.data)

        // Set first address as selected by default if available
        if (response.data.data.length > 0) {
          setSelectedAddress(response.data.data[0])
        }
      } else {
        toast({
          title: "Error",
          description: "Failed to load addresses",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching addresses:", error)
      // Create a default address if none exist
      if (user) {
        const defaultAddress = {
          id: "default",
          name: user.name,
          phone: user.phone || "9876543210",
          street: "123 Main Street",
          city: "Mumbai",
          state: "Maharashtra",
          zipCode: "400001",
          isDefault: true,
        }
        setAddresses([defaultAddress])
        setSelectedAddress(defaultAddress)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleAddAddress = () => {
    navigation.navigate("AddAddress", {
      onAddressAdded: (newAddress) => {
        setAddresses([...addresses, newAddress])
        setSelectedAddress(newAddress)
      },
    })
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast({
        title: "Address Required",
        description: "Please select or add a delivery address",
        variant: "destructive",
      })
      return
    }

    try {
      setProcessing(true)

      // Prepare order data
      const orderData = {
        items: items.map((item) => ({
          product: item.product._id,
          variant: item.variant?.id,
          quantity: item.quantity,
          price: item.variant?.price || item.product.price,
        })),
        shippingAddress: selectedAddress,
        paymentMethod,
        subtotal,
        shippingFee,
        tax,
        total,
        note,
      }

      // Send order to API
      const response = await apiService.post("/orders", orderData)

      if (response.data.success) {
        // Clear cart
        // This would typically be handled by your cart state management

        // Show success message
        toast({
          title: "Order Placed",
          description: "Your order has been successfully placed!",
          variant: "success",
        })

        // Navigate to order confirmation
        navigation.navigate("OrderConfirmation", {
          order: response.data.data,
        })
      } else {
        throw new Error(response.data.message || "Failed to place order")
      }
    } catch (error) {
      console.error("Error placing order:", error)
      Alert.alert("Order Failed", "There was a problem placing your order. Please try again.", [{ text: "OK" }])
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading checkout...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Delivery Address Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>

          {addresses.length === 0 ? (
            <Card style={styles.noAddressCard}>
              <CardContent style={styles.noAddressContent}>
                <Feather name="map-pin" size={48} color={COLORS.textSecondary} />
                <Text style={styles.noAddressText}>No addresses found</Text>
                <Button title="Add New Address" onPress={handleAddAddress} style={styles.addAddressButton} />
              </CardContent>
            </Card>
          ) : (
            <>
              {addresses.map((address) => (
                <TouchableOpacity
                  key={address.id}
                  style={[styles.addressCard, selectedAddress?.id === address.id && styles.selectedAddressCard]}
                  onPress={() => setSelectedAddress(address)}
                >
                  <View style={styles.addressHeader}>
                    <View style={styles.addressNameContainer}>
                      <Text style={styles.addressName}>{address.name}</Text>
                      {address.isDefault && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultBadgeText}>Default</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.radioButton}>
                      {selectedAddress?.id === address.id && <View style={styles.radioButtonInner} />}
                    </View>
                  </View>

                  <Text style={styles.addressPhone}>{address.phone}</Text>
                  <Text style={styles.addressDetails}>
                    {address.street}, {address.city}, {address.state} {address.zipCode}
                  </Text>
                </TouchableOpacity>
              ))}

              <Button title="Add New Address" onPress={handleAddAddress} variant="outline" style={styles.addButton} />
            </>
          )}
        </View>

        {/* Order Summary Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>

          <Card style={styles.orderSummaryCard}>
            <CardContent>
              <Text style={styles.summaryTitle}>Items ({items.length})</Text>

              {items.map((item, index) => (
                <View key={index} style={styles.orderItem}>
                  <View style={styles.orderItemInfo}>
                    <Text style={styles.orderItemName}>{item.product.name}</Text>
                    {item.variant && <Text style={styles.orderItemVariant}>{item.variant.name}</Text>}
                    <Text style={styles.orderItemQuantity}>Qty: {item.quantity}</Text>
                  </View>
                  <Text style={styles.orderItemPrice}>
                    ₹{((item.variant?.price || item.product.price) * item.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}

              <View style={styles.divider} />

              <View style={styles.priceSummary}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Subtotal</Text>
                  <Text style={styles.priceValue}>₹{subtotal.toFixed(2)}</Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Shipping Fee</Text>
                  <Text style={styles.priceValue}>{shippingFee === 0 ? "Free" : `₹${shippingFee.toFixed(2)}`}</Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Tax (5%)</Text>
                  <Text style={styles.priceValue}>₹{tax.toFixed(2)}</Text>
                </View>
                <View style={[styles.priceRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Payment Method Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>

          <View style={styles.paymentOptions}>
            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === "cod" && styles.selectedPaymentOption]}
              onPress={() => setPaymentMethod("cod")}
            >
              <View style={styles.paymentOptionContent}>
                <Feather name="dollar-sign" size={24} color={paymentMethod === "cod" ? COLORS.primary : COLORS.text} />
                <View style={styles.paymentOptionInfo}>
                  <Text style={styles.paymentOptionTitle}>Cash on Delivery</Text>
                  <Text style={styles.paymentOptionDescription}>Pay when you receive your order</Text>
                </View>
              </View>
              <View style={styles.radioButton}>
                {paymentMethod === "cod" && <View style={styles.radioButtonInner} />}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === "online" && styles.selectedPaymentOption]}
              onPress={() => setPaymentMethod("online")}
            >
              <View style={styles.paymentOptionContent}>
                <Feather
                  name="credit-card"
                  size={24}
                  color={paymentMethod === "online" ? COLORS.primary : COLORS.text}
                />
                <View style={styles.paymentOptionInfo}>
                  <Text style={styles.paymentOptionTitle}>Online Payment</Text>
                  <Text style={styles.paymentOptionDescription}>Pay securely with UPI, cards, or wallets</Text>
                </View>
              </View>
              <View style={styles.radioButton}>
                {paymentMethod === "online" && <View style={styles.radioButtonInner} />}
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Note Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Note (Optional)</Text>

          <TextInput
            style={styles.noteInput}
            placeholder="Add any special instructions or delivery notes..."
            placeholderTextColor={COLORS.textSecondary}
            multiline
            numberOfLines={3}
            value={note}
            onChangeText={setNote}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerSummary}>
          <Text style={styles.footerTotal}>Total:</Text>
          <Text style={styles.footerTotalAmount}>₹{total.toFixed(2)}</Text>
        </View>
        <Button
          title={processing ? "Processing..." : "Place Order"}
          onPress={handlePlaceOrder}
          disabled={processing || !selectedAddress}
          style={styles.placeOrderButton}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 46,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  placeholder: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.text,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 16,
  },
  noAddressCard: {
    marginBottom: 16,
  },
  noAddressContent: {
    alignItems: "center",
    padding: 24,
  },
  noAddressText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginVertical: 12,
  },
  addAddressButton: {
    marginTop: 8,
  },
  addressCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.05)",
  },
  selectedAddressCard: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + "10",
  },
  addressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  addressNameContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  addressName: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginRight: 8,
  },
  defaultBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  defaultBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  addressPhone: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  addressDetails: {
    fontSize: 14,
    color: COLORS.text,
  },
  addButton: {
    marginTop: 8,
  },
  orderSummaryCard: {
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 12,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  orderItemInfo: {
    flex: 1,
  },
  orderItemName: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.text,
  },
  orderItemVariant: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  orderItemQuantity: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  orderItemPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    marginVertical: 16,
  },
  priceSummary: {
    marginTop: 8,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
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
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
    paddingTop: 12,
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
  paymentOptions: {
    marginBottom: 16,
  },
  paymentOption: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.05)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectedPaymentOption: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + "10",
  },
  paymentOptionContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  paymentOptionInfo: {
    marginLeft: 16,
    flex: 1,
  },
  paymentOptionTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
    marginBottom: 4,
  },
  paymentOptionDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  noteInput: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
    color: COLORS.text,
    height: 100,
    textAlignVertical: "top",
  },
  footer: {
    backgroundColor: "#fff",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  footerSummary: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  footerTotal: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginRight: 8,
  },
  footerTotalAmount: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  placeOrderButton: {
    width: "100%",
  },
})

export default CheckoutScreen
