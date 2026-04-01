"use client"

import React from "react"
import { StyleSheet, View, ActivityIndicator } from "react-native"
import { WebView } from "react-native-webview"

const ModelViewer = ({ modelUri, onError }) => {
  if (!modelUri) {
    return null
  }

  // HTML content to load model-viewer with the given modelUri
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>3D Model Viewer</title>
      <script type="module" src="https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js"></script>
      <style>
        body, html {
          margin: 0;
          padding: 0;
          height: 100%;
          background-color: black;
          overflow: hidden;
        }
        model-viewer {
          width: 100vw;
          height: 100vh;
          background-color: black;
        }
      </style>
    </head>
    <body>
      <model-viewer src="${modelUri}" alt="3D Model" auto-rotate camera-controls  style="width: 100%; height: 100%;"></model-viewer>
    </body>
    </html>
  `

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={['*']}
        source={{ html: htmlContent }}
        style={styles.webview}
        onError={onError}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#fff" />
          </View>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  webview: {
    flex: 1,
    backgroundColor: "black",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black",
  },
})

export default ModelViewer
