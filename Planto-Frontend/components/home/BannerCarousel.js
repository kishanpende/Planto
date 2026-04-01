import { View, TouchableOpacity, Text, Image, StyleSheet, Dimensions } from "react-native"
import { Feather } from "@expo/vector-icons"
import Carousel from "../Carousel"
import { LinearGradient } from "expo-linear-gradient"

const { width } = Dimensions.get("window")

const BannerCarousel = ({ banners, navigation }) => {
  return (
    <View style={styles.carouselContainer}>
      <Carousel
        data={banners}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.bannerItem}
            onPress={() => navigation.navigate(item.link)}
            activeOpacity={0.9}
          >
            <Image source={{ uri: item.image }} style={styles.bannerImage} />

            <LinearGradient colors={["transparent", "rgba(0,0,0,0.7)"]} style={styles.bannerOverlay}>
              <View style={styles.bannerContent}>
                <Text style={styles.bannerTitle}>{item.title}</Text>
                <Text style={styles.bannerDescription}>{item.description}</Text>
                <TouchableOpacity
                  style={styles.bannerButton}
                  onPress={() => navigation.navigate(item.link)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.bannerButtonText}>{item.action}</Text>
                  <Feather name="chevron-right" size={14} color="#fff" style={{ marginLeft: 2 }} />
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}
        showDots={true}
        dotStyle={styles.dot}
        activeDotStyle={styles.activeDot}
        containerStyle={styles.carousel}
        autoPlay={true}
        interval={4000}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  carouselContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
    marginTop: 28,
  },
  carousel: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  bannerItem: {
    height: 200,
    borderRadius: 16,
    overflow: "hidden",
    width: "100%",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
  },
  bannerContent: {
    padding: 20,
  },
  bannerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 6,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  bannerDescription: {
    color: "rgba(255, 255, 255, 0.9)",
    fontSize: 14,
    marginBottom: 12,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  bannerButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  bannerButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    marginHorizontal: 3,
  },
  activeDot: {
    width: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#fff",
  },
})

export default BannerCarousel
