/**
 * Administrator Authorization Middleware
 * Verifies that the request originates from the verified Data Administrator
 */

function requireAdminAuth(req, res, next) {
  const adminKey = req.headers['x-admin-key'] || req.query.adminKey;
  const expectedKey = process.env.ADMIN_KEY || 'admin123';

  if (!adminKey || adminKey !== expectedKey) {
    return res.status(401).json({
      error: 'Unauthorized: Invalid or missing administrator passkey.',
      code: 'ADMIN_UNAUTHORIZED'
    });
  }

  next();
}

module.exports = { requireAdminAuth };
