import { View, Text, StyleSheet, ScrollView } from "react-native"
import { useRoute, useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"
import Button from "../../components/ui/button"
import LottieView from "lottie-react-native"

const OrderConfirmationScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()

  const { order } = route.params

  const handleViewOrders = () => {
    navigation.navigate("MyOrders")
  }

  const handleContinueShopping = () => {
    navigation.navigate("MarketplaceHome")
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.successContainer}>
        <View style={styles.animationContainer}>
          <LottieView
            source={{ uri: "https://lottie.host/71f7e055-b740-4180-bef7-96f7f1220c64/ms7wO2F0ba.lottie" }}
            autoPlay
            loop={false}
            style={styles.animation}
          />
        </View>

        <Text style={styles.successTitle}>Order Placed Successfully!</Text>
        <Text style={styles.successMessage}>
          Thank you for your order. We've received your order and will begin processing it soon.
        </Text>

        <View style={styles.orderInfoCard}>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Order Number:</Text>
            <Text style={styles.orderInfoValue}>{order.orderNumber}</Text>
          </View>

          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Date:</Text>
            <Text style={styles.orderInfoValue}>{new Date(order.createdAt).toLocaleDateString()}</Text>
          </View>

          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Payment Method:</Text>
            <Text style={styles.orderInfoValue}>
              {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}
            </Text>
          </View>

          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Total Amount:</Text>
            <Text style={styles.orderInfoValue}>₹{order.total.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.trackingInfo}>
        <Text style={styles.trackingTitle}>What's Next?</Text>

        <View style={styles.trackingSteps}>
          <View style={styles.trackingStep}>
            <View style={[styles.stepIcon, styles.stepIconActive]}>
              <Feather name="check" size={16} color="#fff" />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Order Placed</Text>
              <Text style={styles.stepDescription}>Your order has been placed successfully</Text>
            </View>
          </View>

          <View style={styles.stepConnector} />

          <View style={styles.trackingStep}>
            <View style={styles.stepIcon}>
              <Feather name="package" size={16} color="#95a5a6" />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Processing</Text>
              <Text style={styles.stepDescription}>Seller is processing your order</Text>
            </View>
          </View>

          <View style={styles.stepConnector} />

          <View style={styles.trackingStep}>
            <View style={styles.stepIcon}>
              <Feather name="truck" size={16} color="#95a5a6" />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Shipped</Text>
              <Text style={styles.stepDescription}>Your order has been shipped</Text>
            </View>
          </View>

          <View style={styles.stepConnector} />

          <View style={styles.trackingStep}>
            <View style={styles.stepIcon}>
              <Feather name="home" size={16} color="#95a5a6" />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Delivered</Text>
              <Text style={styles.stepDescription}>Your order has been delivered</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <Button title="View My Orders" onPress={handleViewOrders} style={styles.viewOrdersButton} />

        <Button
          title="Continue Shopping"
          variant="outline"
          onPress={handleContinueShopping}
          style={styles.continueButton}
        />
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
  successContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  animationContainer: {
    width: 200,
    height: 200,
    marginBottom: 16,
  },
  animation: {
    width: "100%",
    height: "100%",
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 8,
    textAlign: "center",
  },
  successMessage: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 24,
  },
  orderInfoCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  orderInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  orderInfoLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  orderInfoValue: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.text,
  },
  trackingInfo: {
    marginBottom: 32,
  },
  trackingTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 16,
  },
  trackingSteps: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  trackingStep: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  stepIconActive: {
    backgroundColor: COLORS.primary,
  },
  stepContent: {
    flex: 1,
    paddingVertical: 4,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  stepConnector: {
    width: 2,
    height: 24,
    backgroundColor: "#f0f0f0",
    marginLeft: 15,
    marginVertical: 4,
  },
  actionButtons: {
    marginTop: 16,
  },
  viewOrdersButton: {
    marginBottom: 12,
  },
  continueButton: {
    backgroundColor: "transparent",
  },
})

export default OrderConfirmationScreen
