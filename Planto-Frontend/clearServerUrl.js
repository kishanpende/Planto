import AsyncStorage from '@react-native-async-storage/async-storage';

// Set the correct server URL
const correctServerUrl = 'http://192.168.0.112:5000/api';

// Function to set the correct server URL in AsyncStorage
const setCorrectServerUrl = async () => {
  try {
    await AsyncStorage.setItem('server_url', correctServerUrl);
    console.log('Stored server URL set to:', correctServerUrl);
  } catch (error) {
    console.error('Error setting server URL:', error);
  }
};

// Run the function
setCorrectServerUrl();
