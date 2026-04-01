import { View, Text, TouchableOpacity, StyleSheet, Animated, Image } from "react-native"
import { Feather } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useNavigation } from "@react-navigation/native"

const Header = ({ user, toggleTheme, theme, colors, setShowSideMenu, headerHeight, headerOpacity }) => {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()

  return (
    <Animated.View
      style={[
        styles.animatedHeader,
        {
          backgroundColor: colors.background,
          height: headerHeight,
          opacity: headerOpacity,
          paddingTop: insets.top,
        },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.menuButton, { backgroundColor: colors.card }]}
          onPress={() => setShowSideMenu(true)}
        >
          <Feather name="menu" size={20} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.userInfoContainer}>
          {user?.profileImage ? (
            <Image source={{ uri: user.profileImage }} style={styles.profileImage} />
          ) : user?.name ? (
            <View style={[styles.profileImagePlaceholder, { backgroundColor: colors.primary + "20" }]}>
              <Text style={[styles.profileInitial, { color: colors.primary }]}>{user.name.charAt(0)}</Text>
            </View>
          ) : (
            <Image source={{ uri: "https://www.iconpacks.net/icons/2/free-user-icon-3297-thumb.png" }} style={styles.profileImage} />
          )}

          <View style={styles.userTextContainer}>
            <Text style={[styles.userName, { color: colors.text }]}>Hello, {user?.name || "User"}!</Text>
            <Text style={[styles.userRole, { color: colors.textSecondary }]}>Ready to explore PlantO</Text>
          </View>
        </View>

        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: colors.card }]}
            onPress={() => navigation.navigate("Main", { screen: "Notifications" })}
          >
            <Feather name="bell" size={24} color={colors.text} />
            <View style={[styles.notificationBadge, { backgroundColor: "#22C55E" }]} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.card }]} onPress={toggleTheme}>
            <Feather name={theme === "dark" ? "sun" : "moon"} size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  animatedHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  userInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  profileImagePlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  profileInitial: {
    fontSize: 18,
    fontWeight: "600",
  },
  userTextContainer: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
  },
  userRole: {
    fontSize: 13,
    opacity: 0.7,
  },
  headerButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  notificationBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
})

export default Header