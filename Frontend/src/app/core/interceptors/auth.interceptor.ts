import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TokenService } from '../services/token.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const token = tokenService.getToken();
  
  let clonedRequest = req;
  
  if (token && !tokenService.isTokenExpired(token)) {
    clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  
  return next(clonedRequest).pipe(
    catchError(error => {
      if (error.status === 401) {
        tokenService.removeToken();
        router.navigate(['/signin']);
      }
      return throwError(() => error);
    })
  );
};