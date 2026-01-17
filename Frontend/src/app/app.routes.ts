import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/signin',
    pathMatch: 'full'
  },
  
  // Auth Routes
  {
    path: 'signup',
    loadComponent: () => import('./auth/signup/signup').then(m => m.Signup)
  },
  {
    path: 'signin',
    loadComponent: () => import('./auth/signin/signin').then(m => m.Signin)
  },
  {
    path: 'verify-email',
    loadComponent: () => import('./auth/verify-email/verify-email').then(m => m.VerifyEmail)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./auth/forgot-password/forgot-password').then(m => m.ForgotPassword)
  },

  // Student Routes
  {
    path: 'student',
    canActivate: [authGuard, roleGuard(['student'])],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./student/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'meals',
        loadComponent: () => import('./student/meals/meals').then(m => m.Meals)
      },
      {
        path: 'reclamations',
        loadComponent: () => import('./student/reclamations/reclamations').then(m => m.Reclamations)
      }
    ]
  },

  // Restaurant Routes
  {
    path: 'restaurant',
    canActivate: [authGuard, roleGuard(['restaurant'])],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./restaurant/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'statistics',
        loadComponent: () => import('./restaurant/statistics/statistics').then(m => m.Statistics)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./restaurant/notifications/notifications').then(m => m.Notifications)
      }
    ]
  },

  // Wildcard
  {
    path: '**',
    redirectTo: '/signin'
  }
];