import { View, Text, StyleSheet, Image } from "react-native"
import { Card, CardContent } from "../ui/card"
import { COLORS } from "../../config"

const OrderSummary = ({ items, subtotal, shippingFee, tax, total }) => {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Order Summary</Text>

      <Card style={styles.orderSummaryCard}>
        <CardContent>
          {/* Order Items */}
          <View style={styles.orderItems}>
            {items.map((item, index) => (
              <View key={index} style={styles.orderItem}>
                <View style={styles.productInfo}>
                  {item.product.image ? (
                    <Image source={{ uri: item.product.image }} style={styles.productImage} />
                  ) : (
                    <View style={styles.productImagePlaceholder} />
                  )}
                  <View style={styles.productDetails}>
                    <Text style={styles.productName} numberOfLines={1}>
                      {item.product.name}
                    </Text>
                    {item.variant && <Text style={styles.productVariant}>{item.variant.name}</Text>}
                    <Text style={styles.productQuantity}>Qty: {item.quantity}</Text>
                  </View>
                </View>
                <Text style={styles.productPrice}>₹{(item.product.price * item.quantity).toFixed(2)}</Text>
              </View>
            ))}
          </View>

          {/* Price Breakdown */}
          <View style={styles.priceBreakdown}>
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
  )
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 16,
  },
  orderSummaryCard: {
    marginBottom: 16,
  },
  orderItems: {
    marginBottom: 16,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  productInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  productImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  productImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    marginRight: 12,
  },
  productDetails: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.text,
    marginBottom: 4,
  },
  productVariant: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  productQuantity: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.text,
  },
  priceBreakdown: {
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
    borderTopColor: "rgba(0, 0, 0, 0.05)",
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.primary,
  },
})

export default OrderSummary
