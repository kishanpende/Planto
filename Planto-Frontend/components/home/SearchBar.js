"use client"

import { View, TouchableOpacity, StyleSheet, Platform, TextInput } from "react-native"
import { Feather } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { useState, useRef, useEffect } from "react"

const SearchBar = ({ colors, setShowSearchModal, setShowSearchOptions }) => {
  const [query, setQuery] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef(null)

  // Define the search functions that will be used globally
  useEffect(() => {
    // Define global handlers that can be accessed from any component
    global.handleVoiceSearch = () => {
      console.log("Voice search triggered")
      // This will be handled by the parent component
      if (typeof setShowSearchModal === "function") {
        setShowSearchModal(true)
      }
    }

    global.handleImageSearch = () => {
      console.log("Image search triggered")
      // This will be handled by the parent component
    }

    global.handleFileUpload = () => {
      console.log("File upload triggered")
      // This will be handled by the parent component
    }

    return () => {
      // Clean up global handlers when component unmounts
      delete global.handleVoiceSearch
      delete global.handleImageSearch
      delete global.handleFileUpload
    }
  }, [setShowSearchModal])

  const handleSubmit = () => {
    if (query.trim()) {
      if (typeof setShowSearchModal === "function") {
        setShowSearchModal(true)
      }
    }
  }

  const handleClear = () => {
    setQuery("")
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  const handleVoiceSearchClick = () => {
    if (global.handleVoiceSearch) {
      global.handleVoiceSearch()
    }
  }

  const handleCameraClick = () => {
    if (global.handleImageSearch) {
      global.handleImageSearch()
    } else if (typeof setShowSearchOptions === "function") {
      setShowSearchOptions(true)
    }
  }

  return (
    <View style={[styles.searchWrapper, { backgroundColor: colors?.background || "#f9f9f9" }]}>
      <View
        style={[
          styles.searchContainer,
          { backgroundColor: colors?.card || "#f5f5f5" },
          isFocused && { borderColor: colors?.primary || "#4CAF50", borderWidth: 1 },
        ]}
      >
        <View style={styles.searchBar}>
          <Feather name="search" size={18} color={colors?.textSecondary || "#757575"} />
          <TextInput
            ref={inputRef}
            style={[styles.searchInput, { color: colors?.text || "#212121" }]}
            placeholder="Search for plants..."
            placeholderTextColor={colors?.textSecondary || "#757575"}
            value={query}
            onChangeText={setQuery}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onSubmitEditing={handleSubmit}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
              <Feather name="x" size={16} color={colors?.textSecondary || "#757575"} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.searchActions}>
          <TouchableOpacity
            style={[styles.searchActionButton, { backgroundColor: (colors?.primary || "#4CAF50") + "15" }]}
            onPress={handleVoiceSearchClick}
            activeOpacity={0.7}
          >
            <Feather name="mic" size={16} color={colors?.primary || "#4CAF50"} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.searchActionButtonGradient} onPress={handleCameraClick} activeOpacity={0.7}>
            <LinearGradient
              colors={[colors?.primary || "#4CAF50", (colors?.primary || "#4CAF50") + "CC"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientButton}
            >
              <Feather name="camera" size={16} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  searchWrapper: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 92 : 99,
    paddingBottom: 8,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#f5f5f5",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    marginHorizontal: 4,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    height: Platform.OS === "ios" ? 24 : 40,
  },
  clearButton: {
    padding: 4,
  },
  searchActions: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 10,
    gap: 8,
  },
  searchActionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
  searchActionButtonGradient: {
    width: 34,
    height: 34,
    borderRadius: 17,
    overflow: "hidden",
  },
  gradientButton: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
})

export default SearchBar
