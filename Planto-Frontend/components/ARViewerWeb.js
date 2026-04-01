import { Linking, Platform } from "react-native"
import { WebView } from "react-native-webview"

const ARViewerWeb = ({ modelUrl, modelName }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <script type="module" src="https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js"></script>
        <style>
          body { 
            margin: 0; 
            padding: 0; 
            overflow: hidden; 
            background-color: #000;
          }
          model-viewer {
            width: 100vw;
            height: 100vh;
            background-color: transparent;
          }
          .ar-button {
            position: absolute;
            bottom: 16px;
            left: 50%;
            transform: translateX(-50%);
            padding: 12px 24px;
            background-color: #4CAF50;
            color: white;
            font-weight: bold;
            border-radius: 8px;
            border: none;
            font-size: 16px;
            z-index: 10;
          }
          .prompt {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: white;
            font-size: 18px;
            text-align: center;
            background-color: rgba(0,0,0,0.7);
            padding: 16px;
            border-radius: 8px;
            max-width: 80%;
          }
          .progress {
            position: absolute;
            top: 40%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: white;
            font-family: Arial, sans-serif;
            text-align: center;
          }
          .error {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: red;
            font-family: Arial, sans-serif;
            text-align: center;
            display: none;
            z-index: 20;
          }
        </style>
      </head>
      <body>
        <model-viewer
          id="modelViewer"
          src="${modelUrl}"
          alt="${modelName || "3D Model"}"
          ar
          ar-modes="scene-viewer webxr quick-look"
          ar-scale="fixed"
          camera-controls
          style="width: 100vw; height: 100vh;">
          <div class="progress" id="progress">Loading 3D model...</div>
          <div class="error" id="error">Failed to load 3D model.</div>
          <div class="prompt">Tap the AR button below to view this plant in your space</div>
          <button class="ar-button" slot="ar-button">
            View in your space
          </button>
        </model-viewer>
        <script>
          const modelViewer = document.getElementById('modelViewer');
          const progress = document.getElementById('progress');
          const error = document.getElementById('error');
          
          modelViewer.addEventListener('load', () => {
            progress.style.display = 'none';
            error.style.display = 'none';
          });
          
          modelViewer.addEventListener('error', () => {
            progress.style.display = 'none';
            error.style.display = 'block';
          });
        </script>
      </body>
    </html>
  `

  const onShouldStartLoad = ({ url }) => {
    // If it's an intent:// link or Scene Viewer intent, open externally
    if (url.startsWith("intent://") || url.includes("arvr.google.com/scene-viewer")) {
      // On Android convert the intent URL to a proper https link to Scene Viewer
      if (Platform.OS === "android") {
        const match = url.match(/file=([^&]+)/)
        if (match && match[1]) {
          const fileUrl = decodeURIComponent(match[1])
          const sceneUrl = `https://arvr.google.com/scene-viewer/1.0?file=${fileUrl}&mode=ar_preferred`
          Linking.openURL(sceneUrl)
        } else {
          Linking.openURL(url)
        }
      } else {
        // iOS / other: just try to open it
        Linking.openURL(url)
      }
      return false // prevent WebView from loading it
    }
    // Otherwise, let the WebView handle it
    return true
  }

  return (
    <WebView
      originWhitelist={["*"]}
      source={{ html: htmlContent }}
      javaScriptEnabled={true}
      domStorageEnabled={true}
      allowsInlineMediaPlayback={true}
      onShouldStartLoadWithRequest={onShouldStartLoad}
    />
  )
}

export default ARViewerWeb
