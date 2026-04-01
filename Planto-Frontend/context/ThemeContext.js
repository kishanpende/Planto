"use client"

import { createContext, useContext, useState } from "react"

// Define color schemes for light and dark themes
export const COLORS = {
  light: {
    primary: "#2ecc71", // Green color for primary actions
    secondary: "#3498db",
    background: "#ffffff",
    card: "#f8f9fa",
    text: "#2d3436",
    textSecondary: "#636e72",
    border: "#e0e0e0",
    error: "#e74c3c",
    success: "#27ae60",
    warning: "#f39c12",
  },
  dark: {
    primary: "#2ecc71", // Keep the same primary color for brand consistency
    secondary: "#3498db",
    background: "#121212",
    card: "#1e1e1e",
    text: "#f5f5f5",
    textSecondary: "#b2bec3",
    border: "#2d3436",
    error: "#e74c3c",
    success: "#27ae60",
    warning: "#f39c12",
  },
}

const ThemeContext = createContext()

export const useTheme = () => useContext(ThemeContext)

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState("light")

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light")
  }

  // Get the current theme's colors
  const colors = COLORS[theme]

  const value = {
    theme,
    toggleTheme,
    isDark: theme === "dark",
    colors, // Add colors to the context value
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
