import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // In a real app: log to a monitoring service, show a toast, etc.
      console.error(`Request to ${req.url} failed with status ${error.status}`);
      return throwError(() => error);
    })
  );
};
