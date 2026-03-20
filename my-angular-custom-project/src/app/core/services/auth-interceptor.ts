// ── AuthInterceptor ───────────────────────────────────────────────────────────
// Demonstrates: HttpInterceptorFn (Angular 17+ functional interceptor),
//               request cloning, error handling, logging

import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs';
import { NotificationService } from './notification.service';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const notificationSvc = inject(NotificationService);

  // Clone the request to add auth header (requests are immutable)
  const authReq = req.clone({
    setHeaders: {
      'X-App-Name':    'OneTrust-Prototype',
      'X-Request-Id':  `req-${Date.now()}`,
      // In production: Authorization: `Bearer ${token}`
    }
  });

  const started = Date.now();
  console.debug(`[Interceptor] ▶ ${authReq.method} ${authReq.url}`);

  return next(authReq).pipe(
    tap(() => {
      const elapsed = Date.now() - started;
      console.debug(`[Interceptor] ✔ ${authReq.method} ${authReq.url} (${elapsed}ms)`);
    }),
    catchError((error: HttpErrorResponse) => {
      console.error(`[Interceptor] ✖ ${authReq.method} ${authReq.url}`, error.status);
      const msg = error.status === 0
        ? 'Network error — check your connection'
        : `Server error ${error.status}: ${error.message}`;
      notificationSvc.error(msg);
      return throwError(() => error);
    })
  );
};
