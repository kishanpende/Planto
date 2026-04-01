"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native"
import { useNavigation, useRoute } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import { COLORS } from "../../config"
import { Card, CardContent } from "../../components/ui/card"
import Button from "../../components/ui/button"
import Select from "../../components/ui/select"
import { Picker } from '@react-native-picker/picker'
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"

const AddEditProductScreen = () => {
  const navigation = useNavigation()
  const route = useRoute()
  const { toast } = useToast()

  const { product } = route.params || {}
  const isEditing = !!product

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "",
    stock: "1",
    benefits: "",
    ingredients: "",
    usage: "",
  })

  const [image, setImage] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const categories = [
    { value: "HERBS", label: "Herbs" },
    { value: "SEEDS", label: "Seeds" },
    { value: "OILS", label: "Oils" },
    { value: "TEAS", label: "Teas" },
    { value: "SUPPLEMENTS", label: "Supplements" },
    { value: "CONSULTATIONS", label: "Consultations" },
  ]

  useEffect(() => {
    // Request camera and media library permissions
    ;(async () => {
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync()
      const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (cameraStatus !== "granted" || mediaStatus !== "granted") {
        Alert.alert(
          "Permissions Required",
          "Please grant camera and media library permissions to upload product images.",
        )
      }
    })()

    // If editing, populate form with product data
    if (isEditing && product) {
      setFormData({
        name: product.name || "",
        description: product.description || "",
        price: product.price ? product.price.toString() : "",
        originalPrice: product.originalPrice ? product.originalPrice.toString() : "",
        category: product.category || "",
        stock: product.stock ? product.stock.toString() : "1",
        benefits: product.benefits || "",
        ingredients: product.ingredients || "",
        usage: product.usage || "",
      })

      if (product.image) {
        setImage(apiService.baseUrl + product.image)
      }
    }
  }, [isEditing, product])

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    })
  }

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0]
        setImage(selectedImage.uri)
        setImageFile({
          uri: selectedImage.uri,
          type: "image/jpeg",
          name: "product_image.jpg",
        })
      }
    } catch (error) {
      console.error("Error picking image:", error)
      toast({
        title: "Error",
        description: "Failed to select image",
        variant: "destructive",
      })
    }
  }

  const takePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0]
        setImage(selectedImage.uri)
        setImageFile({
          uri: selectedImage.uri,
          type: "image/jpeg",
          name: "product_image.jpg",
        })
      }
    } catch (error) {
      console.error("Error taking photo:", error)
      toast({
        title: "Error",
        description: "Failed to take photo",
        variant: "destructive",
      })
    }
  }

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Product name is required",
        variant: "destructive",
      })
      return false
    }

    if (!formData.description.trim()) {
      toast({
        title: "Validation Error",
        description: "Product description is required",
        variant: "destructive",
      })
      return false
    }

    if (!formData.price.trim() || isNaN(Number.parseFloat(formData.price)) || Number.parseFloat(formData.price) <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid price",
        variant: "destructive",
      })
      return false
    }

    if (
      formData.originalPrice.trim() &&
      (isNaN(Number.parseFloat(formData.originalPrice)) || Number.parseFloat(formData.originalPrice) <= 0)
    ) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid original price",
        variant: "destructive",
      })
      return false
    }

    if (!formData.category) {
      toast({
        title: "Validation Error",
        description: "Please select a category",
        variant: "destructive",
      })
      return false
    }

    if (!formData.stock.trim() || isNaN(Number.parseInt(formData.stock)) || Number.parseInt(formData.stock) < 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid stock quantity",
        variant: "destructive",
      })
      return false
    }

    if (!isEditing && !imageFile) {
      toast({
        title: "Validation Error",
        description: "Please upload a product image",
        variant: "destructive",
      })
      return false
    }

    return true
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    try {
      setSubmitting(true)

      // Create FormData object for multipart/form-data request
      const formDataObj = new FormData()
      formDataObj.append("name", formData.name)
      formDataObj.append("description", formData.description)
      formDataObj.append("price", formData.price)

      if (formData.originalPrice) {
        formDataObj.append("originalPrice", formData.originalPrice)
      }

      formDataObj.append("category", formData.category)
      formDataObj.append("stock", formData.stock)

      if (formData.benefits) {
        formDataObj.append("benefits", formData.benefits)
      }

      if (formData.ingredients) {
        formDataObj.append("ingredients", formData.ingredients)
      }

      if (formData.usage) {
        formDataObj.append("usage", formData.usage)
      }

      // Append image if available
      if (imageFile) {
        formDataObj.append("image", imageFile)
      } else if (isEditing) {
        // Do not append image field if editing and no new image selected to avoid overwriting
      }

      let response

      if (isEditing) {
        response = await apiService.makeRequest(`/marketplace/seller/products/${product._id}`, "PUT", formDataObj, true)
      } else {
        response = await apiService.makeRequest("/marketplace/seller/products", "POST", formDataObj, true)
      }

      if (response.data.success) {
        toast({
          title: "Success",
          description: isEditing ? "Product updated successfully" : "Product created successfully",
          variant: "success",
        })
        // Update image state to show uploaded image immediately
        if (response.data.data.image) {
          setImage(apiService.baseUrl + response.data.data.image)
        }
        navigation.goBack()
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to save product",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error saving product:", error)
      toast({
        title: "Error",
        description: "Network error. Please check your connection.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Feather name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>{isEditing ? "Edit Product" : "Add New Product"}</Text>
        </View>

        <Card style={styles.imageCard}>
          <CardContent style={styles.imageCardContent}>
            <Text style={styles.sectionTitle}>Product Image</Text>

            <TouchableOpacity style={styles.imageContainer} onPress={pickImage}>
              {image ? (
                <Image source={{ uri: image }} style={styles.productImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Feather name="image" size={48} color="#95a5a6" />
                  <Text style={styles.imagePlaceholderText}>Tap to select an image</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.imageActions}>
              <Button
                title="Gallery"
                variant="outline"
                onPress={pickImage}
                style={styles.imageActionButton}
                icon="image"
              />

              <Button
                title="Camera"
                variant="outline"
                onPress={takePhoto}
                style={styles.imageActionButton}
                icon="camera"
              />
            </View>
          </CardContent>
        </Card>

        <Card style={styles.formCard}>
          <CardContent>
            <Text style={styles.sectionTitle}>Basic Information</Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Product Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => handleInputChange("name", text)}
                placeholder="Enter product name"
                placeholderTextColor="#95a5a6"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => handleInputChange("description", text)}
                placeholder="Enter product description"
                placeholderTextColor="#95a5a6"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Price (₹) *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.price}
                  onChangeText={(text) => handleInputChange("price", text)}
                  placeholder="0.00"
                  placeholderTextColor="#95a5a6"
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Original Price (₹)</Text>
                <TextInput
                  style={styles.input}
                  value={formData.originalPrice}
                  onChangeText={(text) => handleInputChange("originalPrice", text)}
                  placeholder="0.00"
                  placeholderTextColor="#95a5a6"
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Category *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.category}
                  onValueChange={(itemValue) => handleInputChange("category", itemValue)}
                  style={styles.picker}
                  mode="dropdown"
                >
                  <Picker.Item label="Select a category" value="" />
                  {categories.map((cat) => (
                    <Picker.Item key={cat.value} label={cat.label} value={cat.value} />
                  ))}
                </Picker>
              </View>
              </View>

              <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Stock *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.stock}
                  onChangeText={(text) => handleInputChange("stock", text)}
                  placeholder="1"
                  placeholderTextColor="#95a5a6"
                  keyboardType="number-pad"
                />
              </View>
            </View>
          </CardContent>
        </Card>

        <Card style={styles.formCard}>
          <CardContent>
            <Text style={styles.sectionTitle}>Additional Information</Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Benefits</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.benefits}
                onChangeText={(text) => handleInputChange("benefits", text)}
                placeholder="Enter product benefits"
                placeholderTextColor="#95a5a6"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Ingredients</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.ingredients}
                onChangeText={(text) => handleInputChange("ingredients", text)}
                placeholder="Enter product ingredients"
                placeholderTextColor="#95a5a6"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Usage Instructions</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.usage}
                onChangeText={(text) => handleInputChange("usage", text)}
                placeholder="Enter usage instructions"
                placeholderTextColor="#95a5a6"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </CardContent>
        </Card>

        <View style={styles.actions}>
          <Button title="Cancel" variant="outline" onPress={() => navigation.goBack()} style={styles.actionButton} />

          <Button
            title={isEditing ? "Update Product" : "Create Product"}
            onPress={handleSubmit}
            style={styles.actionButton}
            disabled={submitting}
          >
            {submitting ? <ActivityIndicator size="small" color="#fff" style={{ marginRight: 8 }} /> : null}
            {isEditing ? "Update Product" : "Create Product"}
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginTop: 24,
    marginBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.text,
  },
  imageCard: {
    marginBottom: 16,
  },
  imageCardContent: {
    alignItems: "center",
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 16,
    alignSelf: "flex-start",
  },
  imageContainer: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    marginBottom: 16,
  },
  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  imagePlaceholderText: {
    fontSize: 14,
    color: "#95a5a6",
    marginTop: 8,
  },
  imageActions: {
    flexDirection: "row",
    justifyContent: "center",
  },
  imageActionButton: {
    marginHorizontal: 8,
    minWidth: 120,
  },
  formCard: {
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  selectContainer: {
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: "#fff",
  },
  pickerContainer: {
    borderWidth: 2,
    borderColor: "rgba(0, 0, 0, 0.1)",
    borderRadius: 8,
    backgroundColor: "#fff",
    marginTop: 4,
  },
  picker: {
    height: 48,
    width: "100%",
  },
  formRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: "#fff",
  },
  textArea: {
    height: 100,
    paddingTop: 12,
    paddingBottom: 12,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
})

export default AddEditProductScreen
