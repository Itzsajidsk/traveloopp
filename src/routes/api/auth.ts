import { ApiResponse, LoginRequest, User, queryOne } from '@/lib/api';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST_LOGIN(request: Request): Promise<Response> {
  try {
    const body: LoginRequest = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return Response.json({
        success: false,
        error: 'Missing required fields: email, password',
      } as ApiResponse, { status: 400 });
    }

    // Find user
    const user = await queryOne<User>('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return Response.json({
        success: false,
        error: 'Invalid credentials',
      } as ApiResponse, { status: 401 });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return Response.json({
        success: false,
        error: 'Invalid credentials',
      } as ApiResponse, { status: 401 });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'fallback-secret-key',
      { expiresIn: '7d' }
    );

    // Return user without password hash
    const { password_hash, ...userWithoutPassword } = user;

    return Response.json({
      success: true,
      data: {
        user: userWithoutPassword,
        token,
      },
      message: 'Login successful',
    } as ApiResponse);

  } catch (error) {
    console.error('Login error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

export async function POST_SIGNUP(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return Response.json({
        success: false,
        error: 'Missing required fields: name, email, password',
      } as ApiResponse, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await queryOne<User>('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return Response.json({
        success: false,
        error: 'User with this email already exists',
      } as ApiResponse, { status: 409 });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create user
    const userId = crypto.randomUUID();
    await queryOne(
      'INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?)',
      [userId, name, email, password_hash]
    );

    return Response.json({
      success: true,
      data: {
        user: { id: userId, name, email },
      },
      message: 'Account created successfully',
    } as ApiResponse);

  } catch (error) {
    console.error('Signup error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}
