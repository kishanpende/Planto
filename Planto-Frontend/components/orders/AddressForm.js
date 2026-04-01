"use client"

import { useState } from "react"
import { View, StyleSheet } from "react-native"
import Input from "../ui/input"
import Button from "../ui/button"
import { useToast } from "../ui/toast"

const AddressForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const { toast } = useToast()
  const [name, setName] = useState(initialData.name || "")
  const [phone, setPhone] = useState(initialData.phone || "")
  const [street, setStreet] = useState(initialData.street || "")
  const [city, setCity] = useState(initialData.city || "")
  const [state, setState] = useState(initialData.state || "")
  const [zipCode, setZipCode] = useState(initialData.zipCode || "")
  const [isDefault, setIsDefault] = useState(initialData.isDefault || false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = () => {
    // Validate form
    if (!name || !phone || !street || !city || !state || !zipCode) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    // Create address object
    const addressData = {
      name,
      phone,
      street,
      city,
      state,
      zipCode,
      isDefault,
    }

    // Submit to parent component
    onSubmit(addressData)
  }

  return (
    <View style={styles.container}>
      <Input
        label="Full Name"
        value={name}
        onChangeText={setName}
        placeholder="Enter your full name"
        style={styles.input}
      />

      <Input
        label="Phone Number"
        value={phone}
        onChangeText={setPhone}
        placeholder="Enter your phone number"
        keyboardType="phone-pad"
        style={styles.input}
      />

      <Input
        label="Street Address"
        value={street}
        onChangeText={setStreet}
        placeholder="Enter your street address"
        style={styles.input}
      />

      <Input label="City" value={city} onChangeText={setCity} placeholder="Enter your city" style={styles.input} />

      <View style={styles.row}>
        <View style={styles.halfInput}>
          <Input label="State" value={state} onChangeText={setState} placeholder="Enter state" />
        </View>

        <View style={styles.halfInput}>
          <Input
            label="ZIP Code"
            value={zipCode}
            onChangeText={setZipCode}
            placeholder="Enter ZIP code"
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Cancel" variant="outline" onPress={onCancel} style={styles.cancelButton} />
        <Button
          title={loading ? "Saving..." : "Save Address"}
          onPress={handleSubmit}
          disabled={loading}
          style={styles.saveButton}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  halfInput: {
    width: "48%",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    flex: 1,
    marginLeft: 8,
  },
})

export default AddressForm
