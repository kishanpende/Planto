"use client"

import { useState } from "react"
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native"
import { WebView } from "react-native-webview"
import { Feather } from "@expo/vector-icons"
import { COLORS } from "../config"
import receiptService from "../services/receiptService"

const ReceiptViewer = ({ orderId, receiptUrl, style }) => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [downloadProgress, setDownloadProgress] = useState(0)

  const handleDownload = async () => {
    try {
      setLoading(true)
      const fileUri = await receiptService.downloadReceipt(orderId)
      await receiptService.shareReceipt(fileUri)
    } catch (error) {
      setError("Failed to download receipt. Please try again.")
      console.error("Download error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Text style={styles.title}>Order Receipt</Text>
        <TouchableOpacity style={styles.downloadButton} onPress={handleDownload} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Feather name="download" size={16} color="#fff" />
              <Text style={styles.downloadText}>Download</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={40} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setError(null)
              setLoading(true)
            }}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.webViewContainer}>
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Loading receipt...</Text>
            </View>
          )}
          <WebView
            source={{ uri: receiptUrl }}
            style={styles.webView}
            onLoad={() => setLoading(false)}
            onError={() => {
              setLoading(false)
              setError("Failed to load receipt. Please try again.")
            }}
          />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },
  downloadButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  downloadText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 14,
  },
  webViewContainer: {
    height: 500,
    position: "relative",
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  errorContainer: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    height: 300,
  },
  errorText: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: "center",
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
  },
  retryText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 16,
  },
})

export default ReceiptViewer
