"use client"

import { useState, useRef, useEffect } from "react"
import { View, ScrollView, Dimensions, StyleSheet, TouchableOpacity, Animated } from "react-native"

const { width } = Dimensions.get("window")

const Carousel = ({
  data,
  renderItem,
  autoPlay = true,
  interval = 3000,
  showDots = true,
  itemWidth = width - 32, // Default to screen width minus padding
  containerStyle = {},
  dotStyle = {},
  activeDotStyle = {},
}) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const scrollViewRef = useRef(null)
  const scrollX = useRef(new Animated.Value(0)).current
  const timerRef = useRef(null)

  // Calculate the offset for each item
  const getItemOffset = (index) => {
    return index * itemWidth
  }

  // Handle scroll end to determine the active index
  const handleScrollEnd = (event) => {
    const contentOffset = event.nativeEvent.contentOffset.x
    const index = Math.round(contentOffset / itemWidth)
    setActiveIndex(index)
  }

  // Scroll to a specific index
  const scrollToIndex = (index) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        x: getItemOffset(index),
        animated: true,
      })
    }
  }

  // Auto play functionality
  useEffect(() => {
    if (autoPlay && data.length > 1) {
      timerRef.current = setInterval(() => {
        const nextIndex = (activeIndex + 1) % data.length
        scrollToIndex(nextIndex)
        setActiveIndex(nextIndex)
      }, interval)
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [activeIndex, autoPlay, data.length, interval])

  // Render indicator dots
  const renderDots = () => {
    return (
      <View style={styles.dotsContainer}>
        {data.map((_, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.dot,
              dotStyle,
              activeIndex === index && styles.activeDot,
              activeIndex === index && activeDotStyle,
            ]}
            onPress={() => {
              scrollToIndex(index)
              setActiveIndex(index)
            }}
          />
        ))}
      </View>
    )
  }

  return (
    <View style={[styles.container, containerStyle]}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={itemWidth}
        snapToAlignment="center"
        contentContainerStyle={styles.scrollViewContent}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
      >
        {data.map((item, index) => (
          <View key={index} style={[styles.itemContainer, { width: itemWidth }]}>
            {renderItem({ item, index })}
          </View>
        ))}
      </ScrollView>

      {showDots && data.length > 1 && renderDots()}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    width: "100%",
  },
  scrollViewContent: {
    alignItems: "center",
  },
  itemContainer: {
    overflow: "hidden",
    alignItems: "center", // Center items within the container
    justifyContent: "center", // Add vertical centering
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: 15,
    left: 0,
    right: 0,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: "#fff",
    width: 12,
    height: 12,
    borderRadius: 6,
  },
})

export default Carousel
