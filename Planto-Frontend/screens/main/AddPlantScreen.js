import { useState } from "react"
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Feather } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import { useTheme } from "../../context/ThemeContext"
import { useToast } from "../../components/ui/toast"
import apiService from "../../services/apiService"

const AddPlantScreen = () => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    scientificName: "",
    description: "",
    benefits: "",
    uses: "",
    preparation: "",
    sideEffects: "",
    history: "",
    mainImage: null,
    rarity: "COMMON",
    xpReward: 10,
    hasCard: true,
    tags: "",
  })

  const [loading, setLoading] = useState(false)

  const handleImagePick = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      })

      if (!result.canceled) {
        setFormData({ ...formData, mainImage: result.assets[0].base64 })
      }
    } catch (error) {
      console.error("Error picking image:", error)
      toast({
        title: "Error",
        description: "Failed to pick image",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async () => {
    if (!formData.name || !formData.scientificName || !formData.description || !formData.mainImage) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const response = await apiService.post("/plants", {
        ...formData,
        benefits: formData.benefits.split(",").map(b => b.trim()),
        uses: formData.uses.split(",").map(u => u.trim()),
        tags: formData.tags.split(",").map(t => t.trim()),
      })

      if (response.data.success) {
        toast({
          title: "Success",
          description: "Plant added successfully",
          variant: "success",
        })
        navigation.goBack()
      }
    } catch (error) {
      console.error("Error adding plant:", error)
      toast({
        title: "Error",
        description: "Failed to add plant",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      

      <View style={[styles.formContainer, { backgroundColor: colors.card }]}>
        <TouchableOpacity 
          style={[styles.imagePicker, { backgroundColor: colors.border }]} 
          onPress={handleImagePick}
        >
          {formData.mainImage ? (
            <Image 
              source={{ uri: `data:image/jpeg;base64,${formData.mainImage}` }} 
              style={styles.previewImage}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Feather name="image" size={40} color={colors.textSecondary} />
              <Text style={[styles.imageText, { color: colors.textSecondary }]}>Add Plant Image</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Plant Name *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.border, color: colors.text }]}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder="Enter plant name"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Scientific Name *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.border, color: colors.text }]}
            value={formData.scientificName}
            onChangeText={(text) => setFormData({ ...formData, scientificName: text })}
            placeholder="Enter scientific name"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Description *</Text>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.border, color: colors.text }]}
            value={formData.description}
            onChangeText={(text) => setFormData({ ...formData, description: text })}
            placeholder="Enter plant description"
            placeholderTextColor={colors.textSecondary}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Benefits (comma separated)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.border, color: colors.text }]}
            value={formData.benefits}
            onChangeText={(text) => setFormData({ ...formData, benefits: text })}
            placeholder="Enter benefits"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Uses (comma separated)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.border, color: colors.text }]}
            value={formData.uses}
            onChangeText={(text) => setFormData({ ...formData, uses: text })}
            placeholder="Enter uses"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Preparation</Text>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.border, color: colors.text }]}
            value={formData.preparation}
            onChangeText={(text) => setFormData({ ...formData, preparation: text })}
            placeholder="Enter preparation method"
            placeholderTextColor={colors.textSecondary}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Side Effects</Text>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.border, color: colors.text }]}
            value={formData.sideEffects}
            onChangeText={(text) => setFormData({ ...formData, sideEffects: text })}
            placeholder="Enter side effects"
            placeholderTextColor={colors.textSecondary}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>History</Text>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.border, color: colors.text }]}
            value={formData.history}
            onChangeText={(text) => setFormData({ ...formData, history: text })}
            placeholder="Enter plant history"
            placeholderTextColor={colors.textSecondary}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Tags (comma separated)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.border, color: colors.text }]}
            value={formData.tags}
            onChangeText={(text) => setFormData({ ...formData, tags: text })}
            placeholder="Enter tags"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Rarity</Text>
          <View style={styles.rarityContainer}>
            {["COMMON", "RARE", "LEGENDARY"].map((rarity) => (
              <TouchableOpacity
                key={rarity}
                style={[
                  styles.rarityButton,
                  formData.rarity === rarity && { backgroundColor: colors.primary },
                ]}
                onPress={() => setFormData({ ...formData, rarity })}
              >
                <Text
                  style={[
                    styles.rarityText,
                    { color: formData.rarity === rarity ? colors.card : colors.text },
                  ]}
                >
                  {rarity}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: colors.primary }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={[styles.submitButtonText, { color: colors.card }]}>
            {loading ? "Adding Plant..." : "Add Plant"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderButton: {
    width: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
  },
  formContainer: {
    padding: 16,
    margin: 16,
    borderRadius: 12,
  },
  imagePicker: {
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imageText: {
    marginTop: 8,
    fontSize: 14,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingTop: 12,
    fontSize: 16,
    textAlignVertical: "top",
  },
  rarityContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  rarityButton: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
  },
  rarityText: {
    fontSize: 12,
    fontWeight: "500",
  },
  submitButton: {
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
})

export default AddPlantScreen 