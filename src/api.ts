import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

export const api = {
  async getSpecimens() {
    const response = await axios.get(`${BASE_URL}/specimens`);
    return response.data;
  },

  async getSpecimen(id: number) {
    const response = await axios.get(`${BASE_URL}/specimens/${id}`);
    return response.data;
  },

  async getSpecimenHistory(id: number) {
    const response = await axios.get(`${BASE_URL}/specimens/${id}/history`);
    return response.data;
  },

  async uploadImage(specimenId: number, file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post(
      `${BASE_URL}/specimens/${specimenId}/upload-image`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },
};
