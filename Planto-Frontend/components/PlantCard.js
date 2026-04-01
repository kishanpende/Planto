import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../config"

const PlantCard = ({ plant, onPress, style }) => {
  // Determine rarity color
  const getRarityColor = (rarity) => {
    switch (rarity?.toLowerCase()) {
      case "common":
        return "#95a5a6"
      case "uncommon":
        return "#3498db"
      case "rare":
        return "#9b59b6"
      case "epic":
        return "#f39c12"
      case "legendary":
        return "#e74c3c"
      default:
        return "#95a5a6"
    }
  }

  return (
    <TouchableOpacity style={[styles.container, style]} onPress={onPress} activeOpacity={0.8}>
      {plant.image ? (
        <Image source={{ uri: plant.image }} style={styles.image} />
      ) : (
        <View style={styles.placeholderImage}>
          <Feather name="image" size={30} color="#fff" />
        </View>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {plant.name}
        </Text>

        <View style={styles.detailsContainer}>
          <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(plant.rarity) }]}>
            <Text style={styles.rarityText}>{plant.rarity || "Common"}</Text>
          </View>

          {plant.discovered && (
            <View style={styles.discoveredBadge}>
              <Feather name="check-circle" size={12} color="#fff" />
              <Text style={styles.discoveredText}>Discovered</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: "100%",
    height: 150,
    resizeMode: "cover",
  },
  placeholderImage: {
    width: "100%",
    height: 150,
    backgroundColor: "#95a5a6",
    justifyContent: "center",
    alignItems: "center",
  },
  infoContainer: {
    padding: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 8,
  },
  detailsContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  rarityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  rarityText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  discoveredBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  discoveredText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
})

export default PlantCard
