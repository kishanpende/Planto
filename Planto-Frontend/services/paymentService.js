import { Platform } from 'react-native';
import apiService from './apiService';

const paymentService = {
  // Create payment intent with Stripe
  createPaymentIntent: async (amount, currency = 'inr') => {
    try {
      const response = await apiService.post('/orders/create-payment-intent', {
        amount,
        currency,
      });
      
      return response.data;
    } catch (error) {
      console.error('Failed to create payment intent', error);
      throw error;
    }
  },
  
  // Process Stripe payment
  processStripePayment: async (paymentIntentId, paymentMethodId) => {
    try {
      const response = await apiService.post('/orders/process-payment', {
        paymentIntentId,
        paymentMethodId,
      });
      
      return response.data;
    } catch (error) {
      console.error('Failed to process Stripe payment', error);
      throw error;
    }
  },
  
  // Initialize Razorpay payment
  initializeRazorpay: async (orderId, amount, currency = 'INR') => {
    try {
      const response = await apiService.post('/orders/razorpay-order', {
        amount,
        currency,
      });
      
      return response.data;
    } catch (error) {
      console.error('Failed to initialize Razorpay', error);
      throw error;
    }
  },
  
  // Verify Razorpay payment
  verifyRazorpayPayment: async (paymentId, orderId, signature) => {
    try {
      const response = await apiService.post('/orders/verify-razorpay', {
        paymentId,
        orderId,
        signature,
      });
      
      return response.data;
    } catch (error) {
      console.error('Failed to verify Razorpay payment', error);
      throw error;
    }
  },
  
  // Create order after successful payment
  createOrder: async (orderData) => {
    try {
      const response = await apiService.post('/orders', orderData);
      return response.data;
    } catch (error) {
      console.error('Failed to create order', error);
      throw error;
    }
  },
  
  // Get platform-specific payment provider
  getPaymentProvider: () => {
    // For India, prefer Razorpay, otherwise use Stripe
    const country = 'IN'; // This would come from user's location or preference
    
    if (country === 'IN') {
      return 'razorpay';
    }
    
    return 'stripe';
  },
};

export default paymentService;
