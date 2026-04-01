import React, { useState } from "react"
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from "react-native"
import { useNavigation, useRoute } from "@react-navigation/native"
import { COLORS } from "../../config"
import Button from "../../components/ui/button"

const AddAddress = () => {
  const navigation = useNavigation()
  const route = useRoute()
  const { onAddressAdded } = route.params || {}

  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [street, setStreet] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [zipCode, setZipCode] = useState("")

  const handleSave = () => {
    if (!name || !phone || !street || !city || !state || !zipCode) {
      Alert.alert("Validation Error", "Please fill in all fields.")
      return
    }

    const newAddress = {
      id: Date.now().toString(),
      name,
      phone,
      street,
      city,
      state,
      zipCode,
      isDefault: false,
    }

    if (onAddressAdded) {
      onAddressAdded(newAddress)
    }

    navigation.goBack()
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add New Address</Text>

      <TextInput
        style={styles.input}
        placeholder="Name"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
      />
      <TextInput
        style={styles.input}
        placeholder="Phone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Street"
        value={street}
        onChangeText={setStreet}
      />
      <TextInput
        style={styles.input}
        placeholder="City"
        value={city}
        onChangeText={setCity}
      />
      <TextInput
        style={styles.input}
        placeholder="State"
        value={state}
        onChangeText={setState}
      />
      <TextInput
        style={styles.input}
        placeholder="Zip Code"
        value={zipCode}
        onChangeText={setZipCode}
        keyboardType="numeric"
      />

      <Button title="Save Address" onPress={handleSave} style={styles.saveButton} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 24,
    color: COLORS.text,
  },
  input: {
    height: 48,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    color: COLORS.text,
  },
  saveButton: {
    marginTop: 16,
  },
})

export default AddAddress
