import passport from 'passport';
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate('jwt', { session: false }, (err: any, user: any) => {
    if (err) {
      return next(new AppError('Authentication failed', 401));
    }
    if (!user) {
      return next(new AppError('Not authorized, token failed or missing', 401));
    }
    req.user = user;
    next();
  })(req, res, next);
};
