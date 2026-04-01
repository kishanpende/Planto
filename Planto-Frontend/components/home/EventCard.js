import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native"
import { Feather } from "@expo/vector-icons"

const EventCard = ({
  title,
  date,
  time,
  image,
  isFavorite = false,
  onPress,
  onToggleFavorite,
  colors,
  backgroundColor,
}) => {
  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: backgroundColor || colors?.card || "#fff" }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {image && <Image source={{ uri: image }} style={styles.image} />}

      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: colors?.text || "#000" }]}>{title}</Text>
          <Text style={[styles.dateTime, { color: colors?.textSecondary || "#666" }]}>
            {date}, {time}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={onToggleFavorite}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather
            name={isFavorite ? "heart" : "heart"}
            size={18}
            color={isFavorite ? "#FF5252" : colors?.textSecondary || "#666"}
            style={{ opacity: isFavorite ? 1 : 0.5 }}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 120,
    resizeMode: "cover",
  },
  content: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  dateTime: {
    fontSize: 13,
  },
  favoriteButton: {
    padding: 4,
  },
})

export default EventCard
