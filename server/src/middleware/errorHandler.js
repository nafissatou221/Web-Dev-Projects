import { ValidationError, UniqueConstraintError } from 'sequelize';

export default function errorHandler(error, _req, res, _next) {
  console.error('[API error]', error.message);

  if (error instanceof UniqueConstraintError) {
    return res.status(409).json({ message: 'This email is already registered.' });
  }

  if (error instanceof ValidationError) {
    return res.status(400).json({ message: error.errors[0]?.message || 'Invalid data.' });
  }

  if (error.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ message: error.message });
  }

  return res.status(500).json({ message: 'Something went wrong on the server.' });
}
