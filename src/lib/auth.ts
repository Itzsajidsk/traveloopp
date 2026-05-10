import { ApiResponse, LoginRequest, CreateUserRequest, apiRequest } from './api';

// Authentication utilities
export class Auth {
  private static token: string | null = null;
  private static user: any = null;

  // Store authentication data
  static setAuth(token: string, user: any) {
    this.token = token;
    this.user = user;
    
    // Store in localStorage for persistence
    if (typeof window !== 'undefined') {
      localStorage.setItem('traveloop_token', token);
      localStorage.setItem('traveloop_user', JSON.stringify(user));
    }
  }

  // Get stored token
  static getToken(): string | null {
    if (this.token) return this.token;
    
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('traveloop_token');
    }
    return this.token;
  }

  // Get stored user
  static getUser(): any {
    if (this.user) return this.user;
    
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('traveloop_user');
      if (userStr) {
        this.user = JSON.parse(userStr);
      }
    }
    return this.user;
  }

  // Clear authentication data
  static clearAuth() {
    this.token = null;
    this.user = null;
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('traveloop_token');
      localStorage.removeItem('traveloop_user');
    }
  }

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Get authorization header
  static getAuthHeader(): Record<string, string> {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}

// Authentication API functions
export const authApi = {
  // Login user
  async login(credentials: LoginRequest): Promise<ApiResponse> {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (response.success && response.data && typeof response.data === 'object' && 'token' in response.data && 'user' in response.data) {
      Auth.setAuth(response.data.token as string, response.data.user);
    }

    return response;
  },

  // Signup user
  async signup(userData: CreateUserRequest): Promise<ApiResponse> {
    const response = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.success && response.data) {
      // Auto-login after signup
      const loginResponse = await authApi.login({
        email: userData.email,
        password: userData.password,
      });
      return loginResponse;
    }

    return response;
  },

  // Logout user
  logout(): void {
    Auth.clearAuth();
  },

  // Get current user
  getCurrentUser(): any {
    return Auth.getUser();
  },

  // Check authentication status
  isAuthenticated(): boolean {
    return Auth.isAuthenticated();
  },
};

// React hook for authentication
export function useAuth() {
  return {
    user: authApi.getCurrentUser(),
    isAuthenticated: authApi.isAuthenticated(),
    login: authApi.login,
    signup: authApi.signup,
    logout: authApi.logout,
  };
}
