import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { UserService } from '../services/user.service';
import { map } from 'rxjs';

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return (route, state) => {
    const userService = inject(UserService);
    const router = inject(Router);
    
    const userRole = userService.getUserRole();
    
    if (userRole && allowedRoles.includes(userRole)) {
      return true;
    }
    
    // Redirect based on role
    if (userRole === 'student') {
      router.navigate(['/student/dashboard']);
    } else if (userRole === 'restaurant') {
      router.navigate(['/restaurant/dashboard']);
    } else {
      router.navigate(['/signin']);
    }
    
    return false;
  };
};