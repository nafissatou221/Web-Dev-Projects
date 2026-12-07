const jwt = require('jsonwebtoken');
const { User } = require('../models');

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || 'dev-only-secret-change-me',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// AUTHENTICATION: who are you?
async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-only-secret-change-me');
    const user = await User.findByPk(payload.id);
    if (!user) {
      return res.status(401).json({ message: 'This account no longer exists.' });
    }
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired session.' });
  }
}

// AUTHORIZATION: are you allowed to do this? (roles are stored on the user)
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.length || allowedRoles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json({ message: 'You do not have permission to do that.' });
  };
}

module.exports = { authenticate, authorize, signToken };
