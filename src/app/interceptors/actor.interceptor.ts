import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CurrentUserService } from '../services/current-user.service';

export const actorInterceptor: HttpInterceptorFn = (req, next) => {
  const actorId = inject(CurrentUserService).actorUserId;
  if (actorId == null) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        'X-Actor-User-Id': String(actorId)
      }
    })
  );
};
