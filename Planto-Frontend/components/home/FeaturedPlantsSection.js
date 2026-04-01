"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Image, FlatList, ActivityIndicator, Dimensions } from "react-native"
import { Feather } from "@expo/vector-icons"
import featuredPlantsService from "../../services/FeaturedPlantsService"

const { width } = Dimensions.get("window")
const CARD_WIDTH = width * 0.38

const FeaturedPlantsSection = ({ navigation, colors }) => {
  const [featuredPlants, setFeaturedPlants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchFeaturedPlants()
  }, [])

  const fetchFeaturedPlants = async () => {
    setLoading(true)
    try {
      const response = await featuredPlantsService.getFeaturedPlants(6)

      if (response.success) {
        setFeaturedPlants(response.data)
      } else {
        setError("Failed to load featured plants")
        console.error("Failed to load featured plants:", response)

        // Fallback mock data if API fails
        setFeaturedPlants([
          {
            _id: "1",
            name: "Tulsi",
            scientificName: "Ocimum sanctum",
            imageUrl:
              "https://images.unsplash.com/photo-1589467785902-50c7799fa69a?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
            isFeatured: true,
          },
          {
            _id: "2",
            name: "Ashwagandha",
            scientificName: "Withania somnifera",
            imageUrl:
              "https://images.unsplash.com/photo-1590779033100-9f60a05a013d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
            isFeatured: true,
          },
          {
            _id: "3",
            name: "Neem",
            scientificName: "Azadirachta indica",
            imageUrl:
              "https://images.unsplash.com/photo-1590779033100-9f60a05a013d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
            isFeatured: true,
          },
        ])
      }
    } catch (error) {
      console.error("Error fetching featured plants:", error)
      setError("Error loading plants")

      // Fallback mock data if API fails
      setFeaturedPlants([
        {
          _id: "1",
          name: "Tulsi",
          scientificName: "Ocimum sanctum",
          imageUrl:
            "https://images.unsplash.com/photo-1589467785902-50c7799fa69a?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          isFeatured: true,
        },
        {
          _id: "2",
          name: "Ashwagandha",
          scientificName: "Withania somnifera",
          imageUrl:
            "https://images.unsplash.com/photo-1590779033100-9f60a05a013d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          isFeatured: true,
        },
        {
          _id: "3",
          name: "Neem",
          scientificName: "Azadirachta indica",
          imageUrl:
            "https://images.unsplash.com/photo-1590779033100-9f60a05a013d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          isFeatured: true,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleViewAll = () => {
    navigation.navigate("FeaturedPlants")
  }

  const renderPlantCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card, width: CARD_WIDTH }]}
        onPress={() => navigation.navigate("FeaturedPlantDetail", { plantId: item._id })}
        activeOpacity={0.7}
      >
        <Image source={{ uri: item.imageUrl || item.mainImage }} style={styles.cardImage} resizeMode="cover" />
        <View style={styles.cardContent}>
          <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.scientificName}
          </Text>

          {item.isFeatured && (
            <View style={[styles.featuredTag, { backgroundColor: colors.primary + "20" }]}>
              <Feather name="star" size={10} color={colors.primary} />
              <Text style={[styles.featuredText, { color: colors.primary }]}>Featured</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Featured Plants</Text>
        <TouchableOpacity onPress={handleViewAll}>
          <Text style={[styles.viewAll, { color: colors.primary }]}>View All</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : featuredPlants && featuredPlants.length > 0 ? (
        <FlatList
          data={featuredPlants}
          renderItem={renderPlantCard}
          keyExtractor={(item) => item._id.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Feather name="alert-circle" size={24} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {error || "No featured plants available"}
          </Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={fetchFeaturedPlants}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  viewAll: {
    fontSize: 14,
    fontWeight: "500",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  card: {
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardImage: {
    width: "100%",
    height: 120,
  },
  cardContent: {
    padding: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 10,
    fontStyle: "italic",
    marginBottom: 6,
  },
  featuredTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  featuredText: {
    fontSize: 8,
    fontWeight: "500",
    marginLeft: 2,
  },
  loadingContainer: {
    height: 180,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "500",
  },
})

export default FeaturedPlantsSection
