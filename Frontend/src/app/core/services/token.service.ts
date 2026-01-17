import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface DecodedToken {
  userId: string;
  email: string;
  verified: boolean;
  exp: number;
}

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private readonly TOKEN_KEY = 'authToken';
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  setToken(token: string): void {
    if (this.isBrowser) {
      localStorage.setItem(this.TOKEN_KEY, token);
    }
  }

  getToken(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

  removeToken(): void {
    if (this.isBrowser) {
      localStorage.removeItem(this.TOKEN_KEY);
    }
  }

  hasToken(): boolean {
    if (!this.isBrowser) return false;
    
    const token = this.getToken();
    if (!token) return false;
    return !this.isTokenExpired(token);
  }

  decodeToken(): DecodedToken | null {
    if (!this.isBrowser) return null;
    
    const token = this.getToken();
    if (!token) return null;
    
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid token format');
      }

      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      
      return JSON.parse(jsonPayload) as DecodedToken;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  isTokenExpired(token?: string): boolean {
    if (!this.isBrowser) return true;
    
    const tokenToCheck = token || this.getToken();
    if (!tokenToCheck) return true;

    try {
      const currentToken = this.getToken();
      if (token && token !== currentToken && this.isBrowser) {
        localStorage.setItem('temp_token', currentToken || '');
        localStorage.setItem(this.TOKEN_KEY, token);
      }

      const decoded = this.decodeToken();
      
      if (token && token !== currentToken && this.isBrowser) {
        const temp = localStorage.getItem('temp_token');
        if (temp) {
          localStorage.setItem(this.TOKEN_KEY, temp);
          localStorage.removeItem('temp_token');
        }
      }

      if (!decoded || !decoded.exp) return true;
      
      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp < currentTime;
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true;
    }
  }

  getUserId(): string | null {
    const decoded = this.decodeToken();
    return decoded?.userId || null;
  }

  getUserEmail(): string | null {
    const decoded = this.decodeToken();
    return decoded?.email || null;
  }

  isVerified(): boolean {
    const decoded = this.decodeToken();
    return decoded?.verified || false;
  }

  getTokenExpirationDate(): Date | null {
    const decoded = this.decodeToken();
    if (!decoded || !decoded.exp) return null;
    
    return new Date(decoded.exp * 1000);
  }

  getTokenRemainingTime(): number {
    const decoded = this.decodeToken();
    if (!decoded || !decoded.exp) return 0;
    
    const currentTime = Math.floor(Date.now() / 1000);
    return Math.max(0, decoded.exp - currentTime);
  }
}