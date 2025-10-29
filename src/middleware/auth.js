import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export const verifyAccessToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });
  try {
    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || process.env.JWT_SECRET || 'secret');
    // attach user minimal info
    req.user = { id: payload.id, email: payload.email, role: payload.role };
    return next();
  } catch (err) {
    console.error('Access token verify error', err);
    return res.status(401).json({ error: 'Invalid access token' });
  }
};

export default verifyAccessToken;
