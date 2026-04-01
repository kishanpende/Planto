"use client"

import React, { useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
} from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import { useAuth } from "../../context/AuthContext"
import { authService } from "../../services/authService"
import apiService from "../../services/apiService"
import { useTheme } from "../../context/ThemeContext"
import Input from "../../components/ui/input"
import { LinearGradient } from "expo-linear-gradient"

const { width, height } = Dimensions.get("window")

const SignupScreen = () => {
  const navigation = useNavigation()
  const { signIn } = useAuth()
  const { colors } = useTheme()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // For multi-step form

  const validateForm = () => {
    const newErrors = {};

    if (step === 1) {
      // Name validation
      if (!name.trim()) {
        newErrors.name = "Name is required";
      } else if (name.length < 2) {
        newErrors.name = "Name must be at least 2 characters";
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email.trim()) {
        newErrors.email = "Email is required";
      } else if (!emailRegex.test(email)) {
        newErrors.email = "Please enter a valid email address";
      }
    } else if (step === 2) {
      // Password validation
      if (!password) {
        newErrors.password = "Password is required";
      } else if (password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      } else if (!/[A-Z]/.test(password)) {
        newErrors.password = "Password must contain at least one uppercase letter";
      } else if (!/[0-9]/.test(password)) {
        newErrors.password = "Password must contain at least one number";
      }

      // Confirm password validation
      if (password !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    const isValid = validateForm();
    
    // Add debug logging
    console.log('Form validation result:', isValid);
    console.log('Current step:', step);
    
    if (isValid) {
      // Only validate name and email in step 1
      if (step === 1) {
        const stepOneErrors = {};
        
        if (!name.trim()) {
          stepOneErrors.name = "Name is required";
        }
        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          stepOneErrors.email = "Valid email is required";
        }
        
        if (Object.keys(stepOneErrors).length === 0) {
          setStep(2);
          setErrors({}); // Clear any existing errors
        } else {
          setErrors(stepOneErrors);
        }
      }
    }
  }

  const handlePrevStep = () => {
    setStep(1)
  }

  const handleSignup = async () => {
    try {
      console.log('Starting signup process...');
      setLoading(true);
      
      if (!validateForm()) {
        console.log('Form validation failed');
        setLoading(false);
        return;
      }

      const userData = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: 'user'
      };

      console.log('Sending registration request...', userData);
      const startTime = Date.now();
      
      const response = await authService.register(userData);
      const endTime = Date.now();
      console.log(`Registration API call took ${endTime - startTime}ms`);
      console.log('Registration response:', response);

      if (response && response.success) {
        console.log('Registration successful, storing token...');
        // Store the token
        await apiService.setAuthToken(response.token);
        
        console.log('Updating auth context...');
        // Update auth context
        await signIn(response.token);
        
        console.log('Navigating to MainTabs...');
        // Navigate to Main instead of MainTabs directly
        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        });
      } else {
        console.log('Registration failed:', response?.message);
        Alert.alert(
          "Signup Failed",
          response?.message || "Unable to complete registration. Please check your internet connection and try again."
        );
      }
    } catch (error) {
      console.error('Signup error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        code: error.code
      });
      
      let errorMessage = "Registration failed. Please try again.";
      
      if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
        errorMessage = "Network error. Please check your internet connection and try again.";
      } else if (error.response?.status === 500) {
        errorMessage = "Server error. Please try again later.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      Alert.alert("Error", errorMessage);
    } finally {
      console.log('Signup process completed, setting loading to false');
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicatorContainer}>
      <View style={[
        styles.stepIndicator, 
        { backgroundColor: step === 1 ? colors.primary : colors.background, 
          borderColor: colors.primary }
      ]} />
      <View style={[styles.stepConnector, { backgroundColor: colors.border }]} />
      <View style={[
        styles.stepIndicator, 
        { backgroundColor: step === 2 ? colors.primary : colors.background,
          borderColor: step === 1 ? colors.border : colors.primary }
      ]} />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[colors.primary + '20', colors.background]}
          style={styles.gradientBackground}
        >
          <View style={styles.logoContainer}>
            <Image 
              source={{ uri: "https://ucarecdn.com/b95dccb8-d983-40f8-8846-173626c83150/Plant0.png" }}
              style={styles.logo} 
            />
            <View style={styles.titleContainer}>
              <Text style={[styles.appName, { color: colors.primary }]}>Plant O</Text>
              <Text style={styles.tagline}>AI powered Herbal App</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={[styles.formContainer, { backgroundColor: colors.card }]}>
          <View style={styles.formHeader}>
            <Text style={[styles.title, { color: colors.text }]}>
              {step === 1 ? "Create Account" : "Set Password"}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {step === 1 ? "Let's get started with your journey" : "Choose a strong password"}
            </Text>
            {renderStepIndicator()}
          </View>

          {step === 1 ? (
            <View style={styles.formStep}>
              <Input
                label="Full Name"
                placeholder="Enter your full name"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                error={errors.name}
                style={styles.input}
                leftIcon={<Feather name="user" size={20} color={colors.textSecondary} />}
              />

              <Input
                label="Email"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
                style={styles.input}
                leftIcon={<Feather name="mail" size={20} color={colors.textSecondary} />}
              />

              <TouchableOpacity
                style={[
                  styles.button, 
                  { backgroundColor: colors.primary },
                  loading && styles.buttonDisabled
                ]}
                onPress={handleNextStep}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <>
                    <Text style={styles.buttonText}>Continue</Text>
                    <Feather 
                      name="arrow-right" 
                      size={20} 
                      color="white" 
                      style={styles.buttonIcon} 
                    />
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.formStep}>
              <View style={styles.passwordContainer}>
                <Input
                  label="Password"
                  placeholder="Create a password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  error={errors.password}
                  style={styles.input}
                  leftIcon={<Feather name="lock" size={20} color={colors.textSecondary} />}
                />
                <TouchableOpacity 
                  style={styles.eyeIcon} 
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Feather name={showPassword ? "eye-off" : "eye"} size={22} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <Input
                label="Confirm Password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                error={errors.confirmPassword}
                style={styles.input}
                leftIcon={<Feather name="lock" size={20} color={colors.textSecondary} />}
              />

              <View style={styles.passwordStrength}>
                <Text style={[styles.passwordStrengthText, { color: colors.textSecondary }]}>
                  Password strength:
                </Text>
                <View style={styles.strengthIndicator}>
                  <View 
                    style={[
                      styles.strengthBar, 
                      { backgroundColor: password.length > 0 ? colors.primary : colors.border }
                    ]} 
                  />
                  <View 
                    style={[
                      styles.strengthBar, 
                      { backgroundColor: password.length >= 6 ? colors.primary : colors.border }
                    ]} 
                  />
                  <View 
                    style={[
                      styles.strengthBar, 
                      { backgroundColor: password.length >= 8 ? colors.primary : colors.border }
                    ]} 
                  />
                  <View 
                    style={[
                      styles.strengthBar, 
                      { 
                        backgroundColor: 
                          password.length >= 8 && 
                          /[A-Z]/.test(password) && 
                          /[0-9]/.test(password) 
                            ? colors.primary 
                            : colors.border 
                      }
                    ]} 
                  />
                </View>
              </View>

              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[styles.backButton, { borderColor: colors.border }]}
                  onPress={handlePrevStep}
                  activeOpacity={0.8}
                >
                  <Feather name="arrow-left" size={20} color={colors.text} style={styles.buttonIcon} />
                  <Text style={[styles.backButtonText, { color: colors.text }]}>Back</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.button, 
                    { backgroundColor: colors.primary, flex: 1 },
                    loading && styles.buttonDisabled
                  ]}
                  onPress={handleSignup}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <>
                      <Text style={styles.buttonText}>Create Account</Text>
                      <Feather name="check" size={20} color="white" style={styles.buttonIcon} />
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={styles.loginContainer}>
            <Text style={[styles.loginText, { color: colors.textSecondary }]}>
              Already have an account?
            </Text>
            <TouchableOpacity 
              onPress={() => navigation.navigate("LoginScreen")}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={[styles.loginLink, { color: colors.primary }]}>
                Login
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  gradientBackground: {
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 25,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  titleContainer: {
    alignItems: "center",
  },
  appName: {
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 8,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  tagline: {
    fontSize: 16,
    color: "#666",
    letterSpacing: 0.5,
  },
  formContainer: {
    flex: 1,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
    marginTop: -20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  formHeader: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    letterSpacing: 0.3,
    marginBottom: 24,
  },
  stepIndicatorContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  stepIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
  },
  stepConnector: {
    width: 40,
    height: 2,
  },
  formStep: {
    marginBottom: 24,
  },
  input: {
    marginBottom: 20,
  },
  passwordContainer: {
    position: "relative",
    marginBottom: 20,
  },
  eyeIcon: {
    position: "absolute",
    right: 16,
    top: 42,
    zIndex: 1,
    padding: 4,
  },
  passwordStrength: {
    marginBottom: 24,
  },
  passwordStrengthText: {
    fontSize: 14,
    marginBottom: 8,
  },
  strengthIndicator: {
    flexDirection: "row",
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4.65,
    elevation: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  buttonIcon: {
    marginLeft: 8,
  },
  buttonGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  loginText: {
    fontSize: 15,
  },
  loginLink: {
    fontSize: 15,
    fontWeight: "600",
    textDecorationLine: 'underline',
  },
});

export default SignupScreen

// Note: This enhanced version requires the expo-linear-gradient package.
// Install it with: npm install expo-linear-gradient
console.log("Signup screen enhanced with modern UI elements and multi-step form");