import { Text, TouchableOpacity, ScrollView, StyleSheet, View } from "react-native"
import { Feather } from "@expo/vector-icons"
import SectionHeader from "./SectionHeader"
import { LinearGradient } from "expo-linear-gradient"

const CategoriesSection = ({ categories, navigation, colors }) => {
  // Function to generate a lighter shade of the color
  const getLighterShade = (hexColor) => {
    // Convert hex to RGB
    let r = Number.parseInt(hexColor.slice(1, 3), 16)
    let g = Number.parseInt(hexColor.slice(3, 5), 16)
    let b = Number.parseInt(hexColor.slice(5, 7), 16)

    // Make it lighter
    r = Math.min(255, r + 40)
    g = Math.min(255, g + 40)
    b = Math.min(255, b + 40)

    // Convert back to hex
    return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`
  }

  return (
    <>
      {/* <SectionHeader title="Categories" onSeeAllPress={() => navigation.navigate("Cards")} colors={colors} /> */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScrollContainer}
      >
        {categories.map((category) => {
          const lighterShade = getLighterShade(category.color)

          return (
            <TouchableOpacity
              key={category.id}
              style={styles.categoryButtonContainer}
              onPress={() => navigation.navigate("Cards", { category: category.name })}
            >
              <LinearGradient
                colors={[category.color, lighterShade]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.categoryButton}
              >
                <View style={styles.iconContainer}>
                  <Feather name={category.icon} size={20} color="#fff" />
                </View>
                <Text style={styles.categoryText}>{category.name}</Text>
              </LinearGradient>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  categoriesScrollContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  categoryButtonContainer: {
    marginRight: 12,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  categoryText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
})

export default CategoriesSection
