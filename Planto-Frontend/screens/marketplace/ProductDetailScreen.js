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
  Share,
  Platform,
} from "react-native"
import { useRoute, useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"
import { Card, CardContent } from "../../components/ui/card"
import Button from "../../components/ui/button"
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group"
import apiService from "../../services/apiService"
import { useToast } from "../../components/ui/toast"

const ProductDetailScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { toast } = useToast()
  const { colors } = useTheme()

  const { productId } = route.params

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])

  useEffect(() => {
    fetchProductDetails()
  }, [productId])

  const fetchProductDetails = async () => {
    console.log("Fetching product details for ID:", productId) // Log product ID
    setLoading(true)
    try {
      const response = await apiService.get(`/marketplace/${productId}`)

      if (response.data.success) {
        // Process image URL to ensure it has the full base URL
        const processedProduct = {
          ...response.data.data,
          image: response.data.data.image
            ? response.data.data.image.startsWith("http")
              ? response.data.data.image
              : `${apiService.getImageBaseUrl()}${response.data.data.image}`
            : null,
        }
        console.log("Processed product image URL:", processedProduct.image)

        setProduct(processedProduct)

        // Set default variant if available
        if (processedProduct.variants && processedProduct.variants.length > 0) {
          setSelectedVariant(processedProduct.variants[0])
        }

        // Fetch related products
        fetchRelatedProducts(processedProduct.category)
      }
    } catch (error) {
      console.error("Error fetching product details:", error)
      toast({
        title: "Error",
        description: "Failed to load product details",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchRelatedProducts = async (category) => {
    try {
      const response = await apiService.get("/marketplace", {
        category,
        limit: 4,
      })

      if (response.data.success) {
        // Filter out the current product and process image URLs
        const filtered = response.data.data
          .filter((item) => item._id !== productId)
          .map((product) => ({
            ...product,
            image: product.image
              ? product.image.startsWith("http")
                ? product.image
                : `${apiService.getImageBaseUrl()}${product.image}`
              : null,
          }))

        setRelatedProducts(filtered.slice(0, 3))
      }
    } catch (error) {
      console.error("Error fetching related products:", error)
    }
  }

  const handleShare = async () => {
    if (!product) return

    try {
      await Share.share({
        message: `Check out this amazing product on ARVeda: ${product.name} - ₹${product.price}`,
        title: `ARVeda Product: ${product.name}`,
      })
    } catch (error) {
      console.error("Error sharing product:", error)
    }
  }

  const handleAddToCart = () => {
    if (!product) return

    // Add to cart logic would go here
    // For now, just show a toast
    toast({
      title: "Added to Cart",
      description: `${product.name} (${quantity}) added to your cart`,
      variant: "success",
    })

    // Navigate to cart
    navigation.navigate("Cart", {
      cartItems: [
        {
          product,
          quantity,
          variant: selectedVariant,
        },
      ],
    })
  }

  const handleBuyNow = () => {
    if (!product) return

    // Navigate directly to checkout
    navigation.navigate("Checkout", {
      items: [
        {
          product,
          quantity,
          variant: selectedVariant,
        },
      ],
    })
  }

  const incrementQuantity = () => {
    setQuantity((prev) => prev + 1)
  }

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1)
    }
  }

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading product details...</Text>
      </View>
    )
  }

  if (!product) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={64} color={colors.destructive} />
        <Text style={[styles.errorText, { color: colors.text }]}>Product not found</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} style={styles.errorButton} />
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header with back button */}
      <View style={[styles.topHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Product Details</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          {product.image ? (
            <Image source={{ uri: product.image }} style={styles.productImage} />
          ) : (
            <View style={styles.productImagePlaceholder}>
              <Feather name="box" size={64} color="#fff" />
            </View>
          )}

          <View style={styles.headerOverlay}>
            {product.isNew && (
              <View style={styles.newBadge}>
                <Text style={styles.newBadgeText}>NEW</Text>
              </View>
            )}

            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Feather name="share-2" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.productInfo, { backgroundColor: colors.card }]}>
          <Text style={[styles.productName, { color: colors.text }]}>{product.name}</Text>

          <View style={styles.priceContainer}>
            <Text style={[styles.productPrice, { color: colors.primary }]}>₹{product.price.toFixed(2)}</Text>

            {product.originalPrice && <Text style={styles.originalPrice}>₹{product.originalPrice.toFixed(2)}</Text>}

            {product.discountPercentage && (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>{product.discountPercentage}% OFF</Text>
              </View>
            )}
          </View>

          <View style={styles.ratingContainer}>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Feather
                  key={star}
                  name="star"
                  size={16}
                  color={star <= (product.rating || 0) ? "#f39c12" : "#e0e0e0"}
                  style={styles.star}
                />
              ))}
            </View>
            <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
              {product.rating || 0} ({product.reviewCount || 0} reviews)
            </Text>
          </View>
        </View>

        {product.variants && product.variants.length > 0 && (
          <Card style={[styles.variantsCard, { backgroundColor: colors.card }]}>
            <CardContent>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Variants</Text>

              <RadioGroup
                value={selectedVariant?.id}
                onValueChange={(value) => {
                  const variant = product.variants.find((v) => v.id === value)
                  setSelectedVariant(variant)
                }}
              >
                <View style={styles.variantsContainer}>
                  {product.variants.map((variant) => (
                    <View key={variant.id} style={styles.variantItem}>
                      <RadioGroupItem value={variant.id} id={variant.id} />
                      <Text style={[styles.variantLabel, { color: colors.text }]}>{variant.name}</Text>
                      {variant.price !== product.price && (
                        <Text style={[styles.variantPrice, { color: colors.primary }]}>
                          ₹{variant.price.toFixed(2)}
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              </RadioGroup>
            </CardContent>
          </Card>
        )}

        <Card style={[styles.descriptionCard, { backgroundColor: colors.card }]}>
          <CardContent>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
            <Text style={[styles.descriptionText, { color: colors.text }]}>{product.description}</Text>

            {product.benefits && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Benefits</Text>
                <Text style={[styles.descriptionText, { color: colors.text }]}>{product.benefits}</Text>
              </>
            )}

            {product.ingredients && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Ingredients</Text>
                <Text style={[styles.descriptionText, { color: colors.text }]}>{product.ingredients}</Text>
              </>
            )}

            {product.usage && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>How to Use</Text>
                <Text style={[styles.descriptionText, { color: colors.text }]}>{product.usage}</Text>
              </>
            )}
          </CardContent>
        </Card>

        {relatedProducts.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionHeaderTitle, { color: colors.text }]}>You May Also Like</Text>
              <TouchableOpacity onPress={() => navigation.navigate("Marketplace")}>
                <Text style={[styles.seeAllText, { color: colors.primary }]}>See All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.relatedContainer}>
              {relatedProducts.map((relatedProduct) => (
                <TouchableOpacity
                  key={relatedProduct._id}
                  style={[styles.relatedCard, { backgroundColor: colors.card }]}
                  onPress={() => navigation.navigate("ProductDetail", { productId: relatedProduct._id })}
                >
                  {relatedProduct.image ? (
                    <Image source={{ uri: relatedProduct.image }} style={styles.relatedImage} />
                  ) : (
                    <View style={styles.relatedImagePlaceholder}>
                      <Feather name="box" size={24} color="#fff" />
                    </View>
                  )}

                  <View style={styles.relatedInfo}>
                    <Text style={[styles.relatedName, { color: colors.text }]} numberOfLines={1}>
                      {relatedProduct.name}
                    </Text>
                    <Text style={[styles.relatedPrice, { color: colors.primary }]}>
                      ₹{relatedProduct.price.toFixed(2)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        {/* Extra space at the bottom for the fixed action buttons */}
        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={[styles.bottomActions, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={[styles.quantityButton, { backgroundColor: colors.muted }]}
            onPress={decrementQuantity}
          >
            <Feather name="minus" size={16} color={colors.text} />
          </TouchableOpacity>

          <Text style={[styles.quantityText, { color: colors.text }]}>{quantity}</Text>

          <TouchableOpacity
            style={[styles.quantityButton, { backgroundColor: colors.muted }]}
            onPress={incrementQuantity}
          >
            <Feather name="plus" size={16} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.actionButtons}>
          <Button title="Add to Cart" variant="outline" onPress={handleAddToCart} style={styles.cartButton} />

          <Button title="Buy Now" onPress={handleBuyNow} style={styles.buyButton} />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHeader: {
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
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  headerRight: {
    width: 40,
  },
  contentContainer: {
    paddingBottom: 100, // Space for bottom actions
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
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
    marginTop: 16,
    marginBottom: 24,
  },
  errorButton: {
    minWidth: 120,
  },
  header: {
    position: "relative",
    height: 300,
  },
  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  productImagePlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#95a5a6",
    justifyContent: "center",
    alignItems: "center",
  },
  headerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  newBadge: {
    backgroundColor: "#e74c3c",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  newBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  productInfo: {
    padding: 16,
  },
  productName: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  productPrice: {
    fontSize: 24,
    fontWeight: "bold",
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 16,
    color: "#95a5a6",
    textDecorationLine: "line-through",
    marginRight: 8,
  },
  discountBadge: {
    backgroundColor: "#e74c3c",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  discountText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  stars: {
    flexDirection: "row",
    marginRight: 8,
  },
  star: {
    marginRight: 2,
  },
  ratingText: {
    fontSize: 14,
  },
  variantsCard: {
    margin: 16,
    marginBottom: 8,
  },
  variantsContainer: {
    marginTop: 8,
  },
  variantItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  variantLabel: {
    fontSize: 16,
    marginLeft: 8,
    flex: 1,
  },
  variantPrice: {
    fontSize: 16,
    fontWeight: "bold",
  },
  descriptionCard: {
    margin: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 8,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  sectionHeaderTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "500",
  },
  relatedContainer: {
    paddingLeft: 16,
    marginBottom: 16,
  },
  relatedCard: {
    width: 150,
    borderRadius: 12,
    marginRight: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  relatedImage: {
    width: "100%",
    height: 100,
    resizeMode: "cover",
  },
  relatedImagePlaceholder: {
    width: "100%",
    height: 100,
    backgroundColor: "#95a5a6",
    justifyContent: "center",
    alignItems: "center",
  },
  relatedInfo: {
    padding: 12,
  },
  relatedName: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  relatedPrice: {
    fontSize: 14,
    fontWeight: "bold",
  },
  bottomActions: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    padding: 16,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    fontSize: 16,
    fontWeight: "bold",
    marginHorizontal: 16,
    minWidth: 24,
    textAlign: "center",
  },
  actionButtons: {
    flexDirection: "row",
  },
  cartButton: {
    flex: 1,
    marginRight: 8,
  },
  buyButton: {
    flex: 1,
    marginLeft: 8,
  },
})

export default ProductDetailScreen
