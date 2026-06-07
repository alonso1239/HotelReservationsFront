import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EMPTY, catchError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const message = err.error?.error ?? statusMessage(err.status);
      snackBar.open(message, 'Cerrar', { duration: 4000 });
      return EMPTY;
    })
  );
};
//  todo: mejorar mensajes de error, quizás con un mapa de status a mensaje, o incluso con mensajes específicos para cada endpoint
function statusMessage(status: number): string {
  if (status === 0)   return 'No se pudo conectar con el servidor';
  if (status === 400) return 'Solicitud inválida';
  if (status === 404) return 'Recurso no encontrado';
  if (status === 409) return 'El recurso ya existe';
  if (status >= 500)  return 'Error interno del servidor';
  return 'Ocurrió un error inesperado';
}
