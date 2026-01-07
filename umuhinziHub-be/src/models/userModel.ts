// src/models/userModel.ts
import pool from '../config/database';

export interface User {
  id?: string;
  name: string;
  email: string;
  password?: string;
  google_id?: string;
  reset_token?: string;
  reset_token_expiry?: Date;
  role?: string;
  language_preference?: 'en' | 'rw';
  phone_number?: string;
  location_data?: any;
  farm_size?: number;
  water_source_type?: string;
  daily_water_capacity?: number;
}

// Create a new user
export const createUser = async ({ name, email, password, role, language_preference, google_id, phone_number, location_data, farm_size, water_source_type, daily_water_capacity }: User): Promise<any> => {
  const result = await pool.query(
    // ✅ ADD fields to the query
    'INSERT INTO users (name, email, password, role, language_preference, google_id, phone_number, location_data, farm_size, water_source_type, daily_water_capacity) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *',
    [name, email, password, role || 'user', language_preference || 'en', google_id || null, phone_number || null, location_data || null, farm_size || null, water_source_type || null, daily_water_capacity || null]
  );
  return result.rows[0];
};

// Find user by email
export const findUserByEmail = async (email: string): Promise<any | null> => {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
};

// ✅ --- ADD THIS NEW FUNCTION ---
// Find user by Google ID
export const findUserByGoogleId = async (googleId: string): Promise<any | null> => {
  const result = await pool.query('SELECT * FROM users WHERE google_id = $1', [googleId]);
  return result.rows[0] || null;
};

// ✅ --- ADD THIS NEW FUNCTION ---
// Update a user's Google ID
export const linkGoogleAccount = async (email: string, googleId: string): Promise<any> => {
  const result = await pool.query(
    'UPDATE users SET google_id = $1 WHERE email = $2 RETURNING *',
    [googleId, email]
  );
  return result.rows[0];
};

// Find user by ID
export const findUserById = async (id: string): Promise<any | null> => {
  const result = await pool.query('SELECT id, name, email, role, language_preference, phone_number, location_data, farm_size, water_source_type, daily_water_capacity FROM users WHERE id = $1', [id]);
  return result.rows[0] || null;
};

// ... (rest of your file: setResetToken, resetPassword) ...
export const setResetToken = async (email: string, token: string, expiry: Date): Promise<void> => {
  await pool.query(
    'UPDATE users SET reset_token=$1, reset_token_expiry=$2 WHERE email=$3',
    [token, expiry, email]
  );
};

export const resetPassword = async (token: string, newPassword: string): Promise<any> => {
  const result = await pool.query(
    'UPDATE users SET password=$1, reset_token=NULL, reset_token_expiry=NULL WHERE reset_token=$2 RETURNING id, name, email, role, language_preference',
    [newPassword, token]
  );
  return result.rows[0];
};