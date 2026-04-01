import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native"
import { Feather } from "@expo/vector-icons"

const ProductCard = ({ product, onPress, onAddToCart, style, colors }) => {
  if (!product) return null

  return (
    <TouchableOpacity
      style={[styles.container, style, { backgroundColor: colors ? colors.card : "#fff" }]}
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        {product.image ? (
          <Image source={{ uri: product.image }} style={styles.image} />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: colors ? colors.border : "#eee" }]}>
            <Feather name="box" size={24} color={colors ? colors.textSecondary : "#999"} />
          </View>
        )}

        {product.isNew && (
          <View style={[styles.badge, { backgroundColor: colors ? colors.primary : "#3498db" }]}>
            <Text style={[styles.badgeText, { color: "#fff" }]}>NEW</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={[styles.name, { color: colors ? colors.text : "#000" }]} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.priceContainer}>
          <Text style={[styles.price, { color: colors ? colors.primary : "#3498db" }]}>
            ₹{product.price ? product.price.toFixed(2) : "0.00"}
          </Text>

          {product.originalPrice && (
            <Text style={[styles.originalPrice, { color: colors ? colors.textSecondary : "#999" }]}>
              ₹{product.originalPrice.toFixed(2)}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors ? colors.primary : "#3498db" }]}
          onPress={() => onAddToCart(product)}
        >
          <Feather name="plus" size={18} color="#fff" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  imageContainer: {
    position: "relative",
    height: 160,
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  content: {
    padding: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
    minHeight: 40,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 14,
    textDecorationLine: "line-through",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 4,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
    marginLeft: 4,
  },
})

export default ProductCard
