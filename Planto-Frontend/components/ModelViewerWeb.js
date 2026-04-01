import { Linking, Platform } from "react-native"
import { WebView } from "react-native-webview"

const ModelViewerWeb = ({ modelUrl, autoRotate = true, showAR = true }) => {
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
          .progress {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: white;
            font-family: Arial, sans-serif;
            text-align: center;
          }
          .error {
            position: absolute;
            top: 60%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: red;
            font-family: Arial, sans-serif;
            text-align: center;
            display: none;
          }
          /* Hide the source URL popup */
          .source {
            display: none !important;
          }
        </style>
      </head>
      <body>
        <model-viewer
          id="modelViewer"
          src="${modelUrl}"
          alt="3D Model"
          interaction-prompt="none"
          ${showAR ? 'ar ar-modes="scene-viewer webxr quick-look"' : ""}
          environment-image="https://modelviewer.dev/shared-assets/environments/moon_1k.hdr"
          ${autoRotate ? "auto-rotate" : ""}
          camera-controls
          disable-zoom
          style="width: 100vw; height: 100vh;">
          <div class="progress" id="progress">Loading 3D model...</div>
          <div class="error" id="error">Failed to load 3D model.</div>
        </model-viewer>
        <script>
          const modelViewer = document.getElementById('modelViewer');
          const progress = document.getElementById('progress');
          const error = document.getElementById('error');

          modelViewer.addEventListener('load', () => {
            progress.style.display = 'none';
            error.style.display = 'none';
            
            // Hide any source URL elements that might be created
            const sourceElements = document.querySelectorAll('.source');
            sourceElements.forEach(el => {
              el.style.display = 'none';
            });
          });

          modelViewer.addEventListener('error', () => {
            progress.style.display = 'none';
            error.style.display = 'block';
          });

          // Prevent popup on tap/click and touch events
          const preventPopup = (event) => {
            event.preventDefault();
            event.stopPropagation();
            return false;
          };
          
          // Hide source URL popup using MutationObserver
          const observer = new MutationObserver((mutations) => {
            const sourceElements = document.querySelectorAll('.source');
            sourceElements.forEach(el => {
              el.style.display = 'none';
            });
          });
          
          // Start observing the document body for added nodes
          observer.observe(document.body, { childList: true, subtree: true });
          
          // Additional event to prevent popups
          modelViewer.addEventListener('touchend', preventPopup);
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

export default ModelViewerWeb