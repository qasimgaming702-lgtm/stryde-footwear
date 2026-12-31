import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';
import { isValidEmail } from '../utils/helpers.js';

export function login(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!isValidEmail(email) || !password) {
    return res.status(400).json({ error: 'Please provide a valid email and password.' });
  }

  const admin = db.prepare('SELECT id, name, email, password_hash, role FROM admins WHERE LOWER(email) = ?').get(email);
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  req.session.regenerate((err) => {
    if (err) {
      return res.status(500).json({ error: 'Unable to create session. Please try again.' });
    }
    req.session.admin = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    };
    return res.json({ admin: req.session.admin });
  });
}

export function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Could not log out cleanly.' });
    }
    res.clearCookie('stryde.sid');
    return res.json({ ok: true });
  });
}

export function me(req, res) {
  if (!req.session?.admin) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  return res.json({ admin: req.session.admin });
}

export function changePassword(req, res) {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
  }

  const admin = db.prepare('SELECT id, password_hash FROM admins WHERE id = ?').get(req.session.admin.id);
  if (!admin || !bcrypt.compareSync(currentPassword, admin.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(hash, admin.id);
  return res.json({ ok: true, message: 'Password updated successfully.' });
}
