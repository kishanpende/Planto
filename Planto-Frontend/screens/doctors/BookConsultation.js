import React from "react"
import { View, Text, StyleSheet } from "react-native"
import { useRoute } from "@react-navigation/native"
import { COLORS } from "../../config"

const BookConsultation = () => {
  const route = useRoute()
  const { doctorId } = route.params || {}

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Book Consultation</Text>
      <Text style={styles.text}>Booking consultation with doctor ID: {doctorId}</Text>
      {/* Add form and booking logic here */}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    color: COLORS.text,
  },
  text: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
})

export default BookConsultation
