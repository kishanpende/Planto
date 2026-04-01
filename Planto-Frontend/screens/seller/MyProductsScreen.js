"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"
import { Card, CardContent } from "../../components/ui/card"
import Button from "../../components/ui/button"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"

const MyProductsScreen = () => {
  const navigation = useNavigation()
  const { toast } = useToast()
  const { colors, toggleTheme, theme } = useTheme()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    fetchProducts()

    // Refresh products when screen is focused
    const unsubscribe = navigation.addListener("focus", () => {
      fetchProducts()
    })

    return unsubscribe
  }, [navigation])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await apiService.get("/marketplace/seller/products")

      if (response.data.success) {
        setProducts(response.data.data)
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to load products",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching products:", error)
      toast({
        title: "Error",
        description: "Network error. Please check your connection.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    fetchProducts()
  }

  const handleAddProduct = () => {
    navigation.navigate("AddEditProduct")
  }

  const handleEditProduct = (product) => {
    navigation.navigate("AddEditProduct", { product })
  }

  const handleDeleteProduct = (productId) => {
    Alert.alert("Delete Product", "Are you sure you want to delete this product? This action cannot be undone.", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setDeleting(productId)
            const response = await apiService.delete(`/marketplace/seller/products/${productId}`)

            if (response.data.success) {
              setProducts(products.filter((product) => product._id !== productId))
              toast({
                title: "Success",
                description: "Product deleted successfully",
                variant: "success",
              })
            } else {
              toast({
                title: "Error",
                description: response.data.message || "Failed to delete product",
                variant: "destructive",
              })
            }
          } catch (error) {
            console.error("Error deleting product:", error)
            toast({
              title: "Error",
              description: "Network error. Please check your connection.",
              variant: "destructive",
            })
          } finally {
            setDeleting(null)
          }
        },
      },
    ])
  }

  const renderProductItem = ({ item }) => {
    const baseUrl = apiService.getImageBaseUrl().replace(/\/+$/, "")
    const imageUrl = item.image ? baseUrl + item.image : null

    return (
      <Card style={styles.productCard}>
        <CardContent style={styles.productCardContent}>
          <View style={styles.productImageContainer}>
            {imageUrl ? (
              <Image
                source={{
                  uri: imageUrl,
                }}
                style={styles.productImage}
              />
            ) : (
              <View style={styles.productImagePlaceholder}>
                <Feather name="image" size={24} color={colors.textSecondary} />
              </View>
            )}
          </View>

          <View style={styles.productInfo}>
            <Text style={[styles.productName, { color: colors.text }]} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={[styles.productPrice, { color: colors.primary }]}>₹{item.price.toFixed(2)}</Text>
            <Text style={[styles.productCategory, { color: colors.textSecondary }]}>{item.category}</Text>
            <Text style={[styles.productStock, { color: colors.textSecondary }]}>
              Stock: <Text style={{ fontWeight: "bold" }}>{item.stock}</Text>
            </Text>
          </View>

          <View style={styles.productActions}>
            <TouchableOpacity style={styles.actionButton} onPress={() => handleEditProduct(item)}>
              <Feather name="edit" size={18} color={colors.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleDeleteProduct(item._id)}
              disabled={deleting === item._id}
            >
              {deleting === item._id ? (
                <ActivityIndicator size="small" color={colors.error} />
              ) : (
                <Feather name="trash-2" size={18} color={colors.error} />
              )}
            </TouchableOpacity>
          </View>
        </CardContent>
      </Card>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, paddingTop: 66, paddingBottom: 16 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>My Products</Text>
        {/* <TouchableOpacity onPress={toggleTheme} style={styles.themeToggleButton}>
          <Feather name={theme === "light" ? "moon" : "sun"} size={24} color={colors.text} />
        </TouchableOpacity> */}
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading products...</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProductItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.productsList}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[colors.primary]} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="package" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.text }]}>No products found</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                Add your first product to start selling on the marketplace.
              </Text>
<Button
  title="Add Product"
  onPress={handleAddProduct}
  style={styles.emptyButton}
  icon="plus"
/>
            </View>
          }
        />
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
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  backButton: {
    paddingRight: 16,
  },
  themeToggleButton: {
    paddingLeft: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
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
  productsList: {
    padding: 16,
  },
  productCard: {
    marginBottom: 16,
  },
  productCardContent: {
    flexDirection: "row",
    padding: 12,
  },
  productImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: "hidden",
    marginRight: 12,
  },
  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  productImagePlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  productInfo: {
    flex: 1,
    justifyContent: "center",
  },
  productName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 14,
    marginBottom: 4,
  },
  productStock: {
    fontSize: 14,
  },
  productActions: {
    justifyContent: "space-around",
    paddingLeft: 12,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    marginTop: 48,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
  },
  emptyButton: {
    minWidth: 150,
  },
})

export default MyProductsScreen
