export default function checkRole(allowed = []) {
  return (req, res, next) => {
    const role = req.user && req.user.role;
    if (!role) return res.status(403).json({ error: 'Role required' });
    if (!allowed.includes(role)) return res.status(403).json({ error: 'Insufficient role' });
    next();
  };
}
