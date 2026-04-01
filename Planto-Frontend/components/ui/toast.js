"use client"

import { createContext, useContext, useState, useRef } from "react"
import { Animated, Text, View, StyleSheet, TouchableOpacity } from "react-native"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../../config"

// Create context
const ToastContext = createContext()

// Toast provider
export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const timeoutRef = useRef(null)

  const showToast = (toastOptions) => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // Reset animation
    fadeAnim.setValue(0)

    // Set toast data
    setToast(toastOptions)

    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start()

    // Auto dismiss after duration
    const duration = toastOptions.duration || 3000
    timeoutRef.current = setTimeout(() => {
      dismissToast()
    }, duration)
  }

  const dismissToast = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setToast(null)
    })
  }

  // Get icon based on variant
  const getIcon = (variant) => {
    switch (variant) {
      case "success":
        return <Feather name="check-circle" size={20} color="#fff" />
      case "error":
      case "destructive":
        return <Feather name="alert-circle" size={20} color="#fff" />
      case "warning":
        return <Feather name="alert-triangle" size={20} color="#fff" />
      case "info":
      default:
        return <Feather name="info" size={20} color="#fff" />
    }
  }

  // Get background color based on variant
  const getBackgroundColor = (variant) => {
    switch (variant) {
      case "success":
        return COLORS.success
      case "error":
      case "destructive":
        return COLORS.error
      case "warning":
        return COLORS.warning
      case "info":
      default:
        return COLORS.info
    }
  }

  return (
    <ToastContext.Provider value={{ toast: showToast }}>
      {children}
      {toast && (
        <Animated.View
          style={[
            styles.container,
            {
              opacity: fadeAnim,
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 0],
                  }),
                },
              ],
              backgroundColor: getBackgroundColor(toast.variant),
            },
          ]}
        >
          <View style={styles.content}>
            <View style={styles.iconContainer}>{getIcon(toast.variant)}</View>
            <View style={styles.textContainer}>
              {toast.title && <Text style={styles.title}>{toast.title}</Text>}
              {toast.description && <Text style={styles.description}>{toast.description}</Text>}
            </View>
            <TouchableOpacity onPress={dismissToast} style={styles.closeButton}>
              <Feather name="x" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  )
}

// Hook to use toast
export const useToast = () => {
  const context = useContext(ToastContext)
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 50,
    left: 16,
    right: 16,
    backgroundColor: "#333",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1000,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  iconContainer: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  description: {
    color: "#fff",
    fontSize: 14,
    opacity: 0.9,
  },
  closeButton: {
    marginLeft: 12,
  },
})
