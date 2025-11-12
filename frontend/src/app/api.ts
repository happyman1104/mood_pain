export const API_URL = "http://localhost:8000";

// Types for authentication
export interface User {
  id: number;
  username: string;
  email: string;
  full_name?: string;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  full_name?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface RefreshData {
  refresh_token: string;
}

// Authentication functions
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (!res.ok) {
    let errorMessage = 'Login failed';
    try {
      const error = await res.json();
      errorMessage = error.detail || error.message || errorMessage;
    } catch {
      errorMessage = `Login failed: ${res.status} ${res.statusText}`;
    }
    throw new Error(errorMessage);
  }

  return res.json();
}

export async function register(userData: RegisterData): Promise<{ message: string; user: User }> {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Registration failed');
  }

  return res.json();
}

export async function refreshToken(refreshData: RefreshData): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/api/auth/refresh`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(refreshData),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Token refresh failed');
  }

  return res.json();
}

export async function getCurrentUser(token: string): Promise<User> {
  const res = await fetch(`${API_URL}/api/auth/me`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    let errorMessage = 'Failed to get user info';
    try {
      const error = await res.json();
      errorMessage = error.detail || error.message || errorMessage;
    } catch {
      errorMessage = `Failed to get user info: ${res.status} ${res.statusText}`;
    }
    throw new Error(errorMessage);
  }

  return res.json();
}

export async function logout(): Promise<{ message: string }> {
  // Since backend doesn't have a logout endpoint, we'll just return success
  // Logout is handled client-side by removing tokens
  return Promise.resolve({ message: 'Logged out successfully' });
}

// Existing API functions (updated with auth support)
export async function getPatients(token?: string) {
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/api/patients`, { headers });
  if (!res.ok) return [];
  return res.json();
}

export async function getEntries(token?: string) {
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/api/entries`, { headers });
  if (!res.ok) return [];
  return res.json();
}

// Patient types
export interface Patient {
  id: number;
  name: string;
  age: number;
  room: string;
  qr_token?: string;
  created_at: string;
}

export interface PatientCreate {
  name: string;
  age: number;
  room: string;
}

export interface PatientQRResponse {
  patient_id: number;
  qr_token: string;
  qr_url: string;
  generated_at: string;
  expires_at: string;
}

export interface QRAuthResponse {
  type: "individual" | "universal" | "new_patient" | "patient_list";
  patient: PatientByTokenResponse | null;
  message: string;
  is_universal?: boolean;
  patients?: PatientByTokenResponse[];
}

export interface PatientByTokenResponse {
  id: number;
  name: string;
  age: number;
  room: string;
  created_at: string;
}

// Entry types
export interface EntryCreate {
  patient_id: number;
  mood: string;
  pain_level: number;
  note?: string;
}

export interface Entry {
  id: number;
  patient_id: number;
  mood: string;
  pain_level: number;
  note?: string;
  created_at: string;
}

// Patient API functions
export async function createPatient(patientData: PatientCreate, token?: string): Promise<Patient> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/api/patients/`, {
    method: 'POST',
    headers,
    body: JSON.stringify(patientData),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Failed to create patient');
  }

  return res.json();
}

export async function getPatientById(patientId: number, token?: string): Promise<Patient> {
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/api/patients/${patientId}`, { headers });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Patient not found');
  }

  return res.json();
}

export async function generateQRCode(patientId: number, baseUrl?: string, token?: string): Promise<PatientQRResponse> {
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = new URL(`${API_URL}/api/patients/${patientId}/qrcode`);
  if (baseUrl) {
    url.searchParams.append('base_url', baseUrl);
  }

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Failed to generate QR code');
  }

  return res.json();
}

export async function getPatientQRImage(patientId: number, baseUrl?: string, token?: string): Promise<Blob> {
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = new URL(`${API_URL}/patient/${patientId}/qrcode/image`);
  if (baseUrl) {
    url.searchParams.append('base_url', baseUrl);
  }

  const res = await fetch(url.toString(), { headers });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Failed to generate QR code image');
  }

  return res.blob();
}

export async function getUniversalQRImage(token?: string): Promise<Blob> {
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/api/qr/universal-qr/image`, { headers });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Failed to generate universal QR code image');
  }

  return res.blob();
}

export async function getPatientByToken(token: string): Promise<PatientByTokenResponse> {
  const res = await fetch(`${API_URL}/patient/by-token/${token}`);

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Invalid or expired QR token');
  }

  return res.json();
}

export async function validateQRToken(token: string): Promise<QRAuthResponse> {
  const res = await fetch(`${API_URL}/patient/by-token/${token}`);

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Invalid QR token');
  }

  return res.json();
}

export async function createPatientWithUniversalToken(token: string, patientData: {
  name: string;
  age: number;
  room: string;
}): Promise<QRAuthResponse> {
  const res = await fetch(`${API_URL}/patient/create-with-universal-token?token=${token}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(patientData),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Failed to create patient');
  }

  return res.json();
}

export async function getPatientsForUniversalToken(token: string): Promise<QRAuthResponse> {
  const res = await fetch(`${API_URL}/patient/list-for-universal/${token}`);

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Failed to get patients');
  }

  return res.json();
}

// Entry API functions
export async function createEntry(entryData: EntryCreate): Promise<Entry> {
  const res = await fetch(`${API_URL}/api/entries/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(entryData),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Failed to create entry');
  }

  return res.json();
}

export async function getPatientEntries(patientId: number): Promise<Entry[]> {
  const res = await fetch(`${API_URL}/api/entries/patient/${patientId}`);

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || 'Failed to get patient entries');
  }

  return res.json();
}
