import { ScrollView, TouchableOpacity, View, Text, Image, StyleSheet } from "react-native"
import { Feather } from "@expo/vector-icons"
import SectionHeader from "./SectionHeader"
import { LinearGradient } from "expo-linear-gradient"

const DoctorsSection = ({ doctors, navigation, colors }) => {
  return (
    <>
      <SectionHeader
        title="Top Ayurvedic Doctors"
        onSeeAllPress={() => navigation.navigate("Doctors")}
        colors={colors}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.doctorsScrollContainer}
      >
        {doctors.map((doctor) => (
          <TouchableOpacity
            key={doctor.id}
            style={[styles.doctorCard, { backgroundColor: colors.card }]}
            onPress={() => navigation.navigate("DoctorDetail", { doctorId: doctor.id })}
          >
            <View style={styles.doctorImageContainer}>
              {doctor.image ? (
                <Image source={{ uri: doctor.image }} style={styles.doctorImage} />
              ) : (
                <View style={[styles.doctorImagePlaceholder, { backgroundColor: colors.border }]}>
                  <Feather name="user" size={24} color="#fff" />
                </View>
              )}
            </View>

            <View style={styles.doctorInfo}>
              <Text style={[styles.doctorName, { color: colors.text }]} numberOfLines={1}>
                {doctor.name}
              </Text>
              <Text style={[styles.doctorSpecialty, { color: colors.primary }]} numberOfLines={1}>
                {doctor.specialty}
              </Text>
              <View style={styles.doctorRating}>
                <Feather name="star" size={12} color="#f1c40f" />
                <Text style={[styles.doctorRatingText, { color: colors.textSecondary }]}>
                  {doctor.rating} • {doctor.experience}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.consultButton}
              onPress={() => navigation.navigate("BookConsultation", { doctorId: doctor.id })}
            >
              <LinearGradient
                colors={[colors.primary, colors.primary + "CC"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradientButton}
              >
                <Text style={styles.consultButtonText}>Consult</Text>
              </LinearGradient>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  doctorsScrollContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  doctorCard: {
    width: 200,
    borderRadius: 16,
    overflow: "hidden",
    marginRight: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    padding: 16,
  },
  doctorImageContainer: {
    alignItems: "center",
    marginBottom: 12,
  },
  doctorImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  doctorImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  doctorInfo: {
    alignItems: "center",
    marginBottom: 16,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  doctorSpecialty: {
    fontSize: 14,
    marginBottom: 6,
    textAlign: "center",
  },
  doctorRating: {
    flexDirection: "row",
    alignItems: "center",
  },
  doctorRatingText: {
    fontSize: 12,
    marginLeft: 4,
  },
  consultButton: {
    borderRadius: 25,
    overflow: "hidden",
  },
  gradientButton: {
    paddingVertical: 10,
    alignItems: "center",
  },
  consultButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
})

export default DoctorsSection
