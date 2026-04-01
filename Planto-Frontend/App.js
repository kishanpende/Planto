"use client"

import { useEffect } from "react"
import { NavigationContainer } from "@react-navigation/native"
import { StatusBar } from "expo-status-bar"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { ThemeProvider } from "./context/ThemeContext"
import { AuthProvider } from "./context/AuthContext"
import { UserProvider } from "./context/UserContext"
import { LanguageProvider } from "./context/LanguageContext"
import AppNavigator from "./navigation/AppNavigator"
import { ToastProvider } from "./components/ui/toast"
import Constants from "expo-constants"
import geminiService from "./services/geminiService"

export default function App() {
  // Define initializeAPIServices as a placeholder function
  function initializeAPIServices() {
    console.log("API services initialized")
  }

  useEffect(() => {
    // Initialize your Gemini and API services here
    geminiService.initialize()
    initializeAPIServices()

    console.log(
      "GEMINI_API_KEY available:",
      !!Constants.expoConfig?.extra?.geminiApiKey || !!process.env.GEMINI_API_KEY,
    )
  }, [])

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <UserProvider>
                <LanguageProvider>
                  <StatusBar style="auto" />
                  <AppNavigator />
                </LanguageProvider>
              </UserProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  )
}
