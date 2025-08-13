/**
 * API Service Layer for MedBot Frontend
 * Handles all communication with the Django REST API backend
 */

const API_BASE_URL = 'http://localhost:8000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('authToken');
  }

  /**
   * Set authentication token
   * @param {string} token - JWT token
   */
  setAuthToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }
  }

  /**
   * Get authentication headers
   * @returns {Object} Headers object
   */
  getAuthHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (this.token) {
      headers['Authorization'] = `Token ${this.token}`;
    }
    
    return headers;
  }

  /**
   * Make HTTP request to API
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise} Response data
   */
  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getAuthHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // User Authentication Methods
  
  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise} Registration response
   */
  async registerUser(userData) {
    return this.makeRequest('/users/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  /**
   * Login user
   * @param {Object} credentials - Login credentials
   * @returns {Promise} Login response
   */
  async loginUser(credentials) {
    const response = await this.makeRequest('/users/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    return response;
  }

  /**
   * Logout user
   * @returns {Promise} Logout response
   */
  async logoutUser() {
    try {
      await this.makeRequest('/users/logout/', {
        method: 'POST',
      });
    } finally {
      this.setAuthToken(null);
    }
  }

  /**
   * Get user profile
   * @returns {Promise} User profile data
   */
  async getUserProfile() {
    return this.makeRequest('/users/profile/');
  }

  /**
   * Update user profile
   * @param {Object} profileData - Updated profile data
   * @returns {Promise} Updated profile data
   */
  async updateUserProfile(profileData) {
    return this.makeRequest('/users/profile/update/', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Symptom Management Methods

  /**
   * Create new symptom entry
   * @param {Object} symptomData - Symptom entry data
   * @returns {Promise} Created symptom entry
   */
  async createSymptomEntry(symptomData) {
    return this.makeRequest('/symptoms/create/', {
      method: 'POST',
      body: JSON.stringify(symptomData),
    });
  }

  /**
   * Get user's symptom entries
   * @param {number} page - Page number for pagination
   * @returns {Promise} List of symptom entries
   */
  async getSymptomEntries(page = 1) {
    return this.makeRequest(`/symptoms/list/?page=${page}`);
  }

  /**
   * Get specific symptom entry details
   * @param {number} symptomId - Symptom entry ID
   * @returns {Promise} Symptom entry details
   */
  async getSymptomEntry(symptomId) {
    return this.makeRequest(`/symptoms/${symptomId}/`);
  }

  /**
   * Update symptom entry
   * @param {number} symptomId - Symptom entry ID
   * @param {Object} symptomData - Updated symptom data
   * @returns {Promise} Updated symptom entry
   */
  async updateSymptomEntry(symptomId, symptomData) {
    return this.makeRequest(`/symptoms/${symptomId}/update/`, {
      method: 'PUT',
      body: JSON.stringify(symptomData),
    });
  }

  /**
   * Delete symptom entry
   * @param {number} symptomId - Symptom entry ID
   * @returns {Promise} Deletion response
   */
  async deleteSymptomEntry(symptomId) {
    return this.makeRequest(`/symptoms/${symptomId}/delete/`, {
      method: 'DELETE',
    });
  }

  /**
   * Get user's symptom history with pagination
   * @param {number} page - Page number
   * @returns {Promise} Symptom history data
   */
  async getSymptomHistory(page = 1) {
    return this.makeRequest(`/symptoms/history/?page=${page}`);
  }

  // Routing and Analysis Methods

  /**
   * Get available medical departments
   * @returns {Promise} List of departments
   */
  async getDepartments() {
    return this.makeRequest('/routing/departments/');
  }

  /**
   * Get specific department details
   * @param {number} departmentId - Department ID
   * @returns {Promise} Department details
   */
  async getDepartment(departmentId) {
    return this.makeRequest(`/routing/departments/${departmentId}/`);
  }

  /**
   * Analyze symptoms and get routing recommendation
   * @param {number} symptomEntryId - Symptom entry ID to analyze
   * @returns {Promise} Analysis results with routing recommendation
   */
  async analyzeSymptoms(symptomEntryId) {
    return this.makeRequest('/routing/analyze/', {
      method: 'POST',
      body: JSON.stringify({ symptom_entry_id: symptomEntryId }),
    });
  }

  /**
   * Get user's routing results
   * @param {number} page - Page number for pagination
   * @returns {Promise} List of routing results
   */
  async getRoutingResults(page = 1) {
    return this.makeRequest(`/routing/results/?page=${page}`);
  }

  /**
   * Get specific routing result details
   * @param {number} resultId - Routing result ID
   * @returns {Promise} Routing result details
   */
  async getRoutingResult(resultId) {
    return this.makeRequest(`/routing/results/${resultId}/`);
  }

  /**
   * Get user's routing history with pagination
   * @param {number} page - Page number
   * @returns {Promise} Routing history data
   */
  async getRoutingHistory(page = 1) {
    return this.makeRequest(`/routing/history/?page=${page}`);
  }

  // Utility Methods

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated() {
    return !!this.token;
  }

  /**
   * Get current auth token
   * @returns {string|null} Current token
   */
  getAuthToken() {
    return this.token;
  }

  /**
   * Clear authentication data
   */
  clearAuth() {
    this.setAuthToken(null);
  }
}

// Create and export singleton instance
const apiService = new ApiService();
export default apiService;

