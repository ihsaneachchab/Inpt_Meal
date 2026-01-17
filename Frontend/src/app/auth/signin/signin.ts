import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule, RouterModule],
  templateUrl: './signin.html',
  styleUrl: './signin.scss',
})
export class Signin {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoading = false;
  errorMessage = '';
  showPassword = false;

  signinForm = this.fb.group({
    matricule: ['', Validators.required],
    password: ['', Validators.required]
  });

  submit() {
    if (this.signinForm.invalid) {
      this.signinForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.signin(this.signinForm.value).subscribe({
      next: (response: any) => {
        // Store the token in localStorage
        if (response.token) {
          localStorage.setItem('authToken', response.token);
        }
        
        // Navigate to dashboard or home
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        this.errorMessage = err.error?.error || err.error?.message || 'Erreur de connexion';
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  // Getter methods for template
  get matricule() { return this.signinForm.get('matricule'); }
  get password() { return this.signinForm.get('password'); }
}