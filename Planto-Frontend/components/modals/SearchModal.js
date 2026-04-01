"use client"

import { useState, useRef, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  Image,
  ActivityIndicator,
  Keyboard,
  Animated,
  Platform,
  SafeAreaView,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"
import { useNavigation } from "@react-navigation/native"

const SearchModal = ({ visible, onClose, initialQuery = "", onSearch }) => {
  const { colors } = useTheme()
  const navigation = useNavigation()

  // States
  const [query, setQuery] = useState(initialQuery)
  const [searchResults, setSearchResults] = useState([])
  const [recentSearches, setRecentSearches] = useState([])
  const [loading, setLoading] = useState(false)
  const [showRecent, setShowRecent] = useState(true)
  const [searchPerformed, setSearchPerformed] = useState(false)

  // Refs
  const inputRef = useRef(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(100)).current

  // Focus input when modal opens
  useEffect(() => {
    if (visible) {
      setTimeout(() => {
        inputRef.current?.focus()
      }, 300)

      // Animate modal entrance
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start()

      // Load recent searches
      loadRecentSearches()
    } else {
      // Reset states when modal closes
      setSearchPerformed(false)
      fadeAnim.setValue(0)
      slideAnim.setValue(100)
    }
  }, [visible])

  // Update query when initialQuery changes
  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery)
      if (visible && initialQuery.trim()) {
        handleSearch(initialQuery)
      }
    }
  }, [initialQuery, visible])

  // Load recent searches from storage
  const loadRecentSearches = async () => {
    try {
      // In a real app, you would fetch this from AsyncStorage
      // For now, we'll use mock data
      setRecentSearches([
        { id: "1", text: "Tulsi" },
        { id: "2", text: "Aloe Vera" },
        { id: "3", text: "Neem" },
        { id: "4", text: "Ashwagandha" },
        { id: "5", text: "Ayurvedic herbs" },
      ])
    } catch (error) {
      console.error("Error loading recent searches:", error)
    }
  }

  // Save search to recent searches
  const saveToRecentSearches = async (searchText) => {
    try {
      // Check if search already exists in recent searches
      const exists = recentSearches.some((item) => item.text.toLowerCase() === searchText.toLowerCase())

      if (!exists) {
        // Add to recent searches
        const newSearch = { id: Date.now().toString(), text: searchText }
        const updatedSearches = [newSearch, ...recentSearches.slice(0, 4)]
        setRecentSearches(updatedSearches)

        // In a real app, you would save this to AsyncStorage
      }
    } catch (error) {
      console.error("Error saving recent search:", error)
    }
  }

  // Handle search submission
  const handleSearch = async (searchText = query) => {
    if (!searchText.trim()) return

    Keyboard.dismiss()
    setLoading(true)
    setSearchPerformed(true)
    setShowRecent(false)

    try {
      // Save to recent searches
      saveToRecentSearches(searchText)

      // Call the onSearch callback if provided
      if (onSearch) {
        onSearch(searchText)
      }

      // In a real app, you would fetch search results from your API
      // For now, we'll use mock data
      setTimeout(() => {
        setSearchResults([
          {
            id: "1",
            name: "Tulsi (Holy Basil)",
            scientificName: "Ocimum sanctum",
            image:
              "https://images.unsplash.com/photo-1592496001020-d31bd830651f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
            type: "Herb",
          },
          {
            id: "2",
            name: "Aloe Vera",
            scientificName: "Aloe barbadensis miller",
            image:
              "https://images.unsplash.com/photo-1596547609652-9cf5d8c6a5f6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
            type: "Succulent",
          },
          {
            id: "3",
            name: "Neem",
            scientificName: "Azadirachta indica",
            image:
              "https://images.unsplash.com/photo-1599240211563-17590b1af857?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
            type: "Tree",
          },
          {
            id: "4",
            name: "Ashwagandha",
            scientificName: "Withania somnifera",
            image:
              "https://images.unsplash.com/photo-1620207418302-439b387441b0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
            type: "Herb",
          },
        ])
        setLoading(false)
      }, 1000)
    } catch (error) {
      console.error("Error performing search:", error)
      setLoading(false)
      setSearchResults([])
    }
  }

  // Clear search input
  const handleClear = () => {
    setQuery("")
    setSearchResults([])
    setSearchPerformed(false)
    setShowRecent(true)
    inputRef.current?.focus()
  }

  // Handle close with animation
  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 100,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose()
    })
  }

  // Handle result item press
  const handleResultPress = (item) => {
    // Navigate to plant detail screen
    if (navigation) {
      navigation.navigate("PlantDetail", { plant: item })
    }
    onClose()
  }

  // Handle recent search press
  const handleRecentSearchPress = (searchText) => {
    setQuery(searchText)
    handleSearch(searchText)
  }

  // Render a search result item
  const renderSearchResult = ({ item }) => (
    <TouchableOpacity
      style={[styles.resultItem, { backgroundColor: colors.card }]}
      onPress={() => handleResultPress(item)}
    >
      <Image source={{ uri: item.image }} style={styles.resultImage} />
      <View style={styles.resultInfo}>
        <Text style={[styles.resultName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.resultScientificName, { color: colors.textSecondary }]}>{item.scientificName}</Text>
        <View style={styles.resultTags}>
          <View style={[styles.resultTag, { backgroundColor: colors.primary + "15" }]}>
            <Text style={[styles.resultTagText, { color: colors.primary }]}>{item.type}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )

  // Render a recent search item
  const renderRecentSearch = ({ item }) => (
    <TouchableOpacity style={styles.recentItem} onPress={() => handleRecentSearchPress(item.text)}>
      <View style={[styles.recentIconContainer, { backgroundColor: colors.muted }]}>
        <Feather name="clock" size={14} color={colors.textSecondary} />
      </View>
      <Text style={[styles.recentText, { color: colors.text }]}>{item.text}</Text>
      <Feather name="arrow-up-left" size={16} color={colors.textSecondary} />
    </TouchableOpacity>
  )

  return (
    <Modal visible={visible} transparent={true} animationType="none" onRequestClose={handleClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: "rgba(0,0,0,0.5)" }]}>
        <Animated.View
          style={[
            styles.modalContent,
            {
              backgroundColor: colors.background,
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Search Header */}
          <View style={[styles.searchHeader, { borderBottomColor: colors.border }]}>
            <View style={styles.searchInputContainer}>
              <Feather name="search" size={20} color={colors.textSecondary} />
              <TextInput
                ref={inputRef}
                style={[styles.searchInput, { color: colors.text }]}
                placeholder="Search for plants..."
                placeholderTextColor={colors.textSecondary}
                value={query}
                onChangeText={setQuery}
                onSubmitEditing={() => handleSearch()}
                returnKeyType="search"
                autoCapitalize="none"
                autoCorrect={false}
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
                  <Feather name="x" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
              <Text style={[styles.cancelText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>

          {/* Search Content */}
          <View style={styles.searchContent}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Searching...</Text>
              </View>
            ) : searchPerformed && searchResults.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Feather name="search" size={50} color={colors.muted} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>No results found</Text>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  We couldn't find any plants matching "{query}"
                </Text>
                <TouchableOpacity
                  style={[styles.tryAgainButton, { backgroundColor: colors.primary }]}
                  onPress={handleClear}
                >
                  <Text style={styles.tryAgainText}>Try Another Search</Text>
                </TouchableOpacity>
              </View>
            ) : showRecent && recentSearches.length > 0 ? (
              <View style={styles.recentContainer}>
                <View style={styles.recentHeader}>
                  <Text style={[styles.recentTitle, { color: colors.text }]}>Recent Searches</Text>
                  <TouchableOpacity onPress={() => setRecentSearches([])}>
                    <Text style={[styles.clearAllText, { color: colors.primary }]}>Clear All</Text>
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={recentSearches}
                  renderItem={renderRecentSearch}
                  keyExtractor={(item) => item.id}
                  contentContainerStyle={styles.recentList}
                />
              </View>
            ) : (
              <FlatList
                data={searchResults}
                renderItem={renderSearchResult}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.resultsList}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>

          {/* Search Suggestions */}
          {!searchPerformed && !showRecent && (
            <View style={styles.suggestionsContainer}>
              <Text style={[styles.suggestionsTitle, { color: colors.text }]}>Popular Searches</Text>
              <View style={styles.suggestionTags}>
                <TouchableOpacity
                  style={[styles.suggestionTag, { backgroundColor: colors.muted }]}
                  onPress={() => handleRecentSearchPress("Medicinal herbs")}
                >
                  <Text style={[styles.suggestionTagText, { color: colors.text }]}>Medicinal herbs</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.suggestionTag, { backgroundColor: colors.muted }]}
                  onPress={() => handleRecentSearchPress("Ayurvedic plants")}
                >
                  <Text style={[styles.suggestionTagText, { color: colors.text }]}>Ayurvedic plants</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.suggestionTag, { backgroundColor: colors.muted }]}
                  onPress={() => handleRecentSearchPress("Indoor plants")}
                >
                  <Text style={[styles.suggestionTagText, { color: colors.text }]}>Indoor plants</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Animated.View>
      </SafeAreaView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  modalContent: {
    flex: 1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  searchHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 12 : 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
    height: "100%",
  },
  clearButton: {
    padding: 6,
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "500",
  },
  searchContent: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
  },
  tryAgainButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  tryAgainText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 16,
  },
  resultsList: {
    padding: 16,
  },
  resultItem: {
    flexDirection: "row",
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
  },
  resultImage: {
    width: 80,
    height: 80,
  },
  resultInfo: {
    flex: 1,
    padding: 12,
  },
  resultName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  resultScientificName: {
    fontSize: 14,
    fontStyle: "italic",
    marginBottom: 8,
  },
  resultTags: {
    flexDirection: "row",
  },
  resultTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  resultTagText: {
    fontSize: 12,
    fontWeight: "500",
  },
  recentContainer: {
    padding: 16,
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  recentTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  clearAllText: {
    fontSize: 14,
    fontWeight: "500",
  },
  recentList: {
    paddingTop: 8,
  },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  recentIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  recentText: {
    flex: 1,
    fontSize: 16,
  },
  suggestionsContainer: {
    padding: 16,
    paddingTop: 0,
  },
  suggestionsTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  suggestionTags: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  suggestionTag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  suggestionTagText: {
    fontSize: 14,
  },
})

export default SearchModal
