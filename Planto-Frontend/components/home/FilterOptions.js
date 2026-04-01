import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native"
import { LinearGradient } from "expo-linear-gradient"

const FilterOptions = ({ filterOptions, activeFilter, setActiveFilter, colors }) => {
  return (
    <View style={styles.filterContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScrollContainer}
      >
        {filterOptions.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            style={styles.filterButtonWrapper}
            onPress={() => setActiveFilter(filter.id)}
          >
            {activeFilter === filter.id ? (
              <LinearGradient
                colors={[colors.primary, colors.primary + "CC"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.filterButton}
              >
                <Text style={styles.activeFilterText}>{filter.name}</Text>
              </LinearGradient>
            ) : (
              <View style={[styles.filterButton, { backgroundColor: "rgba(0, 0, 0, 0.05)" }]}>
                <Text style={[styles.filterText, { color: colors.textSecondary }]}>{filter.name}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  filterContainer: {
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  filterScrollContainer: {
    paddingBottom: 8,
  },
  filterButtonWrapper: {
    marginRight: 10,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filterButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  filterText: {
    fontSize: 14,
    fontWeight: "500",
  },
  activeFilterText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
})

export default FilterOptions
