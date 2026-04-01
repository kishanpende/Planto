"use client"

import { useState } from "react"
import { View, StyleSheet } from "react-native"
import { useTheme } from "../context/ThemeContext"
import { useNavigation } from "@react-navigation/native"

// Import components
import SearchBar from "../components/SearchBar"
import SearchModal from "../components/SearchModal"
import VoiceSearchModal from "../components/VoiceSearchModal"
import ImageSearchModal from "../components/ImageSearchModal"
import SearchOptionsModal from "../components/SearchOptionsModal"

const SearchIntegration = () => {
  const { colors } = useTheme()
  const navigation = useNavigation()

  // States for modals
  const [showSearchModal, setShowSearchModal] = useState(false)
  const [showVoiceModal, setShowVoiceModal] = useState(false)
  const [showImageModal, setShowImageModal] = useState(false)
  const [showSearchOptions, setShowSearchOptions] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  // Handle search
  const handleSearch = (query) => {
    console.log("Searching for:", query)
    setSearchQuery(query)
    // Additional search logic here
  }

  // Handle voice search result
  const handleVoiceResult = (result) => {
    console.log("Voice search result:", result)
    setSearchQuery(result)
    setShowSearchModal(true)
  }

  // Handle image search result
  const handleImageResult = (imageUri) => {
    console.log("Image search with:", imageUri)
    // Navigate to plant scan result screen or handle image search
    if (navigation) {
      navigation.navigate("PlantScanScreen", { imageUri })
    }
  }

  // Handle search option selection
  const handleSearchOptionSelect = (option) => {
    console.log("Selected search option:", option)

    switch (option) {
      case "voice":
        setShowVoiceModal(true)
        break
      case "image":
        setShowImageModal(true)
        break
      case "text":
        setShowSearchModal(true)
        break
      case "scan":
        if (navigation) {
          navigation.navigate("PlantScanScreen")
        }
        break
      default:
        break
    }
  }

  // Set up global handlers for SearchBar
  global.handleVoiceSearch = () => {
    setShowVoiceModal(true)
  }

  global.handleImageSearch = () => {
    setShowImageModal(true)
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* SearchBar Component */}
      <SearchBar colors={colors} setShowSearchModal={setShowSearchModal} setShowSearchOptions={setShowSearchOptions} />

      {/* Search Modal */}
      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        initialQuery={searchQuery}
        onSearch={handleSearch}
      />

      {/* Voice Search Modal */}
      <VoiceSearchModal
        visible={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onResult={handleVoiceResult}
      />

      {/* Image Search Modal */}
      <ImageSearchModal
        visible={showImageModal}
        onClose={() => setShowImageModal(false)}
        onImageSelect={handleImageResult}
      />

      {/* Search Options Modal */}
      <SearchOptionsModal
        visible={showSearchOptions}
        onClose={() => setShowSearchOptions(false)}
        onSelectOption={handleSearchOptionSelect}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})

export default SearchIntegration
