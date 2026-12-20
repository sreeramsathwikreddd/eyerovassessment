import type { ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'invalid_json', message: 'Request body must be valid JSON.' } });
    return;
  }
  res.status(500).json({ error: { code: 'internal_error', message: 'The request could not be completed.' } });
};
