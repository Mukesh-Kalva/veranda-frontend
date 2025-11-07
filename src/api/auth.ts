import apiClient, { ApiResponse, storeUser, clearAuthData } from './client';

/**
 * User Interface
 */
export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Authentication Credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ChangePasswordCredentials {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

/**
 * Authentication Response
 */
export interface AuthResponse {
  user: User;
  token: string;
}

/**
 * Authentication API Service
 */
class AuthService {
  /**
   * Register a new user
   */
  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/auth/register',
      credentials
    );
    
    const { user, token } = response.data.data!;
    
    // Store token and user
    localStorage.setItem('auth_token', token);
    storeUser(user);
    
    return { user, token };
  }

  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      credentials
    );
    
    const { user, token } = response.data.data!;
    
    // Store token and user
    localStorage.setItem('auth_token', token);
    storeUser(user);
    
    return { user, token };
  }

  /**
   * Logout user (revoke current token)
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      // Always clear local auth data
      clearAuthData();
    }
  }

  /**
   * Logout from all devices (revoke all tokens)
   */
  async logoutAll(): Promise<void> {
    try {
      await apiClient.post('/auth/logout-all');
    } finally {
      // Always clear local auth data
      clearAuthData();
    }
  }

  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<ApiResponse<{ user: User }>>(
      '/auth/user'
    );
    
    const user = response.data.data!.user;
    
    // Update stored user
    storeUser(user);
    
    return user;
  }

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<string> {
    const response = await apiClient.post<ApiResponse<{ token: string; user: User }>>(
      '/auth/refresh'
    );
    
    const { token, user } = response.data.data!;
    
    // Update token and user
    localStorage.setItem('auth_token', token);
    storeUser(user);
    
    return token;
  }

  /**
   * Verify token validity
   */
  async verifyToken(): Promise<boolean> {
    try {
      const response = await apiClient.get<ApiResponse<{ valid: boolean }>>(
        '/auth/verify'
      );
      return response.data.data!.valid;
    } catch (error) {
      return false;
    }
  }

  /**
   * Change password
   */
  async changePassword(credentials: ChangePasswordCredentials): Promise<string> {
    const response = await apiClient.post<ApiResponse<{ token: string }>>(
      '/auth/change-password',
      credentials
    );
    
    const { token } = response.data.data!;
    
    // Update token
    localStorage.setItem('auth_token', token);
    
    return token;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem('auth_token');
    return !!token;
  }

  /**
   * Get stored token
   */
  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  /**
   * Get stored user
   */
  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        return null;
      }
    }
    return null;
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
