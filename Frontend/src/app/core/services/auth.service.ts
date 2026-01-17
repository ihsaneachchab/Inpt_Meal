import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';
import { TokenService } from './token.service';
import { UserService } from './user.service';

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  result?: any;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private tokenService = inject(TokenService);
  private userService = inject(UserService);

  private apiUrl = 'http://localhost:8000/api/auth';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.tokenService.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  signup(userData: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/signup`, userData);
  }

  signin(credentials: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/signin`, credentials, { 
      withCredentials: true 
    }).pipe(
      tap(response => {
        if (response.success && response.token) {
          this.tokenService.setToken(response.token);
          this.isAuthenticatedSubject.next(true);
        }
      })
    );
  }

  signout(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/signout`, {}, { 
      withCredentials: true 
    }).pipe(
      tap(() => {
        this.tokenService.removeToken();
        this.userService.clearUser();
        this.isAuthenticatedSubject.next(false);
      })
    );
  }

  sendVerificationCode(email: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/send-verification-code`, { email });
  }

  verifyCode(email: string, providedCode: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/verify-code`, { 
      email, 
      providedCode 
    });
  }

  changePassword(oldPassword: string, newPassword: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/change-password`, { 
      oldPassword, 
      newPassword 
    });
  }

  sendForgotPasswordCode(email: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/send-forgot-password-code`, { email });
  }

  verifyForgotPasswordCode(email: string, providedCode: string, newPassword: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/verify-forgot-password-code`, { 
      email, 
      providedCode, 
      newPassword 
    });
  }

  isAuthenticated(): boolean {
    return this.tokenService.hasToken();
  }

  logout(): void {
    this.signout().subscribe({
      next: () => this.router.navigate(['/signin']),
      error: () => {
        this.tokenService.removeToken();
        this.userService.clearUser();
        this.isAuthenticatedSubject.next(false);
        this.router.navigate(['/signin']);
      }
    });
  }
}