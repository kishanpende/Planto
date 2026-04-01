"use client"

import { useState } from "react"
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  Dimensions
} from "react-native"
import { Picker } from "@react-native-picker/picker"
import { useLanguage } from "../../context/LanguageContext"
import { useTheme } from "../../context/ThemeContext"

const { width } = Dimensions.get("window")

const HealthForm = ({ onSubmit, loading, error }) => {
  const { language, translations } = useLanguage()
  const { colors } = useTheme()

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Male",
    weight: "",
    height: "",
    symptoms: "",
    duration: "",
    conditions: "",
    medications: "",
    lifestyle: "Moderate",
    allergies: ""
  })

  const [errors, setErrors] = useState({})

  const getTranslatedText = (key, defaultText) => {
    return translations?.[language]?.[key] || defaultText
  }

  const updateFormData = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))

    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim())
      newErrors.name = getTranslatedText("name_required", "Name is required")
    if (!formData.age.trim()) {
      newErrors.age = getTranslatedText("age_required", "Age is required")
    } else if (isNaN(formData.age) || Number.parseInt(formData.age) <= 0) {
      newErrors.age = getTranslatedText("valid_age", "Please enter a valid age")
    }
    if (!formData.weight.trim()) {
      newErrors.weight = getTranslatedText(
        "weight_required",
        "Weight is required"
      )
    } else if (
      isNaN(formData.weight) ||
      Number.parseFloat(formData.weight) <= 0
    ) {
      newErrors.weight = getTranslatedText(
        "valid_weight",
        "Please enter a valid weight"
      )
    }
    if (!formData.height.trim()) {
      newErrors.height = getTranslatedText(
        "height_required",
        "Height is required"
      )
    } else if (
      isNaN(formData.height) ||
      Number.parseInt(formData.height) <= 0
    ) {
      newErrors.height = getTranslatedText(
        "valid_height",
        "Please enter a valid height"
      )
    }
    if (!formData.symptoms.trim())
      newErrors.symptoms = getTranslatedText(
        "symptoms_required",
        "Symptoms description is required"
      )
    if (!formData.duration.trim())
      newErrors.duration = getTranslatedText(
        "duration_required",
        "Duration of symptoms is required"
      )

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit({
        ...formData,
        age: Number.parseInt(formData.age),
        weight: Number.parseFloat(formData.weight),
        height: Number.parseInt(formData.height)
      })
    } else {
      Alert.alert(
        getTranslatedText("form_error", "Form Error"),
        getTranslatedText(
          "fill_required",
          "Please fill all required fields correctly"
        )
      )
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.title, { color: colors.primary }]}>
            {getTranslatedText(
              "health_consultation",
              "Ayurvedic Health Consultation"
            )}
          </Text>
          <Text style={[styles.subtitle, { color: colors.text }]}>
            {getTranslatedText(
              "provide_health_info",
              "Please provide your health information"
            )}
          </Text>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              {getTranslatedText("full_name", "Full Name")} *
            </Text>
            <TextInput
              style={[
                styles.input,
                errors.name && styles.inputError,
                { borderColor: colors.border, color: colors.text }
              ]}
              value={formData.name}
              onChangeText={text => updateFormData("name", text)}
              placeholder={getTranslatedText(
                "enter_name",
                "Enter your full name"
              )}
              placeholderTextColor={colors.muted}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          <View style={styles.row}>
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text }]}>
                {getTranslatedText("age", "Age")} *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  errors.age && styles.inputError,
                  { borderColor: colors.border, color: colors.text }
                ]}
                value={formData.age}
                onChangeText={text => updateFormData("age", text)}
                placeholder={getTranslatedText("enter_age", "Enter age")}
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
              />
              {errors.age && <Text style={styles.errorText}>{errors.age}</Text>}
            </View>

            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text }]}>
                {getTranslatedText("gender", "Gender")} *
              </Text>
              <View
                style={[styles.pickerContainer, { borderColor: colors.border }]}
              >
                <Picker
                  selectedValue={formData.gender}
                  onValueChange={value => updateFormData("gender", value)}
                  style={[styles.picker, { color: colors.text }]}
                  dropdownIconColor={colors.text}
                >
                  <Picker.Item
                    label={getTranslatedText("male", "Male")}
                    value="Male"
                    color={Platform.OS === "ios" ? colors.text : undefined}
                  />
                  <Picker.Item
                    label={getTranslatedText("female", "Female")}
                    value="Female"
                    color={Platform.OS === "ios" ? colors.text : undefined}
                  />
                  <Picker.Item
                    label={getTranslatedText("other", "Other")}
                    value="Other"
                    color={Platform.OS === "ios" ? colors.text : undefined}
                  />
                </Picker>
              </View>
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text }]}>
                {getTranslatedText("weight", "Weight (kg)")} *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  errors.weight && styles.inputError,
                  { borderColor: colors.border, color: colors.text }
                ]}
                value={formData.weight}
                onChangeText={text => updateFormData("weight", text)}
                placeholder={getTranslatedText("enter_weight", "Enter weight")}
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
              />
              {errors.weight && (
                <Text style={styles.errorText}>{errors.weight}</Text>
              )}
            </View>

            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={[styles.label, { color: colors.text }]}>
                {getTranslatedText("height", "Height (cm)")} *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  errors.height && styles.inputError,
                  { borderColor: colors.border, color: colors.text }
                ]}
                value={formData.height}
                onChangeText={text => updateFormData("height", text)}
                placeholder={getTranslatedText("enter_height", "Enter height")}
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
              />
              {errors.height && (
                <Text style={styles.errorText}>{errors.height}</Text>
              )}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              {getTranslatedText("symptoms", "Symptoms Description")} *
            </Text>
            <TextInput
              style={[
                styles.textArea,
                errors.symptoms && styles.inputError,
                { borderColor: colors.border, color: colors.text }
              ]}
              value={formData.symptoms}
              onChangeText={text => updateFormData("symptoms", text)}
              placeholder={getTranslatedText(
                "describe_symptoms",
                "Describe your symptoms in detail"
              )}
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={4}
            />
            {errors.symptoms && (
              <Text style={styles.errorText}>{errors.symptoms}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              {getTranslatedText("duration", "Duration of Symptoms")} *
            </Text>
            <TextInput
              style={[
                styles.input,
                errors.duration && styles.inputError,
                { borderColor: colors.border, color: colors.text }
              ]}
              value={formData.duration}
              onChangeText={text => updateFormData("duration", text)}
              placeholder={getTranslatedText(
                "how_long",
                "How long have you had these symptoms?"
              )}
              placeholderTextColor={colors.muted}
            />
            {errors.duration && (
              <Text style={styles.errorText}>{errors.duration}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              {getTranslatedText("conditions", "Existing Medical Conditions")} (
              {getTranslatedText("optional", "Optional")})
            </Text>
            <TextInput
              style={[
                styles.textArea,
                { borderColor: colors.border, color: colors.text, height: 80 }
              ]}
              value={formData.conditions}
              onChangeText={text => updateFormData("conditions", text)}
              placeholder={getTranslatedText(
                "list_conditions",
                "List any existing medical conditions"
              )}
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              {getTranslatedText("medications", "Current Medications")} (
              {getTranslatedText("optional", "Optional")})
            </Text>
            <TextInput
              style={[
                styles.input,
                { borderColor: colors.border, color: colors.text }
              ]}
              value={formData.medications}
              onChangeText={text => updateFormData("medications", text)}
              placeholder={getTranslatedText(
                "list_medications",
                "List any medications you're taking"
              )}
              placeholderTextColor={colors.muted}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              {getTranslatedText("lifestyle", "Lifestyle Type")} *
            </Text>
            <View
              style={[styles.pickerContainer, { borderColor: colors.border }]}
            >
              <Picker
                selectedValue={formData.lifestyle}
                onValueChange={value => updateFormData("lifestyle", value)}
                style={[styles.picker, { color: colors.text }]}
                dropdownIconColor={colors.text}
              >
                <Picker.Item
                  label={getTranslatedText("sedentary", "Sedentary")}
                  value="Sedentary"
                  color={Platform.OS === "ios" ? colors.text : undefined}
                />
                <Picker.Item
                  label={getTranslatedText("moderate", "Moderate")}
                  value="Moderate"
                  color={Platform.OS === "ios" ? colors.text : undefined}
                />
                <Picker.Item
                  label={getTranslatedText("active", "Active")}
                  value="Active"
                  color={Platform.OS === "ios" ? colors.text : undefined}
                />
              </Picker>
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              {getTranslatedText("allergies", "Known Allergies")} (
              {getTranslatedText("optional", "Optional")})
            </Text>
            <TextInput
              style={[
                styles.input,
                { borderColor: colors.border, color: colors.text }
              ]}
              value={formData.allergies}
              onChangeText={text => updateFormData("allergies", text)}
              placeholder={getTranslatedText(
                "list_allergies",
                "List any allergies you have"
              )}
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Show error inside a Text tag */}
          {error && <Text style={styles.serverError}>{error}</Text>}

          <TouchableOpacity
            style={[styles.submitButton, { backgroundColor: colors.primary }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {getTranslatedText("get_remedy", "Get Ayurvedic Remedy")}
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 40
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center"
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 24,
    textAlign: "center",
    opacity: 0.7
  },
  formGroup: {
    marginBottom: 16
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8
  },
  halfWidth: {
    width: "48%"
  },
  label: {
    fontSize: 15,
    marginBottom: 6,
    fontWeight: "500"
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    backgroundColor: "transparent"
  },
  inputError: {
    borderColor: "#d32f2f"
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    backgroundColor: "transparent",
    minHeight: 100,
    textAlignVertical: "top"
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: "transparent",
    overflow: "hidden",
    height: 48,
    justifyContent: "center"
  },
  picker: {
    height: 48,
    marginTop: Platform.OS === "ios" ? 0 : -8
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 13,
    marginTop: 4
  },
  serverError: {
    color: "#d32f2f",
    fontSize: 15,
    marginBottom: 16,
    textAlign: "center"
  },
  submitButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 16
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold"
  }
})

export default HealthForm
