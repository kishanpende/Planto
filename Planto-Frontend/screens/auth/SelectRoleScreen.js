"use client"

import { useState } from "react"
import { View, Text, StyleSheet, Image, ScrollView } from "react-native"
import { useAuth } from "../../context/AuthContext"
import { COLORS } from "../../config"
import Select from "../../components/ui/select"
import Button from "../../components/ui/button"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"
import { Feather } from "@expo/vector-icons"

const SelectRoleScreen = () => {
  const { user, loadUser } = useAuth()
  const { toast } = useToast()

  const [selectedRole, setSelectedRole] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const roleOptions = [
    { label: "Student", value: "student" },
    { label: "Doctor", value: "doctor" },
    { label: "Researcher", value: "researcher" },
    { label: "Professor", value: "professor" },
  ]

  const handleRoleSelect = (role) => {
    setSelectedRole(role)
    setError("")
  }

  const handleSubmit = async () => {
    if (!selectedRole) {
      setError("Please select a role to continue")
      return
    }

    setLoading(true)
    try {
      const response = await apiService.put("/users/profile", {
        role: selectedRole,
      })

      if (response.data.success) {
        toast({
          title: "Success",
          description: "Your role has been set successfully",
          variant: "success",
        })

        // Reload user data to update the role
        await loadUser()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to set role",
        variant: "destructive",
      })

      setError("Failed to set role. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Get role icon based on selected role
  const getRoleIcon = (role) => {
    switch (role) {
      case "student":
        return "book"
      case "doctor":
        return "heart"
      case "researcher":
        return "search"
      case "professor":
        return "award"
      default:
        return "user"
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <Image source={require("../../assets/logo.png")} style={styles.image} />

        <Text style={styles.title}>Select Your Role</Text>
        <Text style={styles.subtitle}>Choose your designation to personalize your experience</Text>

        <View style={styles.formContainer}>
          <Select
            label="Your Role"
            placeholder="Select your role"
            options={roleOptions}
            value={selectedRole}
            onChange={handleRoleSelect}
            error={error}
          />

          {selectedRole && (
            <View style={styles.roleDescription}>
              <View style={styles.roleIconContainer}>
                <Feather name={getRoleIcon(selectedRole)} size={24} color={COLORS.primary} />
              </View>
              
              {selectedRole === "student" && (
                <Text style={styles.descriptionText}>
                  As a student, you'll have access to educational content, quizzes, and the ability to collect plant
                  cards.
                </Text>
              )}

              {selectedRole === "doctor" && (
                <Text style={styles.descriptionText}>
                  As a doctor, you'll have access to detailed medicinal properties, research papers, and professional
                  resources.
                </Text>
              )}

              {selectedRole === "researcher" && (
                <Text style={styles.descriptionText}>
                  As a researcher, you'll have access to scientific data, research tools, and collaboration opportunities.
                </Text>
              )}

              {selectedRole === "professor" && (
                <Text style={styles.descriptionText}>
                  As a professor, you'll have access to teaching materials, student management tools, and advanced
                  content.
                </Text>
              )}
            </View>
          )}

          <Button
            title="Continue"
            onPress={handleSubmit}
            loading={loading}
            disabled={!selectedRole}
            style={styles.button}
          />
          
          <TouchableOpacity 
            style={styles.skipButton} 
            onPress={() => handleSubmit()}
            disabled={loading}
          >
            <Text style={styles.skipText}>I'll decide later</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  )
}

// Import TouchableOpacity at the top of the file
import { TouchableOpacity } from "react-native"

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    alignItems: "center",
    padding: 24,
  },
  image: {
    width: 200,
    height: 200,
    resizeMode: "contain",
    marginTop: 40,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#95a5a6",
    marginBottom: 32,
    textAlign: "center",
  },
  formContainer: {
    width: "100%",
  },
  roleDescription: {
    backgroundColor: "rgba(46, 204, 113, 0.1)",
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
    marginBottom: 24,
  },
  roleIconContainer: {
    alignItems: "center",
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  button: {
    marginTop: 8,
    marginBottom: 16,
  },
  skipButton: {
    padding: 8,
    alignItems: "center",
  },
  skipText: {
    fontSize: 16,
    color: "#95a5a6",
    textAlign: "center",
  },
})

export default SelectRoleScreen