"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Alert,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { checkConnectivity, getDebugHistory, clearDebugHistory } from "../../utils/api-debug"
import { COLORS } from "../../config"
import Button from "../../components/ui/button"

const DebugScreen = ({ navigation }) => {
  const [serverUrl, setServerUrl] = useState("")
  const [geminiApiKey, setGeminiApiKey] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [testResults, setTestResults] = useState(null)
  const [debugHistory, setDebugHistory] = useState([])
  const [showApiKey, setShowApiKey] = useState(false)

  useEffect(() => {
    loadSettings()
    loadDebugHistory()
  }, [])

  const loadSettings = async () => {
    try {
      const storedServerUrl = await AsyncStorage.getItem("server_url")
      if (storedServerUrl) {
        setServerUrl(storedServerUrl)
      } else {
        // Default server URL
        setServerUrl(defaultUrl)
      }

      const storedApiKey = await AsyncStorage.getItem("gemini_api_key")
      if (storedApiKey) {
        setGeminiApiKey(storedApiKey)
      }
    } catch (error) {
      console.error("Error loading settings:", error)
    }
  }

  const loadDebugHistory = async () => {
    const history = await getDebugHistory()
    setDebugHistory(history)
  }

  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem("server_url", serverUrl)

      if (geminiApiKey) {
        await AsyncStorage.setItem("gemini_api_key", geminiApiKey)
      }

      Alert.alert("Success", "Settings saved successfully. Restart the app for changes to take effect.")
    } catch (error) {
      console.error("Error saving settings:", error)
      Alert.alert("Error", "Failed to save settings")
    }
  }

  const testConnection = async () => {
    setIsLoading(true)
    try {
      const results = await checkConnectivity(serverUrl)
      setTestResults(results)
      await loadDebugHistory()
    } catch (error) {
      console.error("Error testing connection:", error)
      setTestResults({
        error: error.message,
        timestamp: new Date().toISOString(),
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleClearHistory = async () => {
    Alert.alert("Clear History", "Are you sure you want to clear the debug history?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Clear",
        onPress: async () => {
          await clearDebugHistory()
          setDebugHistory([])
        },
        style: "destructive",
      },
    ])
  }

  const renderStatusIcon = (status) => {
    if (status === true) {
      return <Feather name="check-circle" size={18} color={COLORS.success} />
    } else if (status === false) {
      return <Feather name="x-circle" size={18} color={COLORS.destructive} />
    } else {
      return <Feather name="help-circle" size={18} color={COLORS.textSecondary} />
    }
  }

  const renderEndpointStatus = (endpoint) => {
    if (!endpoint) return null

    if (endpoint.ok) {
      return <Text style={styles.statusSuccess}>OK ({endpoint.status})</Text>
    } else if (endpoint.status) {
      return <Text style={styles.statusError}>Error ({endpoint.status})</Text>
    } else if (endpoint.error) {
      return <Text style={styles.statusError}>{endpoint.error}</Text>
    }

    return <Text style={styles.statusNeutral}>Unknown</Text>
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f9f9f9" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>API Debug</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>API Settings</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Server URL</Text>
            <TextInput
              style={styles.input}
              value={serverUrl}
              onChangeText={setServerUrl}
              placeholder="http://192.168.1.14:5000/api"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Gemini API Key</Text>
            <View style={styles.apiKeyContainer}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={geminiApiKey}
                onChangeText={setGeminiApiKey}
                placeholder="Enter Gemini API key"
                secureTextEntry={!showApiKey}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity style={styles.eyeButton} onPress={() => setShowApiKey(!showApiKey)}>
                <Feather name={showApiKey ? "eye-off" : "eye"} size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.buttonRow}>
            <Button title="Save Settings" onPress={saveSettings} style={styles.button} />
            <Button title="Test Connection" onPress={testConnection} style={styles.button} variant="outline" />
          </View>
        </View>

        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Testing connection...</Text>
          </View>
        )}

        {testResults && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Test Results</Text>
            <Text style={styles.timestamp}>{new Date(testResults.timestamp).toLocaleString()}</Text>

            <View style={styles.resultItem}>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Network Connected:</Text>
                <View style={styles.statusContainer}>
                  {renderStatusIcon(testResults.networkConnected)}
                  <Text style={testResults.networkConnected ? styles.statusSuccess : styles.statusError}>
                    {testResults.networkConnected ? "Yes" : "No"}
                  </Text>
                </View>
              </View>

              {testResults.networkType && (
                <Text style={styles.resultDetail}>Network Type: {testResults.networkType}</Text>
              )}
            </View>

            <View style={styles.resultItem}>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Server Reachable:</Text>
                <View style={styles.statusContainer}>
                  {renderStatusIcon(testResults.serverReachable)}
                  <Text style={testResults.serverReachable ? styles.statusSuccess : styles.statusError}>
                    {testResults.serverReachable ? "Yes" : "No"}
                  </Text>
                </View>
              </View>

              <Text style={styles.resultDetail}>URL: {testResults.serverUrl}</Text>

              {testResults.error && <Text style={styles.errorText}>Error: {testResults.error}</Text>}
            </View>

            {testResults.endpoints && Object.keys(testResults.endpoints).length > 0 && (
              <View style={styles.resultItem}>
                <Text style={styles.resultLabel}>Endpoints:</Text>

                {Object.entries(testResults.endpoints).map(([name, status]) => (
                  <View key={name} style={styles.endpointRow}>
                    <Text style={styles.endpointName}>{name}:</Text>
                    {renderEndpointStatus(status)}
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {debugHistory.length > 0 && (
          <View style={styles.section}>
            <View style={styles.historyHeader}>
              <Text style={styles.sectionTitle}>Debug History</Text>
              <TouchableOpacity onPress={handleClearHistory}>
                <Feather name="trash-2" size={18} color={COLORS.destructive} />
              </TouchableOpacity>
            </View>

            {debugHistory.map((item, index) => (
              <View key={index} style={styles.historyItem}>
                <Text style={styles.timestamp}>{new Date(item.timestamp).toLocaleString()}</Text>

                <View style={styles.historyStatusRow}>
                  <View style={styles.historyStatus}>
                    <Text style={styles.historyStatusLabel}>Network:</Text>
                    <View style={styles.statusContainer}>
                      {renderStatusIcon(item.networkConnected)}
                      <Text style={item.networkConnected ? styles.statusSuccess : styles.statusError}>
                        {item.networkConnected ? "Yes" : "No"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.historyStatus}>
                    <Text style={styles.historyStatusLabel}>Server:</Text>
                    <View style={styles.statusContainer}>
                      {renderStatusIcon(item.serverReachable)}
                      <Text style={item.serverReachable ? styles.statusSuccess : styles.statusError}>
                        {item.serverReachable ? "Yes" : "No"}
                      </Text>
                    </View>
                  </View>
                </View>

                {item.error && <Text style={styles.errorText}>Error: {item.error}</Text>}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.text,
  },
  apiKeyContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  eyeButton: {
    position: "absolute",
    right: 12,
    height: "100%",
    justifyContent: "center",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
  },
  loadingContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  timestamp: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  resultItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  resultLabel: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.text,
  },
  resultDetail: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusSuccess: {
    color: COLORS.success,
    marginLeft: 4,
    fontWeight: "500",
  },
  statusError: {
    color: COLORS.destructive,
    marginLeft: 4,
    fontWeight: "500",
  },
  statusNeutral: {
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  errorText: {
    color: COLORS.destructive,
    marginTop: 8,
    fontSize: 14,
  },
  endpointRow: {
    flexDirection: "row",
    marginTop: 8,
    paddingLeft: 16,
  },
  endpointName: {
    fontSize: 14,
    color: COLORS.text,
    width: 80,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  historyItem: {
    padding: 12,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    marginBottom: 12,
  },
  historyStatusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  historyStatus: {
    flexDirection: "row",
    alignItems: "center",
  },
  historyStatusLabel: {
    fontSize: 14,
    color: COLORS.text,
    marginRight: 4,
  },
})

export default DebugScreen
