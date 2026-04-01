import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions } from "react-native"
import { Feather } from "@expo/vector-icons"

const { width } = Dimensions.get("window")

const LeaderboardWidget = ({ topUsers, currentUser, onViewAll, colors }) => {
  // Ensure we have exactly 3 top users
  const top3Users = topUsers.slice(0, 3)
  while (top3Users.length < 3) {
    top3Users.push(null) // Add empty slots if needed
  }

  // Reorder to show 2nd, 1st, 3rd
  const orderedUsers = [top3Users[1], top3Users[0], top3Users[2]]

  const renderUserAvatar = (user, size, rank) => {
    if (!user) return <View style={[styles.emptyAvatar, { width: size, height: size }]} />

    return (
      <View>
        {user.avatar ? (
          <Image source={{ uri: user.avatar }} style={[styles.avatar, { width: size, height: size }]} />
        ) : (
          <View style={[styles.avatarPlaceholder, { width: size, height: size, backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>{user.name?.charAt(0) || "?"}</Text>
          </View>
        )}
        {rank === 1 && (
          <View style={styles.crownContainer}>
            <Feather name="award" size={24} color="#FFD700" />
          </View>
        )}
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Leaderboard</Text>
        <TouchableOpacity onPress={onViewAll} style={styles.viewAllButton}>
          <Text style={styles.viewAllText}>View All</Text>
          <Feather name="chevron-right" size={16} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* User rank info */}
      <View style={[styles.userRankCard, { backgroundColor: colors.card + "CC" }]}>
        <Feather name="award" size={16} color="#FFD700" />
        <Text style={styles.userRankText}>
          You are doing better than {currentUser?.percentile || 40}% of other players!
        </Text>
      </View>

      {/* Top 3 users */}
      <View style={styles.podiumContainer}>
        {/* Second place */}
        <View style={styles.podiumUser}>
          {renderUserAvatar(orderedUsers[0], 60, 2)}
          <Text style={styles.podiumName} numberOfLines={1}>
            {orderedUsers[0]?.name || "---"}
          </Text>
          <Text style={styles.podiumScore}>{orderedUsers[0]?.score || "---"} XP</Text>
          <View style={[styles.podiumBase, styles.podiumSecond]}>
            <Text style={styles.podiumRank}>2</Text>
          </View>
        </View>

        {/* First place */}
        <View style={styles.podiumUser}>
          {renderUserAvatar(orderedUsers[1], 80, 1)}
          <Text style={styles.podiumName} numberOfLines={1}>
            {orderedUsers[1]?.name || "---"}
          </Text>
          <Text style={styles.podiumScore}>{orderedUsers[1]?.score || "---"} XP</Text>
          <View style={[styles.podiumBase, styles.podiumFirst]}>
            <Text style={styles.podiumRank}>1</Text>
          </View>
        </View>

        {/* Third place */}
        <View style={styles.podiumUser}>
          {renderUserAvatar(orderedUsers[2], 60, 3)}
          <Text style={styles.podiumName} numberOfLines={1}>
            {orderedUsers[2]?.name || "---"}
          </Text>
          <Text style={styles.podiumScore}>{orderedUsers[2]?.score || "---"} XP</Text>
          <View style={[styles.podiumBase, styles.podiumThird]}>
            <Text style={styles.podiumRank}>3</Text>
          </View>
        </View>
      </View>

      {/* Current user rank */}
      <View style={[styles.currentUserContainer, { backgroundColor: colors.card }]}>
        <Text style={[styles.rankNumber, { color: colors.text }]}>{currentUser?.rank || "?"}</Text>
        <View style={styles.currentUserInfo}>
          {currentUser?.avatar ? (
            <Image source={{ uri: currentUser.avatar }} style={styles.currentUserAvatar} />
          ) : (
            <View style={[styles.currentUserAvatarPlaceholder, { backgroundColor: colors.primary }]}>
              <Text style={styles.currentUserAvatarText}>{currentUser?.name?.charAt(0) || "?"}</Text>
            </View>
          )}
          <View style={styles.currentUserTextContainer}>
            <Text style={[styles.currentUserName, { color: colors.text }]}>{currentUser?.name || "You"}</Text>
            <Text style={[styles.currentUserScore, { color: colors.textSecondary }]}>
              {currentUser?.score || 0} points
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: "hidden",
    marginVertical: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  viewAllText: {
    color: "#fff",
    marginRight: 4,
  },
  userRankCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 12,
  },
  userRankText: {
    color: "#fff",
    marginLeft: 8,
    fontWeight: "500",
    flex: 1,
  },
  podiumContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  podiumUser: {
    alignItems: "center",
    marginHorizontal: 5,
  },
  avatar: {
    borderRadius: 100,
    borderWidth: 2,
    borderColor: "#fff",
  },
  avatarPlaceholder: {
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "bold",
  },
  emptyAvatar: {
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  crownContainer: {
    position: "absolute",
    top: -15,
    alignSelf: "center",
  },
  podiumName: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 12,
    marginTop: 8,
    maxWidth: 80,
    textAlign: "center",
  },
  podiumScore: {
    color: "#fff",
    fontSize: 10,
    opacity: 0.8,
  },
  podiumBase: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginTop: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  podiumFirst: {
    backgroundColor: "#FFD700",
  },
  podiumSecond: {
    backgroundColor: "#C0C0C0",
  },
  podiumThird: {
    backgroundColor: "#CD7F32",
  },
  podiumRank: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
  currentUserContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  rankNumber: {
    fontSize: 18,
    fontWeight: "bold",
    width: 30,
    textAlign: "center",
  },
  currentUserInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
  },
  currentUserAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  currentUserAvatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  currentUserAvatarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  currentUserTextContainer: {
    marginLeft: 12,
  },
  currentUserName: {
    fontWeight: "600",
    fontSize: 16,
  },
  currentUserScore: {
    fontSize: 14,
  },
})

export default LeaderboardWidget
