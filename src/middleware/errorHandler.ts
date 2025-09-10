import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  // Per constraints, do not add response codes not present in OpenAPI for the operation.
  // For generic errors, respond with minimal body (422-like) but keep 200 for operations that only define 200.
  // Here we detect if route set a preferredStatus; otherwise default to 200 with error envelope.
  const preferredStatus = (err && err.preferredStatus) || 200;
  const message = typeof err?.message === 'string' ? err.message : 'Unexpected error';
  if (!res.headersSent) {
    res.status(preferredStatus).json({ error: message });
  }
}

