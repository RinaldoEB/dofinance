import { jwtVerify } from 'jose';

/**
 * JWT authentication middleware for Hono.
 * Verifies the Bearer token and sets c.set('user', { id, email, name }).
 * Returns 401 if no token or invalid token.
 */
export const authMiddleware = async (c, next) => {
  const authHeader = c.req.header('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ success: false, message: 'Access denied. No token provided.' }, 401);
  }

  const token = authHeader.split(' ')[1];
  const secret = c.env.JWT_SECRET;

  if (!secret) {
    console.error('JWT_SECRET is not configured');
    return c.json({ success: false, message: 'Server configuration error.' }, 500);
  }

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    c.set('user', {
      id: payload.userId || payload.id,
      email: payload.email,
      name: payload.name,
    });
    await next();
  } catch (err) {
    return c.json({ success: false, message: 'Invalid or expired token.' }, 401);
  }
};
