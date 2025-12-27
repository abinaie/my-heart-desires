/**
 * Authentication API endpoints
 */

import { apiRequest } from './client';
import { setAuthToken, deleteAuthToken } from '../auth/storage';
import type { LoginRequest, SignupRequest, AuthResponse, MeResponse } from '@/types/api';

/**
 * Login with email and password
 * Stores the JWT token in storage
 */
export async function login(credentials: LoginRequest): Promise<AuthResponse> {
  const response = await apiRequest<AuthResponse>('/api/mobile/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    requiresAuth: false,
  });

  // Store token
  await setAuthToken(response.token);

  return response;
}

/**
 * Sign up new user
 * Stores the JWT token in storage
 */
export async function signup(data: SignupRequest): Promise<AuthResponse> {
  const response = await apiRequest<AuthResponse>('/api/mobile/auth/signup', {
    method: 'POST',
    body: JSON.stringify(data),
    requiresAuth: false,
  });

  // Store token
  await setAuthToken(response.token);

  return response;
}

/**
 * Logout - removes the token from storage
 */
export async function logout(): Promise<void> {
  await deleteAuthToken();
}

/**
 * Get current authenticated user
 * Used for token validation on app start
 */
export async function getCurrentUser(): Promise<MeResponse> {
  const response = await apiRequest<MeResponse>('/api/mobile/auth/me', {
    method: 'GET',
  });

  return response;
}
