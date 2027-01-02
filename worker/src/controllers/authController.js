import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';
import User from '../models/User.js';
import Category from '../models/Category.js';

/**
 * Auth controllers — Hono versions of the original Express controllers.
 * Preserves registration, login, and me endpoints with identical behavior.
 */
const register = async (c) => {
  const db = c.get('db');
  const { name, email, password } = await c.req.json();

  // Validation (matches express-validator rules in authRoutes)
  if (!name || !name.trim()) {
    return c.json({ success: false, message: 'Name is required.' }, 400);
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return c.json({ success: false, message: 'Valid email is required.' }, 400);
  }
  if (!password || password.length < 6) {
    return c.json({ success: false, message: 'Password must be at least 6 characters.' }, 400);
  }

  try {
    const existing = await User.findByEmail(db, email);
    if (existing) {
      return c.json({ success: false, message: 'Email already registered.' }, 409);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create(db, { name, email, hashedPassword });

    // Default categories are system-wide (user_id = NULL), seeded via migration.
    // No per-user seeding needed at registration time.

    const secret = new TextEncoder().encode(c.env.JWT_SECRET);
    const token = await new SignJWT({
      userId: user.id,
      email: user.email,
      name: user.name,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime(c.env.JWT_EXPIRES_IN || '7d')
      .sign(secret);

    return c.json({
      success: true,
      message: 'Registration successful.',
      token,
      user: { id: user.id, name: user.name, email: user.email },
    }, 201);
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Server error during registration.' }, 500);
  }
};

const login = async (c) => {
  const db = c.get('db');
  const { email, password } = await c.req.json();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return c.json({ success: false, message: 'Valid email is required.' }, 400);
  }
  if (!password) {
    return c.json({ success: false, message: 'Password is required.' }, 400);
  }

  try {
    const user = await User.findByEmail(db, email);
    if (!user) {
      return c.json({ success: false, message: 'Invalid email or password.' }, 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return c.json({ success: false, message: 'Invalid email or password.' }, 401);
    }

    const secret = new TextEncoder().encode(c.env.JWT_SECRET);
    const token = await new SignJWT({
      userId: user.id,
      email: user.email,
      name: user.name,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime(c.env.JWT_EXPIRES_IN || '7d')
      .sign(secret);

    return c.json({
      success: true,
      message: 'Login successful.',
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Server error during login.' }, 500);
  }
};

const me = async (c) => {
  const db = c.get('db');
  try {
    const user = await User.findById(db, c.get('user').id);
    if (!user) {
      return c.json({ success: false, message: 'User not found.' }, 404);
    }
    return c.json({ success: true, user });
  } catch (err) {
    console.error(err);
    return c.json({ success: false, message: 'Server error.' }, 500);
  }
};

export { register, login, me };
