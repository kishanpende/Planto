"use client"

import { useEffect, useState, useRef } from "react"
import { View, StyleSheet, RefreshControl, Animated, Platform, Dimensions, TouchableOpacity, Text } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { useAuth } from "../../context/AuthContext"
import { useUser } from "../../context/UserContext"
import { useTheme } from "../../context/ThemeContext"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"
import * as DocumentPicker from "expo-document-picker"
import { Feather } from "@expo/vector-icons"

// Component imports
import Header from "../../components/home/Header"
import SearchBar from "../../components/home/SearchBar"
import BannerCarousel from "../../components/home/BannerCarousel"
import CategoriesSection from "../../components/home/CategoriesSection"
import FilterOptions from "../../components/home/FilterOptions"
import FeaturedPlantsSection from "../../components/home/FeaturedPlantsSection"
import DoctorsSection from "../../components/home/DoctorsSection"
import FloatingAssistant from "../../components/home/FloatingAssistant"
import LanguageSelector from "../../components/home/LanguageSelector"

// Modal imports
import SideMenuModal from "../../components/modals/SideMenuModal"
import SearchModal from "../../components/modals/SearchModal"
import SearchOptionsModal from "../../components/modals/SearchOptionsModal"
import PlantDetailModal from "../../components/modals/PlantDetailModal"
import VoiceSearchModal from "../../components/modals/VoiceSearchModal"
import PlantScanModal from "../../components/modals/PlantScanModal"
import LanguageSelectorModal from "../../components/modals/LanguageSelectorModal"

// Service imports
import geminiService from "../../services/geminiService"
import { handleApiError } from "../../utils/api-error-handler"

const { width } = Dimensions.get("window")
const CARD_WIDTH = width * 0.28 // Smaller cards as requested

const NotificationIcon = () => {
  const navigation = useNavigation()

  return (
    <TouchableOpacity 
      onPress={() => navigation.navigate('Notifications')}
      style={{ padding: 8 }}
    >
      <Feather name="bell" size={24} color={colors.text} />
    </TouchableOpacity>
  )
}

