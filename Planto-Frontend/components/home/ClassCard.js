import { View, Text, StyleSheet, TouchableOpacity } from "react-native"
import { Feather } from "@expo/vector-icons"

const ClassCard = ({ title, time, teacher, teacherImage, isCompleted = false, onPress, colors }) => {
  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors?.primary + "10" || "#E8F5E9" }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Feather name="calendar" size={20} color={colors?.primary || "#4CAF50"} />
        </View>

        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: colors?.text || "#000" }]}>{title}</Text>
          <Text style={[styles.time, { color: colors?.textSecondary || "#666" }]}>{time}</Text>

          {teacher && (
            <View style={styles.teacherContainer}>
              <View style={styles.teacherImagePlaceholder}>
                <Text style={styles.teacherInitial}>{teacher.charAt(0)}</Text>
              </View>
              <Text style={[styles.teacherName, { color: colors?.textSecondary || "#666" }]}>{teacher}</Text>
            </View>
          )}
        </View>
      </View>

      {isCompleted && (
        <View style={[styles.completedBadge, { backgroundColor: colors?.primary || "#4CAF50" }]}>
          <Feather name="check" size={14} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  content: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  time: {
    fontSize: 13,
    marginBottom: 8,
  },
  teacherContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  teacherImagePlaceholder: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  teacherInitial: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
  },
  teacherName: {
    fontSize: 13,
  },
  completedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
})

export default ClassCard
