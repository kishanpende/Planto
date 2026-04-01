/**
 * Server configuration for AR-Veda application
 * This file centralizes all server URL configurations
 */

// Available server environments
export const SERVER_ENVIRONMENTS = {
  PRODUCTION: {
    name: 'Production',
    url: 'https://arveda-backend.onrender.com/api',
    description: 'Deployed production server'
  },
  DEVELOPMENT: {
    name: 'Development',
    url: 'http://localhost:5000/api',
    description: 'Local development server'
  },
  NETWORK: {
    name: 'Network',
    url: 'http://192.168.1.14:5000/api',
    description: 'Network development server (replace with your IP)'
  }
};

// Default server configuration
export const DEFAULT_SERVER_URL = SERVER_ENVIRONMENTS.PRODUCTION.url;

// Helper function to get server URL from environment or storage
export const getServerUrl = async () => {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const storedUrl = await AsyncStorage.getItem('server_url');
    return storedUrl || DEFAULT_SERVER_URL;
  } catch (error) {
    console.error('Error getting server URL:', error);
    return DEFAULT_SERVER_URL;
  }
};

// Helper function to set server URL
export const setServerUrl = async (url) => {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.setItem('server_url', url);
    return true;
  } catch (error) {
    console.error('Error setting server URL:', error);
    return false;
  }
};

// Check if a URL is valid
export const isValidServerUrl = (url) => {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch (error) {
    return false;
  }
};
