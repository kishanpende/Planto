import * as FileSystem from "expo-file-system"
import * as Sharing from "expo-sharing"
import * as IntentLauncher from "expo-intent-launcher"
import { Platform } from "react-native"
import apiService from "./apiService"

const receiptService = {
  // Get receipt PDF from backend
  getReceiptPdf: async (orderId) => {
    try {
      // Request the PDF from the server
      const response = await apiService.get(`/orders/${orderId}/receipt`, {
        responseType: "blob",
      })

      return response.data
    } catch (error) {
      console.error("Failed to get receipt PDF", error)
      throw error
    }
  },

  // Download receipt PDF
  downloadReceipt: async (orderId, fileName = "receipt.pdf") => {
    try {
      // Create a directory for receipts if it doesn't exist
      const receiptDir = `${FileSystem.documentDirectory}receipts/`
      const dirInfo = await FileSystem.getInfoAsync(receiptDir)

      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(receiptDir, { intermediates: true })
      }

      const fileUri = `${receiptDir}${fileName}`

      // Check if we already have this receipt cached
      const fileInfo = await FileSystem.getInfoAsync(fileUri)

      if (!fileInfo.exists) {
        // Get the receipt URL from the server
        const response = await apiService.get(`/orders/${orderId}/receipt-url`)

        if (!response.data.success || !response.data.data) {
          throw new Error("Failed to get receipt URL")
        }

        const receiptUrl = response.data.data

        // Download the PDF from the server
        await FileSystem.downloadAsync(`${apiService.BASE_URL}${receiptUrl}`, fileUri)
      }

      return fileUri
    } catch (error) {
      console.error("Failed to download receipt", error)
      throw error
    }
  },

  // Share receipt PDF
  shareReceipt: async (fileUri) => {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        throw new Error("Sharing is not available on this device")
      }

      await Sharing.shareAsync(fileUri)
    } catch (error) {
      console.error("Failed to share receipt", error)
      throw error
    }
  },

  // Open receipt PDF
  openReceipt: async (fileUri) => {
    try {
      if (Platform.OS === "ios") {
        await Sharing.shareAsync(fileUri)
      } else {
        // Android
        const contentUri = await FileSystem.getContentUriAsync(fileUri)
        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: contentUri,
          flags: 1,
          type: "application/pdf",
        })
      }
    } catch (error) {
      console.error("Failed to open receipt", error)
      throw error
    }
  },
}

export default receiptService
