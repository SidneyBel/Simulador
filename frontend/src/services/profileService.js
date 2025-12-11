import api from './api';

export const profileService = {
  async getUserProfile(userId) {
    try {
      const response = await api.get(`/profiles/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  async getTeachers() {
    try {
      const response = await api.get('/profiles/role/teachers');
      return response.data;
    } catch (error) {
      console.error('Error fetching teachers:', error);
      throw error;
    }
  },

  async getStudents() {
    try {
      const response = await api.get('/profiles/role/students');
      return response.data;
    } catch (error) {
      console.error('Error fetching students:', error);
      throw error;
    }
  }
};