const HomeScreen = () => {
  const navigation = useNavigation()
  const { user } = useAuth()
  const { userStats, userCards } = useUser()
  const { theme, toggleTheme, colors } = useTheme()
  const { toast } = useToast()
  const searchInputRef = useRef(null)
  const scrollY = useRef(new Animated.Value(0)).current

  const [featuredPlants, setFeaturedPlants] = useState([])
  const [seasonalPlants, setSeasonalPlants] = useState([])
  const [categories, setCategories] = useState([])
  const [banners, setBanners] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [showSearchModal, setShowSearchModal] = useState(false)
  const [isVoiceSearchActive, setIsVoiceSearchActive] = useState(false)
  const [showSearchOptions, setShowSearchOptions] = useState(false)
  const [showSideMenu, setShowSideMenu] = useState(false)
  const [activeFilter, setActiveFilter] = useState("all")
  const [showPlantModal, setShowPlantModal] = useState(false)
  const [selectedPlant, setSelectedPlant] = useState(null)
  const [showVoiceModal, setShowVoiceModal] = useState(false)
  const [showScanModal, setShowScanModal] = useState(false)
  const [showLanguageModal, setShowLanguageModal] = useState(false)
  const [currentLanguage, setCurrentLanguage] = useState("en")
  const [isModalTransitioning, setIsModalTransitioning] = useState(false)

  const filterOptions = [
    { id: "all", name: "All" },
    { id: "herbs", name: "Herbs" },
    { id: "roots", name: "Roots" },
    { id: "plants", name: "Plants" },
    { id: "rare", name: "Rare" },
  ]

  // Make navigation available globally for components that need it
  useEffect(() => {
    global.navigation = navigation

    return () => {
      delete global.navigation
    }
  }, [navigation])

  useEffect(() => {
    fetchHomeData()
    fetchCategories()
    fetchBanners()
    fetchSeasonalPlants()
    fetchDoctors()

    // Initialize Gemini API service
    geminiService.initialize()
  }, [])

  useEffect(() => {
    // Filter plants based on active filter
    if (activeFilter !== "all") {
      filterPlantsByCategory(activeFilter)
    } else {
      // Reset to show all plants
      fetchHomeData()
    }
  }, [activeFilter])

  const fetchHomeData = async () => {
    setLoading(true)
    try {
      // Fetch featured plants
      const plantsResponse = await apiService.get("/plants", {
        limit: 6,
        featured: true,
      })

      if (plantsResponse.data.success) {
        setFeaturedPlants(plantsResponse.data.data)
      }
    } catch (error) {
      console.error("Error fetching home data:", error)
      handleApiError(error, toast, "Failed to load home data")
    } finally {
      setLoading(false)
    }
  }

  const fetchSeasonalPlants = async () => {
    try {
      // In a real app, this would be an API call with current season parameter
      const response = await apiService.get("/plants", {
        limit: 4,
        seasonal: true,
      })

      if (response.data.success) {
        setSeasonalPlants(response.data.data)
      }
    } catch (error) {
      console.error("Error fetching seasonal plants:", error)
      handleApiError(error, toast, "Failed to load seasonal plants")
    }
  }

  const fetchDoctors = async () => {
    try {
      // In a real app, this would be an API call to get top doctors
      // Simulating API response for now
      setDoctors([
        {
          id: "1",
          name: "Dr. Ayush Sharma",
          specialty: "Ayurvedic Medicine",
          experience: "15 years",
          rating: 4.8,
          image:
            "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
        },
        {
          id: "2",
          name: "Dr. Priya Patel",
          specialty: "Herbal Medicine",
          experience: "12 years",
          rating: 4.7,
          image:
            "https://images.unsplash.com/photo-1594824476967-48c8b964273f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
        },
        {
          id: "3",
          name: "Dr. Rajesh Kumar",
          specialty: "Panchakarma",
          experience: "20 years",
          rating: 4.9,
          image:
            "https://images.unsplash.com/photo-1622253692010-333f2da6031d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
        },
      ])
    } catch (error) {
      console.error("Error fetching doctors:", error)
    }
  }

  const fetchCategories = async () => {
    try {
      // This would be an API call in a real app
      setCategories([
        { id: "1", name: "Medicinal", icon: "heart", color: "#2ecc71" },
        { id: "2", name: "Culinary", icon: "coffee", color: "#e67e22" },
        { id: "3", name: "Aromatic", icon: "wind", color: "#9b59b6" },
        { id: "4", name: "Ornamental", icon: "feather", color: "#3498db" },
        { id: "5", name: "Rare", icon: "star", color: "#f1c40f" },
        { id: "6", name: "Seasonal", icon: "sun", color: "#e74c3c" },
      ])
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  const fetchBanners = async () => {
    try {
      // This would be an API call in a real app
      setBanners([
        {
          id: "1",
          image:
            "https://images.unsplash.com/photo-1540845511934-7721dd7adec3?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          title: "Discover Ayurvedic Plants",
          description: "Explore the healing power of nature",
          action: "Explore",
          link: "Cards",
        },
        {
          id: "2",
          image:
            "https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          title: "Daily Quiz Challenge",
          description: "Test your knowledge and earn XP",
          action: "Take Quiz",
          link: "Quiz",
        },
        {
          id: "3",
          image:
            "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          title: "New Marketplace Items",
          description: "Shop authentic Ayurvedic products",
          action: "Shop Now",
          link: "Marketplace",
        },
      ])
    } catch (error) {
      console.error("Error fetching banners:", error)
    }
  }

  const filterPlantsByCategory = async (category) => {
    setLoading(true)
    try {
      const response = await apiService.get("/plants", {
        category: category,
        limit: 6,
      })

      if (response.data.success) {
        setFeaturedPlants(response.data.data)
      }
    } catch (error) {
      console.error("Error filtering plants:", error)
      handleApiError(error, toast, "Failed to filter plants")
    } finally {
      setLoading(false)
    }
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([fetchHomeData(), fetchCategories(), fetchBanners(), fetchSeasonalPlants(), fetchDoctors()])
    setRefreshing(false)
  }

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([])
      return
    }

    try {
      const response = await apiService.get(`/plants/search?q=${query}`)
      if (response.data.success) {
        setSearchResults(response.data.data)
      }
    } catch (error) {
      console.error("Error searching plants:", error)
      handleApiError(error, toast, "Failed to search plants")
    }
  }

  const handleVoiceSearch = () => {
    if (isModalTransitioning) return
    setIsModalTransitioning(true)

    // Delay to prevent modal conflicts
    setTimeout(() => {
      setShowVoiceModal(true)
      setIsModalTransitioning(false)
    }, 300)
  }

  const handleVoiceSearchResult = (result, plantInfo = null) => {
    setSearchQuery(result)

    if (plantInfo) {
      // If we have plant info from voice search, show it directly
      setSelectedPlant(plantInfo)
      setShowPlantModal(true)
    } else {
      // Otherwise do a regular search
      handleSearch(result)
      setShowSearchModal(true)
    }
  }

  const handleImageSearch = async () => {
    if (isModalTransitioning) return
    setIsModalTransitioning(true)

    // Make sure any previous scan state is reset
    setSelectedPlant(null)

    // Delay to prevent modal conflicts
    setTimeout(() => {
      setShowScanModal(true)
      setIsModalTransitioning(false)
    }, 300)
  }

  const handleScanComplete = (plantData) => {
    if (plantData && plantData.plant) {
      setSelectedPlant(plantData.plant)

      // Delay to prevent modal conflicts
      setTimeout(() => {
        setShowPlantModal(true)
      }, 300)
    } else {
      console.error("Invalid plant data received from scan:", plantData)
      toast({
        title: "Error",
        description: "Failed to process plant data. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleFileUpload = async () => {
    if (isModalTransitioning) return
    setIsModalTransitioning(true)

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "image/*",
        copyToCacheDirectory: true,
      })

      if (result.type === "success") {
        toast({
          title: "Processing",
          description: "Analyzing plant image...",
          variant: "default",
        })

        try {
          // Process the image with Gemini API
          const plantData = await geminiService.processImage(result.uri)

          // Create a plant object with the image and Gemini data
          const identifiedPlant = {
            _id: "identified-plant",
            name: plantData.name || "Identified Plant",
            scientificName: plantData.scientificName || "",
            family: plantData.family || "",
            description: plantData.description || "",
            properties: plantData.properties || "",
            uses: plantData.uses || "",
            benefits: plantData.benefits || "",
            precautions: plantData.precautions || "",
            mainImage: result.uri,
          }

          setSelectedPlant(identifiedPlant)

          // Delay to prevent modal conflicts
          setTimeout(() => {
            setShowPlantModal(true)
            setIsModalTransitioning(false)
          }, 300)

          toast({
            title: "Success",
            description: `Plant identified: ${identifiedPlant.name}`,
            variant: "success",
          })
        } catch (error) {
          console.error("Error processing image with Gemini:", error)
          toast({
            title: "Error",
            description: "Failed to identify plant. Please try again.",
            variant: "destructive",
          })
          setIsModalTransitioning(false)
        }
      } else {
        setIsModalTransitioning(false)
      }
    } catch (error) {
      console.error("Error picking document:", error)
      handleApiError(error, toast, "Failed to process file")
      setIsModalTransitioning(false)
    }
  }

  // Update the handleLanguageChange function to show a toast notification
  const handleLanguageChange = (language) => {
    setCurrentLanguage(language)

    // Close the language modal
    setShowLanguageModal(false)

    // Show success toast
    toast({
      title: "Language Changed",
      description: `Language set to ${
        language === "en"
          ? "English"
          : language === "hi"
            ? "Hindi (हिंदी)"
            : language === "mr"
              ? "Marathi (मराठी)"
              : language === "te"
                ? "Telugu (తెలుగు)"
                : "Bengali (বাংলা)"
      }`,
      variant: "success",
    })
  }

  // Define global handlers for search functionality
  useEffect(() => {
    // Define global handlers that can be accessed from any component
    global.handleVoiceSearch = handleVoiceSearch
    global.handleImageSearch = handleImageSearch
    global.handleFileUpload = handleFileUpload

    return () => {
      // Clean up global handlers when component unmounts
      delete global.handleVoiceSearch
      delete global.handleImageSearch
      delete global.handleFileUpload
    }
  }, [isModalTransitioning]) // Add dependency to prevent issues during transitions

  // Header animation
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.9],
    extrapolate: "clamp",
  })

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [Platform.OS === "ios" ? 100 : 90, Platform.OS === "ios" ? 80 : 70],
    extrapolate: "clamp",
  })

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.ScrollView
        contentContainerStyle={[styles.contentContainer, { paddingTop: Platform.OS === "ios" ? 150 : 140 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner Carousel */}
        <BannerCarousel banners={banners} navigation={navigation} />

        {/* Categories */}
        <CategoriesSection categories={categories} navigation={navigation} colors={colors} />

        {/* Filter Options */}

        <FilterOptions
          filterOptions={filterOptions}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
          colors={colors}
        />

        {/* Featured Plants */}
        <FeaturedPlantsSection
          featuredPlants={featuredPlants}
          loading={loading}
          navigation={navigation}
          colors={colors}
          CARD_WIDTH={CARD_WIDTH}
        />

        {/* Doctors Section */}
        <DoctorsSection doctors={doctors} navigation={navigation} colors={colors} />

        {/* Navigation to Notifications */}
        <TouchableOpacity onPress={() => navigation.navigate("Notifications")}>
          <Text style={{ textAlign: "center", padding: 15, color: colors.primary }}>Go to Notifications</Text>
        </TouchableOpacity>
      </Animated.ScrollView>

      {/* Header */}
      {/* Update the LanguageSelector in the Header component */}
      <Header
        user={user}
        toggleTheme={toggleTheme}
        theme={theme}
        colors={colors}
        setShowSideMenu={setShowSideMenu}
        headerHeight={headerHeight}
        headerOpacity={headerOpacity}
        navigation={navigation}
      >
        <LanguageSelector
          currentLanguage={currentLanguage}
          onPress={() => setShowLanguageModal(true)}
          colors={colors}
        />
      </Header>

      {/* Search Bar */}
      <SearchBar colors={colors} setShowSearchModal={setShowSearchModal} setShowSearchOptions={setShowSearchOptions} />

      {/* Floating AI Assistant Button */}
      <FloatingAssistant navigation={navigation} colors={colors} />

      {/* Modals */}
      <SideMenuModal
        visible={showSideMenu}
        onClose={() => setShowSideMenu(false)}
        user={user}
        navigation={navigation}
        colors={colors}
      />

      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchResults={searchResults}
        handleSearch={handleSearch}
        navigation={navigation}
        colors={colors}
        searchInputRef={searchInputRef}
      />

      <SearchOptionsModal
        visible={showSearchOptions}
        onClose={() => setShowSearchOptions(false)}
        colors={colors}
        onVoiceSearch={handleVoiceSearch}
        onImageSearch={handleImageSearch}
        onFileUpload={handleFileUpload}
      />

      <VoiceSearchModal
        visible={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onSearchResult={handleVoiceSearchResult}
        currentLanguage={currentLanguage}
      />

      <PlantScanModal
        visible={showScanModal}
        onClose={() => setShowScanModal(false)}
        onScanComplete={handleScanComplete}
        colors={colors}
      />

      <PlantDetailModal
        visible={showPlantModal}
        onClose={() => setShowPlantModal(false)}
        selectedPlant={selectedPlant}
        navigation={navigation}
        colors={colors}
        toast={toast}
        currentLanguage={currentLanguage}
      />

      <LanguageSelectorModal
        visible={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onSelectLanguage={handleLanguageChange}
        currentLanguage={currentLanguage}
        colors={colors}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 5,
  },
  contentContainer: {
    paddingBottom: 51,
  },
})

export default HomeScreen
