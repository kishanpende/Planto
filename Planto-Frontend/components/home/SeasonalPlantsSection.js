import { View, Text, TouchableOpacity, Image, StyleSheet, ScrollView } from "react-native"
import { Feather } from "@expo/vector-icons"
import SectionHeader from "./SectionHeader"
import { LinearGradient } from "expo-linear-gradient"

const SeasonalPlantsSection = ({ seasonalPlants, navigation, colors }) => {
  return (
    <>
      <SectionHeader
        title="Seasonal Plants"
        onSeeAllPress={() => navigation.navigate("Cards", { filter: "seasonal" })}
        colors={colors}
      />

      <View style={styles.seasonalContainer}>
        <LinearGradient colors={[colors.primary + "20", colors.primary + "05"]} style={styles.seasonalBackground}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.seasonalScrollContainer}
          >
            {seasonalPlants.map((plant) => (
              <TouchableOpacity
                key={plant._id}
                style={[styles.seasonalCard, { backgroundColor: colors.card }]}
                onPress={() => navigation.navigate("PlantDetail", { plantId: plant._id })}
              >
                <View style={styles.seasonalImageContainer}>
                  {plant.image ? (
                    <Image source={{ uri: plant.image }} style={styles.seasonalImage} />
                  ) : (
                    <View style={[styles.seasonalImagePlaceholder, { backgroundColor: colors.border }]}>
                      <Feather name="image" size={24} color="#fff" />
                    </View>
                  )}
                </View>
                <View style={styles.seasonalInfo}>
                  <Text style={[styles.seasonalName, { color: colors.text }]} numberOfLines={1}>
                    {plant.name}
                  </Text>
                  <Text style={[styles.seasonalDescription, { color: colors.textSecondary }]} numberOfLines={2}>
                    {plant.shortDescription || "Best harvested this season"}
                  </Text>
                  <View style={styles.seasonalFooter}>
                    <View style={[styles.seasonBadge, { backgroundColor: colors.primary + "15" }]}>
                      <Text style={[styles.seasonText, { color: colors.primary }]}>
                        {plant.season || "Current Season"}
                      </Text>
                    </View>
                    <Feather name="chevron-right" size={16} color={colors.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </LinearGradient>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  seasonalContainer: {
    marginBottom: 24,
  },
  seasonalBackground: {
    borderRadius: 10,
    paddingVertical: 16,
    marginHorizontal: 16,
  },
  seasonalScrollContainer: {
    paddingHorizontal: 16,
  },
  seasonalCard: {
    width: 280,
    borderRadius: 10, 
    overflow: "hidden",
    marginRight: 16,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  seasonalImageContainer: {
    width: 100,
    height: 100,
  },
  seasonalImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  seasonalImagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  seasonalInfo: {
    flex: 1,
    padding: 12,
    justifyContent: "space-between",
  },
  seasonalName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  seasonalDescription: {
    fontSize: 12,
    marginBottom: 8,
  },
  seasonalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  seasonBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  seasonText: {
    fontSize: 10,
    fontWeight: "500",
  },
})

export default SeasonalPlantsSection
