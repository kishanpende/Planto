import { TouchableOpacity, View, Text, Image, StyleSheet } from "react-native"
import { Feather } from "@expo/vector-icons"

const PlantCard = ({ plant, onPress, colors, cardWidth }) => {
  return (
    <TouchableOpacity style={[styles.plantCard, { backgroundColor: colors.card, width: cardWidth }]} onPress={onPress}>
      {plant.image ? (
        <Image source={{ uri: plant.image }} style={styles.plantImage} />
      ) : (
        <View style={[styles.plantImagePlaceholder, { backgroundColor: colors.border }]}>
          <Feather name="image" size={24} color="#fff" />
        </View>
      )}

      <View style={styles.plantInfo}>
        <Text style={[styles.plantName, { color: colors.text }]} numberOfLines={1}>
          {plant.name}
        </Text>
        <View style={[styles.plantRarity, { backgroundColor: `${colors.primary}20` }]}>
          <Text style={[styles.plantRarityText, { color: colors.primary }]}>{plant.rarity || "Common"}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  plantCard: {
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  plantImage: {
    width: "100%",
    height: 100,
    resizeMode: "cover",
  },
  plantImagePlaceholder: {
    width: "100%",
    height: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  plantInfo: {
    padding: 10,
  },
  plantName: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  plantRarity: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  plantRarityText: {
    fontSize: 10,
    fontWeight: "500",
  },
})

export default PlantCard
