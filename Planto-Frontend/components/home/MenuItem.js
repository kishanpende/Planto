import { TouchableOpacity, Text, StyleSheet } from "react-native"
import { Feather } from "@expo/vector-icons"

const MenuItem = ({ icon, title, onPress, colors, isActive = false }) => {
  return (
    <TouchableOpacity
      style={[styles.menuItem, isActive && { backgroundColor: `${colors.primary}15` }]}
      onPress={onPress}
    >
      <Feather name={icon} size={22} color={isActive ? colors.primary : colors.text} />
      <Text style={[styles.menuItemText, { color: isActive ? colors.primary : colors.text }]}>{title}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginVertical: 2,
  },
  menuItemText: {
    fontSize: 16,
    marginLeft: 16,
    fontWeight: "500",
  },
})

export default MenuItem
