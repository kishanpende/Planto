"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet } from "react-native"
import { Button } from "@rneui/themed"

const NetworkDebug = () => {
  const [networkInfo, setNetworkInfo] = useState({
    apiReachable: false,
    lastChecked: null,
    error: null,
  })

  const checkConnection = async () => {
    try {
      const response = await fetch("http://10.0.2.2:5000/api/health", {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      const data = await response.json()

      setNetworkInfo({
        apiReachable: true,
        lastChecked: new Date().toLocaleTimeString(),
        error: null,
        data: data,
      })
    } catch (error) {
      setNetworkInfo({
        apiReachable: false,
        lastChecked: new Date().toLocaleTimeString(),
        error: error.message,
      })
    }
  }

  useEffect(() => {
    checkConnection()
  }, [])

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Network Debug</Text>

      <View style={styles.infoContainer}>
        <Text>API Status: {networkInfo.apiReachable ? "✅ Connected" : "❌ Not Connected"}</Text>
        <Text>Last Checked: {networkInfo.lastChecked || "Never"}</Text>
        {networkInfo.error && <Text style={styles.error}>Error: {networkInfo.error}</Text>}
        {networkInfo.data && <Text>Response: {JSON.stringify(networkInfo.data).substring(0, 100)}...</Text>}
      </View>

      <Button title="Check Connection" onPress={checkConnection} buttonStyle={styles.button} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginTop: 20,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    marginHorizontal: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
  },
  infoContainer: {
    marginBottom: 16,
  },
  error: {
    color: "red",
  },
  button: {
    backgroundColor: "#2089dc",
  },
})

export default NetworkDebug
