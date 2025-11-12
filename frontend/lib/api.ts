import { Patient, PatientCreate, PatientQRResponse } from '@/app/api';

export const patientApi = {
  async getAll(): Promise<Patient[]> {
    try {
      const response = await fetch('http://localhost:8000/api/patients');
      if (!response.ok) throw new Error('Failed to fetch patients');
      return response.json();
    } catch (error) {
      console.error('Error fetching patients:', error);
      throw error;
    }
  },

  async getById(id: number): Promise<Patient> {
    try {
      const response = await fetch(`http://localhost:8000/api/patients/${id}`);
      if (!response.ok) throw new Error('Failed to fetch patient');
      return response.json();
    } catch (error) {
      console.error('Error fetching patient:', error);
      throw error;
    }
  },

  async create(patientData: PatientCreate): Promise<Patient> {
    try {
      const response = await fetch('http://localhost:8000/api/patients/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(patientData),
      });
      if (!response.ok) throw new Error('Failed to create patient');
      return response.json();
    } catch (error) {
      console.error('Error creating patient:', error);
      throw error;
    }
  },

  async update(id: number, patientData: PatientCreate): Promise<Patient> {
    try {
      const response = await fetch(`http://localhost:8000/api/patients/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(patientData),
      });
      if (!response.ok) throw new Error('Failed to update patient');
      return response.json();
    } catch (error) {
      console.error('Error updating patient:', error);
      throw error;
    }
  },

  async delete(id: number): Promise<void> {
    try {
      const response = await fetch(`http://localhost:8000/api/patients/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete patient');
    } catch (error) {
      console.error('Error deleting patient:', error);
      throw error;
    }
  },

  async regenerateQR(id: number): Promise<PatientQRResponse> {
    try {
      const response = await fetch(`http://localhost:8000/api/patients/${id}/qrcode`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to regenerate QR');
      return response.json();
    } catch (error) {
      console.error('Error regenerating QR:', error);
      throw error;
    }
  },
};
