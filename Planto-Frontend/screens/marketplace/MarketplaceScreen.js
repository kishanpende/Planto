"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ScrollView,
  Image,
  Alert,
} from "react-native"
import LottieView from "lottie-react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"
import { useToast } from "../../components/ui/toast"
import ProductCard from "../../components/ProductCard"
import apiService from "../../services/apiService"

const MarketplaceScreen = () => {
  const navigation = useNavigation()
  const { toast } = useToast()
  const { colors } = useTheme()

  const [activeTab, setActiveTab] = useState("products") // products or orders

  const [products, setProducts] = useState([])
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [activeCategory, setActiveCategory] = useState("all")
  const [cartItems, setCartItems] = useState([])
  const [error, setError] = useState(null)

  const categories = [
    { id: "all", name: "All" },
    { id: "herbs", name: "Herbs" },
    { id: "oils", name: "Oils" },
    { id: "supplements", name: "Supplements" },
    { id: "teas", name: "Teas" },
    { id: "books", name: "Books" },
  ]

  useEffect(() => {
    fetchProducts()
    fetchFeaturedProducts()
  }, [])

  useEffect(() => {
    filterProducts()
  }, [searchQuery, products, activeCategory])

  const fetchProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiService.get("/marketplace")

      if (response.data.success) {
        // Process image URLs to ensure they have the full base URL
        const processedProducts = (response.data.data || []).map((product) => ({
          ...product,
          image: product.image
            ? product.image.startsWith("http")
              ? product.image
              : `${apiService.getImageBaseUrl()}${product.image}`
            : null,
        }))

        setProducts(processedProducts)
        setFilteredProducts(processedProducts)
      } else {
        setError(response.data.message || "Failed to load products")
        toast({
          title: "Error",
          description: response.data.message || "Failed to load products",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching products:", error)
      setError("Network error. Please check your connection and try again.")
      toast({
        title: "Error",
        description: "Network error. Please check your connection.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchFeaturedProducts = async () => {
    try {
      const response = await apiService.get("/marketplace/featured")

      if (response.data.success) {
        // Process image URLs to ensure they have the full base URL
        const processedProducts = (response.data.data || []).map((product) => ({
          ...product,
          image: product.image
            ? product.image.startsWith("http")
              ? product.image
              : `${apiService.getImageBaseUrl()}${product.image}`
            : null,
        }))

        setFeaturedProducts(processedProducts)
      } else {
        console.warn("Failed to load featured products:", response.data.message)
      }
    } catch (error) {
      console.error("Error fetching featured products:", error)
    }
  }

  const filterProducts = () => {
    if (!products || !Array.isArray(products)) {
      setFilteredProducts([])
      return
    }

    let filtered = products

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (product) => product.name && product.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Apply category filter
    if (activeCategory !== "all") {
      filtered = filtered.filter((product) => product.category === activeCategory)
    }

    setFilteredProducts(filtered)
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([fetchProducts(), fetchFeaturedProducts()])
    setRefreshing(false)
  }

  const addToCart = (product) => {
    // Check if product is already in cart
    const existingItem = cartItems.find((item) => item.product._id === product._id)

    if (existingItem) {
      // Update quantity
      const updatedCart = cartItems.map((item) =>
        item.product._id === product._id ? { ...item, quantity: item.quantity + 1 } : item,
      )
      setCartItems(updatedCart)
    } else {
      // Add new item
      setCartItems([...cartItems, { product, quantity: 1 }])
    }

    toast({
      title: "Added to Cart",
      description: `${product.name} added to your cart`,
      variant: "success",
    })
  }

  const renderProductCard = ({ item }) => (
    <ProductCard
      product={item}
      onPress={() => navigation.navigate("ProductDetail", { productId: item._id })}
      onAddToCart={() => addToCart(item)}
      style={styles.productCard}
      colors={colors}
    />
  )

  const retryConnection = () => {
    Alert.alert("Connection Issue", "Would you like to retry connecting to the server?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Retry",
        onPress: () => {
          fetchProducts()
          fetchFeaturedProducts()
        },
      },
    ])
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
  <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 100 }]}>
    
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <LottieView
        source={{uri: "https://lottie.host/8dda2d9f-301f-4804-8d11-b04805ed4f8a/YDnWMaGRnz.lottie"}}
        autoPlay
        loop
        style={{ width: 40, height: 40 }}
      />
      <Text style={[styles.title, { color: colors.text, marginLeft: 8 }]}>Marketplace</Text>
    </View>

    <TouchableOpacity
      style={[styles.cartButton, { backgroundColor: colors.border }]}
      onPress={() => navigation.navigate("Cart", { cartItems })}
    >
      <Feather name="shopping-cart" size={24} color={colors.text} />
      {cartItems.length > 0 && (
        <View style={[styles.cartBadge, { backgroundColor: colors.primary }]}>
          <Text style={[styles.cartBadgeText, { color: colors.card }]}>{cartItems.length}</Text>
        </View>
      )}
    </TouchableOpacity>
  </View>

      <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
        <View style={[styles.searchInputContainer, { backgroundColor: colors.border }]}>
          <Feather name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search products..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity style={styles.clearButton} onPress={() => setSearchQuery("")}>
              <Feather name="x" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Feather name="wifi-off" size={64} color="#e74c3c" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={retryConnection}>
            <Feather name="refresh-cw" size={20} color="#fff" style={styles.retryIcon} />
            <Text style={styles.retryText}>Retry Connection</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProductCard}
          keyExtractor={(item) => item._id || Math.random().toString()}
          numColumns={2}
          contentContainerStyle={[styles.listContent, { backgroundColor: colors.background }]}
          columnWrapperStyle={styles.columnWrapper}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          ListHeaderComponent={() => (
            <>
              {featuredProducts.length > 0 && (
                <View style={[styles.featuredSection, { backgroundColor: colors.background }]}>
                  {/* <Text style={[styles.sectionTitle, { color: colors.text }]}>Featured Products</Text> */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.featuredContainer}
                  >
                    {/* {featuredProducts.map((product) => (
                      <TouchableOpacity
                        key={product._id || Math.random().toString()}
                        style={[styles.featuredItem, { backgroundColor: colors.card }]}
                        onPress={() => navigation.navigate("ProductDetail", { productId: product._id })}
                      >
                        {product.image ? (
                          <Image source={{ uri: product.image }} style={styles.featuredImage} />
                        ) : (
                          <View style={[styles.featuredImagePlaceholder, { backgroundColor: colors.border }]}>
                            <Feather name="box" size={30} color={colors.textSecondary} />
                          </View>
                        )}
                        <View style={styles.featuredInfo}>
                          <Text style={[styles.featuredName, { color: colors.text }]} numberOfLines={1}>
                            {product.name}
                          </Text>
                          <Text style={[styles.featuredPrice, { color: colors.primary }]}>
                            ₹{product.price ? product.price.toFixed(2) : "0.00"}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))} */}
                  </ScrollView>
                </View>
              )}

              <View style={[styles.categoriesContainer, { backgroundColor: colors.card }]}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.categoriesScrollContent}
                >
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryButton,
                        activeCategory === category.id && styles.activeCategoryButton,
                        { backgroundColor: activeCategory === category.id ? colors.primary : colors.border },
                      ]}
                      onPress={() => setActiveCategory(category.id)}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          activeCategory === category.id && styles.activeCategoryText,
                          { color: activeCategory === category.id ? colors.card : colors.text },
                        ]}
                      >
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={[styles.productsHeader, { backgroundColor: colors.background }]}>
                <Text style={[styles.productsTitle, { color: colors.text }]}>All Products</Text>
                <Text style={[styles.productsCount, { color: colors.textSecondary }]}>
                  {filteredProducts.length} items
                </Text>
              </View>
            </>
          )}
          ListEmptyComponent={
            loading ? (
              <View style={styles.loadingContainer}>
                <Feather name="loader" size={64} color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.text }]}>Loading products...</Text>
              </View>
            ) : (
              <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
                <Feather name="shopping-bag" size={64} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  {searchQuery ? "No products found matching your search" : "No products available"}
                </Text>
              </View>
            )
          }
        />
      )}

      {cartItems.length > 0 && (
        <TouchableOpacity
          style={[styles.checkoutButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate("Cart", { cartItems })}
        >
          <Text style={[styles.checkoutText, { color: colors.card }]}>
            View Cart ({cartItems.reduce((total, item) => total + item.quantity, 0)} items)
          </Text>
          <Feather name="arrow-right" size={20} color={colors.card} />
        </TouchableOpacity>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 56,
    paddingBottom: 2,
    paddingHorizontal: 16,
    borderBottomWidth: 0,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  cartButton: {
    position: "relative",
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  searchContainer: {
    padding: 16,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
  },
  clearButton: {
    padding: 8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
    marginVertical: 20,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3498db",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryIcon: {
    marginRight: 8,
  },
  retryText: {
    color: "#fff",
    fontWeight: "bold",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  featuredSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  featuredContainer: {
    paddingLeft: 16,
    paddingRight: 8,
  },
  featuredItem: {
    width: 160,
    marginRight: 8,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featuredImage: {
    width: "100%",
    height: 120,
    resizeMode: "cover",
  },
  featuredImagePlaceholder: {
    width: "100%",
    height: 120,
    justifyContent: "center",
    alignItems: "center",
  },
  featuredInfo: {
    padding: 12,
  },
  featuredName: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  featuredPrice: {
    fontSize: 14,
    fontWeight: "bold",
  },
  categoriesContainer: {
    paddingVertical: 12,
    marginBottom: 16,
  },
  categoriesScrollContent: {
    paddingHorizontal: 16,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  activeCategoryButton: {},
  categoryText: {
    fontSize: 14,
  },
  activeCategoryText: {
    fontWeight: "500",
  },
  productsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  productsTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  productsCount: {
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 80, // Extra space for checkout button
  },
  columnWrapper: {
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  productCard: {
    width: "48%",
    marginBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    marginTop: 48,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 16,
  },
  checkoutButton: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  checkoutText: {
    fontSize: 16,
    fontWeight: "bold",
  },
})

export default MarketplaceScreen
