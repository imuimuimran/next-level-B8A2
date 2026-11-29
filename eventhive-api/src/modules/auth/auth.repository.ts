
import pool from "../../config/db.js";

// Allowed user roles
export type UserRole = "attendee" | "organizer";

// User information needed for authentication
export interface AuthUserRecord {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

// Safe user information returned after registration
export interface CreatedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

// Find a user by email
export const findUserByEmail = async (
  email: string
): Promise<AuthUserRecord | null> => {
  const result = await pool.query<AuthUserRecord>(
    `SELECT id, name, email, password, role
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0] ?? null;
};

// Create a new user
export const createUser = async (userData: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<CreatedUser> => {
  const result = await pool.query<CreatedUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [
      userData.name,
      userData.email,
      userData.password,
      userData.role,
    ]
  );

  return result.rows[0];
};
