import { View, Text, StyleSheet, Animated, Dimensions } from "react-native"

const { width } = Dimensions.get("window")

const ProgressBar = ({ progress, total, current, colors }) => {
  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  })

  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={[styles.progressText, { color: colors.text }]}>
          {current} of {total}
        </Text>
      </View>

      <View style={[styles.progressBackground, { backgroundColor: colors.border }]}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              backgroundColor: colors.primary,
              width: progressWidth,
            },
          ]}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "500",
  },
  progressBackground: {
    height: 8,
    borderRadius: 4,
    width: "100%",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
})

export default ProgressBar
