export function requireAdmin(req, res, next) {
  if (!req.session || !req.session.admin) {
    return res.status(401).json({ error: 'Authentication required. Please sign in to the admin panel.' });
  }
  return next();
}
