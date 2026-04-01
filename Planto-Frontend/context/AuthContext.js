"use client"

import { createContext, useState, useContext, useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import apiService from "../services/apiService"
import { useToast } from "../components/ui/toast"

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const { toast } = useToast()

  // Register user
  const register = async (userData) => {
    setLoading(true)
    try {
      const response = await apiService.post("/auth/register", userData)

      if (response.data.success) {
        setToken(response.data.token)
        setIsAuthenticated(true)

        // Update API service with the new token
        apiService.setAuthToken(response.data.token)

        // Store token in AsyncStorage
        await AsyncStorage.setItem("token", response.data.token)

        // Get user data and set user state
        const userData = await loadUser()
        setUser(userData)

        toast({
          title: "Success",
          description: "Registration successful!",
          variant: "success",
        })

        return true
      }
    } catch (error) {
      setToken(null)
      setIsAuthenticated(false)
      setUser(null)

      toast({
        title: "Error",
        description: error.response?.data?.message || "Registration failed",
        variant: "destructive",
      })

      return false
    } finally {
      setLoading(false)
    }
  }

  // Track last login attempt time
  let lastLoginTime = 0

  // Login user with basic rate limiting
  const login = async (email, password) => {
    setLoading(true)
    try {
      // Enforce minimum 1 second between login attempts
      const now = Date.now()
      if (now - lastLoginTime < 1000) {
        throw new Error('Please wait at least 1 second between login attempts')
      }
      lastLoginTime = now

      const credentials = { email, password }
      const response = await apiService.post("/auth/login", credentials)

      if (response.data && response.data.success) {
        setToken(response.data.token)
        setIsAuthenticated(true)

        // Update API service with the new token
        apiService.setAuthToken(response.data.token)

        // Store token in AsyncStorage
        await AsyncStorage.setItem("token", response.data.token)

        // Get user data and set user state
        const userData = await loadUser()
        setUser(userData)

        toast({
          title: "Success",
          description: "Login successful!",
          variant: "success",
        })

        return true
      } else {
        throw new Error(response.data?.message || "Login failed")
      }
    } catch (error) {
      console.error("Login error:", error)
      setToken(null)
      setIsAuthenticated(false)
      setUser(null)

      toast({
        title: "Error",
        description: error.response?.data?.message || error.message || "Login failed",
        variant: "destructive",
      })

      return false
    } finally {
      setLoading(false)
    }
  }

  // Load user data
  const loadUser = async () => {
    setLoading(true)
    try {
      // Try to get token from AsyncStorage if not in state
      if (!token) {
        const storedToken = await AsyncStorage.getItem("token")
        if (storedToken) {
          setToken(storedToken)
          apiService.setAuthToken(storedToken)
        } else {
          setLoading(false)
          return null
        }
      }

      const response = await apiService.get("/auth/me")

      if (response.data.success) {
        setUser(response.data.data)
        setIsAuthenticated(true)
        return response.data.data
      }
    } catch (error) {
      console.error("Load user error:", error)
      setToken(null)
      setIsAuthenticated(false)
      setUser(null)

      // Only show toast if it's not an initial load
      if (isAuthenticated) {
        toast({
          title: "Error",
          description: "Session expired. Please login again.",
          variant: "destructive",
        })
      }
    } finally {
      setLoading(false)
    }
    return null
  }

  // Logout user
  const logout = async () => {
    try {
      await apiService.get("/auth/logout")
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      // Clear auth state regardless of API response
      setToken(null)
      setIsAuthenticated(false)
      setUser(null)
      apiService.removeAuthToken()
      await AsyncStorage.removeItem("token")

      toast({
        title: "Success",
        description: "Logged out successfully",
        variant: "success",
      })
    }
  }

  const signIn = async (token) => {
    try {
      await AsyncStorage.setItem("token", token)
      apiService.setAuthToken(token)
      setToken(token)
      setIsAuthenticated(true)
      await loadUser()
      return true
    } catch (error) {
      console.error("Error storing token:", error)
      throw error
    }
  }

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = await AsyncStorage.getItem("token")
        if (token) {
          setToken(token)
          apiService.setAuthToken(token)
          await loadUser()
        }
      } catch (error) {
        console.error("Auth init error:", error)
      }
    }

    initAuth()
  }, [])

  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    register,
    login,
    logout,
    loadUser,
    signIn,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
