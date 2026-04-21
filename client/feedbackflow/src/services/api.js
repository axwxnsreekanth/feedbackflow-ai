// src/services/api.js
import axios from 'axios';

// Set up the base configuration
const api = axios.create({
  // Pointing to your local backend server
  baseURL: 'http://localhost:8080/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});


// Add this inside your src/services/api.js file
export const authService = {
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials); // Adjust endpoint if needed
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};



export const feedbackService = {
  // Customer POST: Submit new feedback
  submitFeedback: async (feedbackData) => {
    try {
      const response = await api.post('/feedback', feedbackData);
      return response.data;
    } catch (error) {
      console.error("Error submitting feedback:", error);
      throw error;
    }
  },

  // Customer GET: Track existing feedback
  trackFeedback: async (feedbackId) => {
    try {
      const response = await api.get(`/feedback/${feedbackId}`);
      return response.data;
    } catch (error) {
      console.error("Error tracking feedback:", error);
      throw error;
    }
  },
  getFeedbacksByEmail: async (email) => {
    try {
      // Adjust this URL to match your exact backend route!
      // Example: If your backend expects a query param like /feedback?email=test@test.com
      const response = await api.get(`/feedback/email/${email}`); 
      return response.data;
    } catch (error) {
      console.error("Error fetching feedbacks:", error);
      throw error;
    }
  },

  // Admin GET: Fetch all complaints
  getAllComplaints: async () => {
    try {
      const response = await api.get('/feedback');
      return response.data;
    } catch (error) {
      console.error("Error fetching complaints:", error);
      throw error;
    }
  }
};



export default api;