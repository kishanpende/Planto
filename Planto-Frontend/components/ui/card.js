import { View, StyleSheet, TouchableOpacity } from "react-native"

export const Card = ({ style, children, onPress }) => {
  const CardComponent = onPress ? TouchableOpacity : View

  return (
    <CardComponent style={[styles.card, style]} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      {children}
    </CardComponent>
  )
}

export const CardContent = ({ style, children }) => {
  return <View style={[styles.cardContent, style]}>{children}</View>
}

export const CardHeader = ({ style, children }) => {
  return <View style={[styles.cardHeader, style]}>{children}</View>
}

export const CardFooter = ({ style, children }) => {
  return <View style={[styles.cardFooter, style]}>{children}</View>
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    overflow: "hidden",
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },
  cardFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
  },
})
