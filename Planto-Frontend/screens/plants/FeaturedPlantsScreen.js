"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../../context/ThemeContext"
import { useToast } from "../../components/ui/toast"
import { useLanguage } from "../../context/LanguageContext"
import featuredPlantsService from "../../services/FeaturedPlantsService"
import { handleApiError } from "../../utils/api-error-handler"

const { width } = Dimensions.get("window")
const CARD_WIDTH = width * 0.44

const FeaturedPlantsScreen = () => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { toast } = useToast()
  const { language } = useLanguage()

  const [featuredPlants, setFeaturedPlants] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [activeFilter, setActiveFilter] = useState("all")
  const [currentSeason, setCurrentSeason] = useState(null)

  const filterOptions = [
    { id: "all", name: "All" },
    { id: "herbs", name: "Herbs" },
    { id: "roots", name: "Roots" },
    { id: "plants", name: "Plants" },
    { id: "rare", name: "Rare" },
  ]

  const seasonOptions = [
    { id: "all", name: "All Seasons" },
    { id: "spring", name: "Spring" },
    { id: "summer", name: "Summer" },
    { id: "autumn", name: "Autumn" },
    { id: "winter", name: "Winter" },
  ]

  const navigateToModelViewer = () => {
    navigation.navigate("ModelViewerScreen")
  }

  useEffect(() => {
    // Determine current season based on month
    const determineCurrentSeason = () => {
      const month = new Date().getMonth()
      // Northern hemisphere seasons
      if (month >= 2 && month <= 4) return "spring"
      if (month >= 5 && month <= 7) return "summer"
      if (month >= 8 && month <= 10) return "autumn"
      return "winter"
    }

    setCurrentSeason(determineCurrentSeason())
    fetchFeaturedPlants()
  }, [])

  useEffect(() => {
    // Reset and fetch when filter changes
    setPage(1)
    setFeaturedPlants([])
    setHasMore(true)
    fetchFeaturedPlants(1)
  }, [activeFilter, currentSeason])

  const fetchFeaturedPlants = async (pageNum = page) => {
    if (!hasMore && pageNum > 1) return

    setLoading(true)
    try {
      let response

      if (activeFilter === "all") {
        if (currentSeason === "all") {
          response = await featuredPlantsService.getFeaturedPlants(10, pageNum)
        } else {
          response = await featuredPlantsService.getSeasonalPlants(currentSeason, 10, pageNum)
        }
      } else {
        // Filter by category
        response = await featuredPlantsService.getFeaturedPlants(10, pageNum, activeFilter)
      }

      if (response.success) {
        if (pageNum === 1) {
          setFeaturedPlants(response.data)
        } else {
          setFeaturedPlants((prev) => [...prev, ...response.data])
        }

        setHasMore(response.pagination.page < response.pagination.pages)
        setPage(pageNum)
      }
    } catch (error) {
      console.error("Error fetching featured plants:", error)
      handleApiError(error, toast, "Failed to load featured plants")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const onRefresh = () => {
    setRefreshing(true)
    setPage(1)
    setHasMore(true)
    fetchFeaturedPlants(1)
  }

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchFeaturedPlants(page + 1)
    }
  }

  const renderPlantCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card }]}
        onPress={() => navigation.navigate("FeaturedPlantDetail", { plantId: item._id })}
        activeOpacity={0.7}
      >
        <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="cover" />
        <View style={styles.cardContent}>
          <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.scientificName}
          </Text>

          <View style={styles.cardFooter}>
            <View style={[styles.categoryTag, { backgroundColor: colors.primary + "20" }]}>
              <Text style={[styles.categoryText, { color: colors.primary }]}>{item.category}</Text>
            </View>

            {item.isSeasonal && (
              <View style={[styles.seasonTag, { backgroundColor: colors.accent + "20" }]}>
                <Feather name="calendar" size={12} color={colors.accent} />
                <Text style={[styles.seasonText, { color: colors.accent }]}>{item.season}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  const renderFilterItem = ({ item }) => {
    const isActive = activeFilter === item.id

    return (
      <TouchableOpacity
        style={[styles.filterItem, isActive && { backgroundColor: colors.primary }]}
        onPress={() => setActiveFilter(item.id)}
      >
        <Text style={[styles.filterText, { color: isActive ? "#fff" : colors.text }]}>{item.name}</Text>
      </TouchableOpacity>
    )
  }

  const renderSeasonItem = ({ item }) => {
    const isActive = currentSeason === item.id

    return (
      <TouchableOpacity
        style={[styles.seasonItem, isActive && { backgroundColor: colors.accent }]}
        onPress={() => setCurrentSeason(item.id)}
      >
        <Text style={[styles.seasonText, { color: isActive ? "#fff" : colors.text }]}>{item.name}</Text>
      </TouchableOpacity>
    )
  }

  const renderFooter = () => {
    if (!loading || refreshing) return null

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    )
  }

  const renderEmpty = () => {
    if (loading && page === 1) return null

    return (
      <View style={styles.emptyContainer}>
        <Feather name="alert-circle" size={50} color={colors.textSecondary} />
        <Text style={[styles.emptyText, { color: colors.text }]}>No featured plants found</Text>
        <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
          Try changing your filters or check back later
        </Text>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.text }]}>Featured Plants</Text>

        <TouchableOpacity
          style={styles.infoButton}
          onPress={() =>
            toast({
              title: "Featured Plants",
              description: "Explore our handpicked selection of special plants",
              variant: "default",
            })
          }
        >
          <Feather name="info" size={20} color={colors.text} />
        </TouchableOpacity>

        {/* <TouchableOpacity style={styles.modelViewerButton} onPress={navigateToModelViewer}>
          <Feather name="box" size={20} color={colors.primary} />
        </TouchableOpacity> */}
      </View>

      <View style={styles.filtersContainer}>
        <Text style={[styles.filterLabel, { color: colors.text }]}>Category:</Text>
        <FlatList
          data={filterOptions}
          renderItem={renderFilterItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
        />
      </View>

      <View style={styles.filtersContainer}>
        <Text style={[styles.filterLabel, { color: colors.text }]}>Season:</Text>
        <FlatList
          data={seasonOptions}
          renderItem={renderSeasonItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
        />
      </View>

      <FlatList
        data={featuredPlants}
        renderItem={renderPlantCard}
        keyExtractor={(item) => item._id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
      />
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
    paddingTop: 50,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  infoButton: {
    padding: 8,
  },
  modelViewerButton: {
    padding: 8,
    marginLeft: 8,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  filtersList: {
    paddingBottom: 8,
  },
  filterItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: "black",
  },
  filterText: {
    fontSize: 12,
    fontWeight: "500",
  },
  seasonItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: "greeen",
  },
  seasonText: {
    fontSize: 12,
    color: "green",
    fontWeight: "500",
  },
  listContent: {
    padding: 16,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardImage: {
    width: "100%",
    height: 150,
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    fontStyle: "italic",
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "500",
  },
  seasonTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  seasonText: {
    fontSize: 10,
    fontWeight: "500",
    marginLeft: 4,
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: "center",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: "center",
  },
})

export default FeaturedPlantsScreen
