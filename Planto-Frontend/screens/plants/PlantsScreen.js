"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Platform,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../../context/ThemeContext"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"

const PlantsScreen = () => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { toast } = useToast()

  const [plants, setPlants] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const [refreshing, setRefreshing] = useState(false)

  const categories = [
    { id: "all", name: "All Plants" },
    { id: "medicinal", name: "Medicinal" },
    { id: "culinary", name: "Culinary" },
    { id: "aromatic", name: "Aromatic" },
    { id: "rare", name: "Rare" },
  ]

  useEffect(() => {
    fetchPlants()
  }, [activeCategory])

  const fetchPlants = async () => {
    setLoading(true)
    try {
      const params = {}
      if (activeCategory !== "all") {
        params.category = activeCategory
      }

      const response = await apiService.get("/plants", params)
      if (response.data.success) {
        setPlants(response.data.data)
      }
    } catch (error) {
      console.error("Error fetching plants:", error)
      toast({
        title: "Error",
        description: "Failed to load plants",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchPlants()
      return
    }

    setLoading(true)
    try {
      const response = await apiService.get(`/plants/search?query=${searchQuery}`)
      if (response.data.success) {
        setPlants(response.data.data)
      }
    } catch (error) {
      console.error("Error searching plants:", error)
      toast({
        title: "Error",
        description: "Failed to search plants",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const onRefresh = () => {
    setRefreshing(true)
    setSearchQuery("")
    fetchPlants()
  }

  const renderPlantItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.plantCard, { backgroundColor: colors.card }]}
      onPress={() => navigation.navigate("PlantDetail", { plantId: item._id })}
    >
      <View style={styles.plantImageContainer}>
        {item.mainImage ? (
          <Image source={{ uri: item.mainImage }} style={styles.plantImage} />
        ) : (
          <View style={[styles.plantImagePlaceholder, { backgroundColor: colors.border }]}>
            <Feather name="image" size={24} color={colors.textSecondary} />
          </View>
        )}
        {item.rarity && (
          <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(item.rarity) }]}>
            <Text style={styles.rarityText}>{item.rarity}</Text>
          </View>
        )}
      </View>

      <View style={styles.plantInfo}>
        <Text style={[styles.plantName, { color: colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.plantScientificName, { color: colors.textSecondary }]} numberOfLines={1}>
          {item.scientificName}
        </Text>

        <View style={styles.plantProperties}>
          {item.benefits?.slice(0, 2).map((benefit, index) => (
            <View key={index} style={[styles.propertyBadge, { backgroundColor: colors.primary + "15" }]}>
              <Text style={[styles.propertyText, { color: colors.primary }]}>
                {typeof benefit === "string" && benefit.length > 15 ? benefit.substring(0, 15) + "..." : benefit}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  )

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Ayurvedic Plants</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Search and Filter */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchInputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search plants..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          {searchQuery ? (
            <TouchableOpacity
              onPress={() => {
                setSearchQuery("")
                fetchPlants()
              }}
            >
              <Feather name="x" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesContainer}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton,
              activeCategory === category.id && {
                backgroundColor: colors.primary,
              },
            ]}
            onPress={() => setActiveCategory(category.id)}
          >
            <Text
              style={[
                styles.categoryButtonText,
                {
                  color: activeCategory === category.id ? colors.card : colors.textSecondary,
                },
              ]}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Plant List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={plants}
          renderItem={renderPlantItem}
          keyExtractor={(item) => item._id}
          numColumns={2}
          contentContainerStyle={styles.plantsContainer}
          showsVerticalScrollIndicator={false}
          onRefresh={onRefresh}
          refreshing={refreshing}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="alert-circle" size={50} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No plants found</Text>
            </View>
          }
        />
      )}

      {/* Add Plant Button */}
      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate("AddPlant")}
      >
        <Feather name="plus" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  )
}

// Helper function to get color based on rarity
const getRarityColor = (rarity) => {
  switch (rarity?.toLowerCase()) {
    case "common":
      return "#78909C"
    case "uncommon":
      return "#4CAF50"
    case "rare":
      return "#2196F3"
    case "epic":
      return "#9C27B0"
    case "legendary":
      return "#FF9800"
    default:
      return "#78909C"
  }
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
    paddingTop: Platform.OS === "ios" ? 50 : 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  headerRight: {
    width: 40,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  plantsContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  plantCard: {
    flex: 1,
    margin: 8,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  plantImageContainer: {
    height: 160,
    position: "relative",
  },
  plantImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  plantImagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  rarityBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rarityText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  plantInfo: {
    padding: 12,
  },
  plantName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 2,
  },
  plantScientificName: {
    fontSize: 12,
    fontStyle: "italic",
    marginBottom: 8,
  },
  plantProperties: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  propertyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  propertyText: {
    fontSize: 10,
    fontWeight: "500",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
  },
  addButton: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
})

export default PlantsScreen
