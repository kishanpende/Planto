"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl, ScrollView } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useUser } from "../../context/UserContext"
import { useTheme } from "../../context/ThemeContext"
import PlantCard from "../../components/PlantCard"
import apiService from "../../services/apiService"

const CardsScreen = () => {
  const navigation = useNavigation()
  const { userCards } = useUser()
  const { colors } = useTheme() // Get colors from theme context

  const [plants, setPlants] = useState([])
  const [filteredPlants, setFilteredPlants] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [activeFilter, setActiveFilter] = useState("all")

  useEffect(() => {
    fetchPlants()
  }, [userCards])

  useEffect(() => {
    filterPlants()
  }, [searchQuery, plants, activeFilter])

  const fetchPlants = async () => {
    setLoading(true)
    try {
      const response = await apiService.get("/plants")

      if (response.data.success) {
        // Mark discovered plants
        const plantsWithDiscoveryStatus = response.data.data.map((plant) => {
          const isDiscovered = userCards?.some((card) => card._id === plant._id)
          return {
            ...plant,
            discovered: isDiscovered,
          }
        })

        setPlants(plantsWithDiscoveryStatus)
        setFilteredPlants(plantsWithDiscoveryStatus)
      }
    } catch (error) {
      console.error("Error fetching plants:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterPlants = () => {
    let filtered = plants

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter((plant) => plant.name.toLowerCase().includes(searchQuery.toLowerCase()))
    }

    // Apply category filter
    if (activeFilter !== "all") {
      if (activeFilter === "discovered") {
        filtered = filtered.filter((plant) => plant.discovered)
      } else if (activeFilter === "undiscovered") {
        filtered = filtered.filter((plant) => !plant.discovered)
      } else {
        // Filter by rarity
        filtered = filtered.filter((plant) => plant.rarity?.toLowerCase() === activeFilter.toLowerCase())
      }
    }

    setFilteredPlants(filtered)
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await fetchPlants()
    setRefreshing(false)
  }

  const renderPlantCard = ({ item }) => (
    <PlantCard
      plant={item}
      onPress={() => navigation.navigate("PlantDetail", { plantId: item._id })}
      style={styles.card}
    />
  )

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Plant Cards</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {userCards?.length || 0}/{plants.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Discovered</Text>
          </View>
        </View>
      </View>

      <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
        <View style={[styles.searchInputContainer, { backgroundColor: "rgba(0, 0, 0, 0.05)" }]}>
          <Feather name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search plants..."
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

      <View style={[styles.filtersContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersScrollContent}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              activeFilter === "all" && [styles.activeFilterButton, { backgroundColor: colors.primary }],
            ]}
            onPress={() => setActiveFilter("all")}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textSecondary },
                activeFilter === "all" && styles.activeFilterText,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              activeFilter === "discovered" && [styles.activeFilterButton, { backgroundColor: colors.primary }],
            ]}
            onPress={() => setActiveFilter("discovered")}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textSecondary },
                activeFilter === "discovered" && styles.activeFilterText,
              ]}
            >
              Discovered
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              activeFilter === "undiscovered" && [styles.activeFilterButton, { backgroundColor: colors.primary }],
            ]}
            onPress={() => setActiveFilter("undiscovered")}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textSecondary },
                activeFilter === "undiscovered" && styles.activeFilterText,
              ]}
            >
              Undiscovered
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              activeFilter === "common" && [styles.activeFilterButton, { backgroundColor: colors.primary }],
            ]}
            onPress={() => setActiveFilter("common")}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textSecondary },
                activeFilter === "common" && styles.activeFilterText,
              ]}
            >
              Common
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              activeFilter === "uncommon" && [styles.activeFilterButton, { backgroundColor: colors.primary }],
            ]}
            onPress={() => setActiveFilter("uncommon")}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textSecondary },
                activeFilter === "uncommon" && styles.activeFilterText,
              ]}
            >
              Uncommon
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              activeFilter === "rare" && [styles.activeFilterButton, { backgroundColor: colors.primary }],
            ]}
            onPress={() => setActiveFilter("rare")}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textSecondary },
                activeFilter === "rare" && styles.activeFilterText,
              ]}
            >
              Rare
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              activeFilter === "epic" && [styles.activeFilterButton, { backgroundColor: colors.primary }],
            ]}
            onPress={() => setActiveFilter("epic")}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textSecondary },
                activeFilter === "epic" && styles.activeFilterText,
              ]}
            >
              Epic
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              activeFilter === "legendary" && [styles.activeFilterButton, { backgroundColor: colors.primary }],
            ]}
            onPress={() => setActiveFilter("legendary")}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textSecondary },
                activeFilter === "legendary" && styles.activeFilterText,
              ]}
            >
              Legendary
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <FlatList
        data={filteredPlants}
        renderItem={renderPlantCard}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="search" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {searchQuery ? "No plants found matching your search" : "No plants available"}
            </Text>
          </View>
        }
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
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  statsContainer: {
    flexDirection: "row",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: 12,
  },
  searchContainer: {
    padding: 16,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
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
  filtersContainer: {
    borderBottomWidth: 1,
  },
  filtersScrollContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    marginRight: 8,
  },
  activeFilterButton: {
    backgroundColor: "#2ecc71",
  },
  filterText: {
    fontSize: 14,
  },
  activeFilterText: {
    color: "#fff",
    fontWeight: "500",
  },
  listContent: {
    padding: 8,
    paddingBottom: 24,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  card: {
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
})

export default CardsScreen
