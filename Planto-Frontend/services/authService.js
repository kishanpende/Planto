import apiService from './apiService';

class AuthService {
  async register(userData) {
    try {
      console.log('AuthService: Starting registration request...');
      
      // Use AbortController for proper timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
      
      try {
        const response = await apiService.post('/auth/register', userData);
        clearTimeout(timeoutId);
        
        console.log('AuthService: Register response received:', response);
        return response.data;
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    } catch (error) {
      console.error('AuthService: Register error details:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status
      });
      
      // Enhance error object with more details
      const enhancedError = new Error(error.message || 'Registration failed');
      enhancedError.code = error.code;
      enhancedError.response = error.response;
      enhancedError.isNetworkError = error.message?.includes('Network Error') || error.code === 'NETWORK_ERROR';
      enhancedError.isTimeout = error.message?.includes('timeout') || error.message?.includes('abort');
      
      throw enhancedError;
    }
  }
}

export const authService = new AuthService();
