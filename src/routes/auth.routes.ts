import { Express } from 'express';
import { loginHandler } from '../web/auth.controller.js';

export function registerAuthRoutes(app: Express) {
  app.post('/mdip/my/auth/v1/user/login', loginHandler);
}

