"use client"

import { useState } from "react"
import { View, Text, StyleSheet, SafeAreaView, StatusBar, Platform } from "react-native"
import { Picker } from "@react-native-picker/picker"
import ModelViewerWeb from "../components/ModelViewerWeb"
import { getDefaultPlantModels } from "../utils/3DModelHelper"

const ModelViewerScreen = () => {
  const models = getDefaultPlantModels()
  const [selectedModel, setSelectedModel] = useState(models[0])

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.content}>
        <Text style={styles.heading}>Select a 3D Model</Text>

        <Picker
          selectedValue={selectedModel.label}
          onValueChange={(value) => setSelectedModel(models.find((m) => m.label === value))}
        >
          {models.map((model) => (
            <Picker.Item key={model.label} label={model.label} value={model.label} />
          ))}
        </Picker>

        <View style={styles.viewer}>
          <ModelViewerWeb modelUrl={selectedModel.url} />
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  content: {
    flex: 1,
  },
  heading: {
    fontSize: 20,
    textAlign: "center",
    marginVertical: 10,
    fontWeight: "bold",
  },
  viewer: {
    flex: 1,
  },
})

export default ModelViewerScreen
