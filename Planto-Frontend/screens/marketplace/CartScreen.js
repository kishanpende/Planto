"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Platform,
} from "react-native"
import { useRoute, useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"
import { Card, CardContent } from "../../components/ui/card"
import Button from "../../components/ui/button"
import { useToast } from "../../components/ui/toast"

const CartScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { toast } = useToast()
  const { colors } = useTheme()

  // Get cart items from route params or use empty array
  const initialCartItems = route.params?.cartItems || []

  const [cartItems, setCartItems] = useState(initialCartItems)
  const [loading, setLoading] = useState(false)
  const [couponCode, setCouponCode] = useState("")
  const [couponApplied, setCouponApplied] = useState(false)
  const [discountAmount, setDiscountAmount] = useState(0)

  useEffect(() => {
    // Update cart items if route params change
    if (route.params?.cartItems) {
      setCartItems(route.params.cartItems)
    }
  }, [route.params?.cartItems])

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.variant ? item.variant.price : item.product.price
      return total + price * item.quantity
    }, 0)
  }

  const calculateTotal = () => {
    const subtotal = calculateSubtotal()
    return subtotal - discountAmount
  }

  const handleQuantityChange = (index, newQuantity) => {
    if (newQuantity < 1) return

    const updatedItems = [...cartItems]
    updatedItems[index].quantity = newQuantity
    setCartItems(updatedItems)
  }

  const handleRemoveItem = (index) => {
    const updatedItems = [...cartItems]
    updatedItems.splice(index, 1)
    setCartItems(updatedItems)

    toast({
      title: "Item Removed",
      description: "Item removed from cart",
      variant: "default",
    })
  }

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return

    setLoading(true)

    // Simulate API call
    setTimeout(() => {
      if (couponCode.toUpperCase() === "WELCOME10") {
        const subtotal = calculateSubtotal()
        const discount = subtotal * 0.1 // 10% discount
        setDiscountAmount(discount)
        setCouponApplied(true)

        toast({
          title: "Coupon Applied",
          description: "10% discount applied to your order",
          variant: "success",
        })
      } else {
        toast({
          title: "Invalid Coupon",
          description: "The coupon code you entered is invalid",
          variant: "destructive",
        })
      }

      setLoading(false)
    }, 1000)
  }

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to your cart before checkout",
        variant: "destructive",
      })
      return
    }

    navigation.navigate("Checkout", {
      items: cartItems,
      subtotal: calculateSubtotal(),
      discount: discountAmount,
      total: calculateTotal(),
    })
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header with back button */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Shopping Cart</Text>
          <Text style={[styles.itemCount, { color: colors.textSecondary }]}>
            {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="shopping-cart" size={64} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.text }]}>Your cart is empty</Text>
          <Button
            title="Browse Products"
            onPress={() => navigation.navigate("Marketplace")}
            style={styles.browseButton}
          />
        </View>
      ) : (
        <>
          <ScrollView style={styles.itemsContainer} contentContainerStyle={styles.itemsContent}>
            {cartItems.map((item, index) => (
              <Card key={`${item.product._id}-${index}`} style={[styles.itemCard, { backgroundColor: colors.card }]}>
                <CardContent style={styles.itemContent}>
                  {item.product.image ? (
                    <Image source={{ uri: item.product.image }} style={styles.itemImage} />
                  ) : (
                    <View style={styles.itemImagePlaceholder}>
                      <Feather name="box" size={24} color="#fff" />
                    </View>
                  )}

                  <View style={styles.itemDetails}>
                    <Text style={[styles.itemName, { color: colors.text }]}>{item.product.name}</Text>

                    {item.variant && (
                      <Text style={[styles.itemVariant, { color: colors.textSecondary }]}>{item.variant.name}</Text>
                    )}

                    <Text style={[styles.itemPrice, { color: colors.primary }]}>
                      ₹{(item.variant ? item.variant.price : item.product.price).toFixed(2)}
                    </Text>

                    <View style={styles.quantityContainer}>
                      <TouchableOpacity
                        style={[styles.quantityButton, { backgroundColor: colors.muted }]}
                        onPress={() => handleQuantityChange(index, item.quantity - 1)}
                      >
                        <Feather name="minus" size={16} color={colors.text} />
                      </TouchableOpacity>

                      <Text style={[styles.quantityText, { color: colors.text }]}>{item.quantity}</Text>

                      <TouchableOpacity
                        style={[styles.quantityButton, { backgroundColor: colors.muted }]}
                        onPress={() => handleQuantityChange(index, item.quantity + 1)}
                      >
                        <Feather name="plus" size={16} color={colors.text} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.removeButton} onPress={() => handleRemoveItem(index)}>
                    <Feather name="trash-2" size={20} color={colors.destructive} />
                  </TouchableOpacity>
                </CardContent>
              </Card>
            ))}

            <Card style={[styles.couponCard, { backgroundColor: colors.card }]}>
              <CardContent style={styles.couponContent}>
                <View style={styles.couponInputContainer}>
                  <TextInput
                    style={[
                      styles.couponInput,
                      {
                        borderColor: colors.border,
                        color: colors.text,
                        backgroundColor: colors.background,
                      },
                    ]}
                    placeholder="Enter coupon code"
                    placeholderTextColor={colors.textSecondary}
                    value={couponCode}
                    onChangeText={setCouponCode}
                    editable={!couponApplied}
                  />

                  {loading ? (
                    <ActivityIndicator size="small" color={colors.primary} style={styles.couponButton} />
                  ) : (
                    <Button
                      title={couponApplied ? "Applied" : "Apply"}
                      variant={couponApplied ? "outline" : "default"}
                      onPress={handleApplyCoupon}
                      disabled={couponApplied || !couponCode.trim()}
                      style={styles.couponButton}
                    />
                  )}
                </View>

                {couponApplied && (
                  <View style={styles.appliedCoupon}>
                    <Feather name="check-circle" size={16} color={colors.success || "#4CAF50"} />
                    <Text style={[styles.appliedCouponText, { color: colors.success || "#4CAF50" }]}>
                      10% discount applied
                    </Text>
                  </View>
                )}
              </CardContent>
            </Card>
          </ScrollView>

          <Card style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            <CardContent>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text }]}>Subtotal</Text>
                <Text style={[styles.summaryValue, { color: colors.text }]}>₹{calculateSubtotal().toFixed(2)}</Text>
              </View>

              {discountAmount > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.text }]}>Discount</Text>
                  <Text style={[styles.summaryValue, styles.discountValue, { color: colors.success || "#4CAF50" }]}>
                    -₹{discountAmount.toFixed(2)}
                  </Text>
                </View>
              )}

              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text }]}>Shipping</Text>
                <Text style={[styles.summaryValue, { color: colors.text }]}>Free</Text>
              </View>

              <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
                <Text style={[styles.totalValue, { color: colors.primary }]}>₹{calculateTotal().toFixed(2)}</Text>
              </View>

              <Button title="Proceed to Checkout" onPress={handleCheckout} style={styles.checkoutButton} />
            </CardContent>
          </Card>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 50 : 46,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  itemCount: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyText: {
    fontSize: 18,
    marginTop: 16,
    marginBottom: 24,
  },
  browseButton: {
    minWidth: 200,
  },
  itemsContainer: {
    flex: 1,
  },
  itemsContent: {
    padding: 16,
  },
  itemCard: {
    marginBottom: 12,
  },
  itemContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
  },
  itemImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#95a5a6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  itemVariant: {
    fontSize: 14,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    fontSize: 14,
    fontWeight: "bold",
    marginHorizontal: 12,
    minWidth: 20,
    textAlign: "center",
  },
  removeButton: {
    padding: 8,
  },
  couponCard: {
    marginBottom: 16,
  },
  couponContent: {
    padding: 16,
  },
  couponInputContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  couponInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 12,
    marginRight: 12,
  },
  couponButton: {
    height: 40,
  },
  appliedCoupon: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  appliedCouponText: {
    fontSize: 14,
    marginLeft: 8,
  },
  summaryCard: {
    margin: 16,
    marginTop: 0,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 16,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  discountValue: {
    color: "#4CAF50",
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "bold",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
  },
  checkoutButton: {
    marginTop: 8,
  },
})

export default CartScreen
