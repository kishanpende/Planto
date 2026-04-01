"use client"

import React from "react"
import { View, TouchableOpacity, StyleSheet } from "react-native"
import { COLORS } from "../../config"

const RadioGroupContext = React.createContext(null)

export const RadioGroup = ({ value, onValueChange, children }) => {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <View style={styles.radioGroup}>{children}</View>
    </RadioGroupContext.Provider>
  )
}

export const RadioGroupItem = ({ value, id }) => {
  const context = React.useContext(RadioGroupContext)

  if (!context) {
    throw new Error("RadioGroupItem must be used within a RadioGroup")
  }

  const { value: selectedValue, onValueChange } = context
  const isSelected = selectedValue === value

  return (
    <TouchableOpacity
      style={styles.radioItem}
      onPress={() => onValueChange(value)}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      accessibilityLabel={id}
    >
      <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
        {isSelected && <View style={styles.radioInnerCircle} />}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  radioGroup: {
    width: "100%",
  },
  radioItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS?.primary || "#3498db",
    justifyContent: "center",
    alignItems: "center",
  },
  radioCircleSelected: {
    borderColor: COLORS?.primary || "#3498db",
  },
  radioInnerCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS?.primary || "#3498db",
  },
})
