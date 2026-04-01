import { View, Text, StyleSheet } from "react-native"
import { Feather } from "@expo/vector-icons"

const PlantMetrics = ({ metrics, colors }) => {
  return (
    <View style={styles.container}>
      {metrics.map((metric, index) => (
        <View key={index} style={styles.metricItem}>
          <View style={[styles.iconContainer, { backgroundColor: colors?.primary + "15" || "#4CAF5015" }]}>
            <Feather name={metric.icon} size={18} color={colors?.primary || "#4CAF50"} />
          </View>
          <Text style={[styles.value, { color: colors?.text || "#333" }]}>{metric.value}</Text>
          <Text style={[styles.label, { color: colors?.textSecondary || "#666" }]}>{metric.label}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  metricItem: {
    alignItems: "center",
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  value: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 2,
  },
  label: {
    fontSize: 12,
  },
})

export default PlantMetrics
