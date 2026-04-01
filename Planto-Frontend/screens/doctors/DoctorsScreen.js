"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
  SafeAreaView,
  Platform,
  Dimensions,
} from "react-native"
import LottieView from "lottie-react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useTheme } from "../../context/ThemeContext"
import { Card, CardContent } from "../../components/ui/card"
import { useToast } from "../../components/ui/toast"

const { width } = Dimensions.get("window")

const DoctorsScreen = () => {
  const navigation = useNavigation()
  const { colors, isDark } = useTheme()
  const { toast } = useToast()

  const [doctors, setDoctors] = useState([])
  const [filteredDoctors, setFilteredDoctors] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [activeFilter, setActiveFilter] = useState("all")

  const specialties = [
    { id: "all", name: "All" },
    { id: "general", name: "General" },
    { id: "panchakarma", name: "Panchakarma" },
    { id: "herbs", name: "Herbal" },
    { id: "nutrition", name: "Nutrition" },
    { id: "yoga", name: "Yoga" },
  ]

  useEffect(() => {
    fetchDoctors()
  }, [])

  useEffect(() => {
    filterDoctors()
  }, [searchQuery, doctors, activeFilter])

  const fetchDoctors = async () => {
    setLoading(true)
    try {
      // In a real app, this would be an API call
      // Simulating API response for now
      const mockDoctors = [
        {
          id: "1",
          name: "Dr. Ayush Sharma",
          specialty: "General Ayurveda",
          experience: "15 years",
          rating: 4.8,
          reviews: 124,
          available: true,
          image:
            "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          bio: "Dr. Sharma is a renowned Ayurvedic physician with expertise in treating chronic diseases using traditional Ayurvedic methods combined with modern approaches.",
          languages: ["English", "Hindi", "Sanskrit"],
          consultationFee: 1200,
        },
        {
          id: "2",
          name: "Dr. Priya Patel",
          specialty: "Herbal Medicine",
          experience: "12 years",
          rating: 4.7,
          reviews: 98,
          available: true,
          image:
            "https://images.unsplash.com/photo-1594824476967-48c8b964273f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          bio: "Dr. Patel specializes in herbal formulations and has helped thousands of patients with skin disorders, digestive issues, and respiratory problems.",
          languages: ["English", "Gujarati", "Hindi"],
          consultationFee: 1000,
        },
        {
          id: "3",
          name: "Dr. Rajesh Kumar",
          specialty: "Panchakarma",
          experience: "20 years",
          rating: 4.9,
          reviews: 156,
          available: false,
          image:
            "https://images.unsplash.com/photo-1622253692010-333f2da6031d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          bio: "Dr. Kumar is a Panchakarma specialist with extensive experience in detoxification therapies and rejuvenation treatments.",
          languages: ["English", "Hindi", "Malayalam"],
          consultationFee: 1500,
        },
        {
          id: "4",
          name: "Dr. Meera Reddy",
          specialty: "Nutrition",
          experience: "8 years",
          rating: 4.6,
          reviews: 87,
          available: true,
          image:
            "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          bio: "Dr. Reddy focuses on Ayurvedic nutrition and lifestyle modifications to address metabolic disorders, weight management, and hormonal imbalances.",
          languages: ["English", "Telugu", "Hindi"],
          consultationFee: 900,
        },
        {
          id: "5",
          name: "Dr. Vikram Singh",
          specialty: "Yoga Therapy",
          experience: "10 years",
          rating: 4.8,
          reviews: 112,
          available: true,
          image:
            "https://images.unsplash.com/photo-1537368910025-700350fe46c7?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
          bio: "Dr. Singh combines traditional Ayurvedic principles with therapeutic yoga to treat musculoskeletal disorders, stress, and anxiety.",
          languages: ["English", "Hindi", "Punjabi"],
          consultationFee: 1100,
        },
      ]

      setDoctors(mockDoctors)
      setFilteredDoctors(mockDoctors)
    } catch (error) {
      console.error("Error fetching doctors:", error)
      toast({
        title: "Error",
        description: "Failed to load doctors",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filterDoctors = () => {
    let filtered = doctors

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (doctor) =>
          doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Apply specialty filter
    if (activeFilter !== "all") {
      filtered = filtered.filter((doctor) => doctor.specialty.toLowerCase().includes(activeFilter.toLowerCase()))
    }

    setFilteredDoctors(filtered)
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await fetchDoctors()
    setRefreshing(false)
  }

  const renderDoctorCard = ({ item }) => (
    <Card style={[styles.doctorCard, { backgroundColor: colors.card }]}>
      <CardContent style={styles.doctorCardContent}>
        <TouchableOpacity
          style={styles.doctorCardInner}
          onPress={() => navigation.navigate("DoctorDetail", { doctorId: item.id })}
          activeOpacity={0.7}
        >
          <View style={styles.doctorHeader}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.doctorImage} />
            ) : (
              <View style={[styles.doctorImagePlaceholder, { backgroundColor: colors.primary + "30" }]}>
                <Feather name="user" size={30} color={colors.primary} />
              </View>
            )}

            <View style={styles.doctorInfo}>
              <Text style={[styles.doctorName, { color: colors.text }]}>{item.name}</Text>
              <Text style={[styles.doctorSpecialty, { color: colors.primary }]}>{item.specialty}</Text>
              <View style={styles.doctorRating}>
                <Feather name="star" size={14} color="#FFD700" />
                <Text style={[styles.doctorRatingText, { color: colors.textSecondary }]}>
                  {item.rating} • {item.reviews} reviews
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.doctorDetails}>
            <View style={styles.doctorDetail}>
              <Feather name="clock" size={14} color={colors.primary} />
              <Text style={[styles.doctorDetailText, { color: colors.textSecondary }]}>{item.experience}</Text>
            </View>

            <View style={styles.doctorDetail}>
              <Feather name="dollar-sign" size={14} color={colors.primary} />
              <Text style={[styles.doctorDetailText, { color: colors.textSecondary }]}>
                ₹{item.consultationFee} per session
              </Text>
            </View>

            <View style={styles.doctorDetail}>
              <Feather
                name={item.available ? "check-circle" : "clock"}
                size={14}
                color={item.available ? "#4CAF50" : "#F44336"}
              />
              <Text style={[styles.doctorDetailText, { color: item.available ? "#4CAF50" : "#F44336" }]}>
                {item.available ? "Available Today" : "Not Available"}
              </Text>
            </View>
          </View>

          <View style={styles.doctorActions}>
            <TouchableOpacity
              style={[styles.viewProfileButton, { borderColor: colors.border }]}
              onPress={() => navigation.navigate("DoctorDetail", { doctorId: item.id })}
            >
              <Text style={[styles.viewProfileText, { color: colors.text }]}>View Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.bookButton,
                {
                  backgroundColor: item.available ? colors.primary : colors.border,
                  opacity: item.available ? 1 : 0.7,
                },
              ]}
              onPress={() => {
                if (item.available) {
                  navigation.navigate("BookConsultation", { doctorId: item.id })
                } else {
                  toast({
                    title: "Not Available",
                    description: "This doctor is not available for booking today",
                    variant: "destructive",
                  })
                }
              }}
              disabled={!item.available}
            >
              <Text style={styles.bookButtonText}>Book</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </CardContent>
    </Card>
  )

  const handleSearch = (text) => {
    setSearchQuery(text)
    filterDoctors()
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <View style={styles.headerContent}>
          <LottieView
            source={{ uri: "https://lottie.host/96ba2b76-008a-431b-b6e7-ff1dd153bc6e/SU80smw2lJ.lottie" }}
            autoPlay
            loop
            style={styles.headerLottie}
          />
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1} ellipsizeMode="tail">
            Ayurvedic Doctors
          </Text>
        </View>
      </View>

      <View style={[styles.searchContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.searchInputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={20} color={colors.primary} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search doctors by name or specialty..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text)
              if (text.length > 2 || text.length === 0) {
                handleSearch(text)
              }
            }}
          />
          {searchQuery ? (
            <TouchableOpacity style={styles.clearButton} onPress={() => setSearchQuery("")}>
              <Feather name="x" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={specialties}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.filtersScrollContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterButton,
                { backgroundColor: colors.card, borderColor: colors.border },
                activeFilter === item.id && [styles.activeFilterButton, { backgroundColor: colors.primary }],
              ]}
              onPress={() => setActiveFilter(item.id)}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: colors.textSecondary },
                  activeFilter === item.id && [styles.activeFilterText, { color: "#fff" }],
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading doctors...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredDoctors}
          renderItem={renderDoctorCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="user-x" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {searchQuery ? "No doctors found matching your search" : "No doctors available at the moment"}
              </Text>
              <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.primary }]} onPress={onRefresh}>
                <Text style={styles.retryButtonText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === "ios" ? 10 : 40,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerLottie: {
    width: 60,
    height: 60,
    marginRight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 56,
    fontSize: 16,
  },
  clearButton: {
    padding: 8,
  },
  filtersContainer: {
    marginBottom: 20,
  },
  filtersScrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 30,
    marginRight: 10,
    borderWidth: 1,
  },
  activeFilterButton: {
    borderWidth: 0,
  },
  filterText: {
    fontSize: 14,
    fontWeight: "500",
  },
  activeFilterText: {
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
  },
  doctorCard: {
    marginBottom: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
  },
  doctorCardContent: {
    padding: 0,
  },
  doctorCardInner: {
    padding: 16,
  },
  doctorHeader: {
    flexDirection: "row",
    marginBottom: 16,
  },
  doctorImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  doctorImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  doctorInfo: {
    flex: 1,
    justifyContent: "center",
  },
  doctorName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  doctorSpecialty: {
    fontSize: 15,
    marginBottom: 8,
    fontWeight: "500",
  },
  doctorRating: {
    flexDirection: "row",
    alignItems: "center",
  },
  doctorRatingText: {
    fontSize: 14,
    marginLeft: 6,
  },
  doctorDetails: {
    marginBottom: 20,
    backgroundColor: "rgba(0,0,0,0.02)",
    padding: 12,
    borderRadius: 12,
  },
  doctorDetail: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  doctorDetailText: {
    fontSize: 14,
    marginLeft: 10,
    fontWeight: "500",
  },
  doctorActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  viewProfileButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    marginRight: 8,
  },
  viewProfileText: {
    fontSize: 15,
    fontWeight: "600",
  },
  bookButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginLeft: 8,
  },
  bookButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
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
    marginBottom: 24,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
})

export default DoctorsScreen
