const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const supabase = require('../config/supabase');

// Validation schemas
const registerSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters long' }),
});

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

/**
 * Register a new user
 */
const register = async (req, res) => {
  try {
    // 1. Validate request body
    const validationResult = registerSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        errors: validationResult.error.errors.map(err => err.message),
      });
    }

    const { email, password } = validationResult.data;

    // 2. Check if user already exists
    const { data: existingUsers, error: fetchError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase().trim());

    if (fetchError) {
      console.error('Error fetching user:', fetchError);
      return res.status(500).json({ success: false, message: 'Database query error' });
    }

    if (existingUsers && existingUsers.length > 0) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    // 3. Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 4. Insert user into database
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([
        {
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role: 'user',
        },
      ])
      .select('id, email, role, created_at')
      .single();

    if (insertError) {
      console.error('Error inserting user:', insertError);
      return res.status(500).json({ success: false, message: 'Failed to create user' });
    }

    // 5. Generate JWT token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET || 'jwt_secret_fallback',
      { expiresIn: '24h' }
    );

    // 6. Return response
    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        created_at: newUser.created_at,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Login user
 */
const login = async (req, res) => {
  try {
    // 1. Validate request body
    const validationResult = loginSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        errors: validationResult.error.errors.map(err => err.message),
      });
    }

    const { email, password } = validationResult.data;

    // 2. Fetch user from database
    const { data: users, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase().trim());

    if (fetchError) {
      console.error('Error fetching user for login:', fetchError);
      return res.status(500).json({ success: false, message: 'Database query error' });
    }

    const user = users && users[0];
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // 3. Verify password
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // 4. Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'jwt_secret_fallback',
      { expiresIn: '24h' }
    );

    // 5. Return response
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Get all users (Admin only)
 */
const getAllUsers = async (req, res) => {
  try {
    // Check if user role is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.',
      });
    }

    const { data: users, error } = await supabase
      .from('users')
      .select('id, email, role, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching users:', error);
      return res.status(500).json({ success: false, message: 'Failed to retrieve users.' });
    }

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error('Get all users error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * Login with Google ID Token
 */
const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Google ID token is required' });
    }

    // 1. Verify token with Google's tokeninfo API
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`);
    if (!response.ok) {
      return res.status(400).json({ success: false, message: 'Invalid Google ID token' });
    }

    const payload = await response.json();
    const email = payload.email;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Could not retrieve email from Google token' });
    }

    // 2. Check if user already exists
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase().trim())
      .maybeSingle();

    if (fetchError) {
      console.error('Error fetching Google user:', fetchError);
      return res.status(500).json({ success: false, message: 'Database query error' });
    }

    let userRecord = existingUser;

    // 3. If user doesn't exist, register them
    if (!userRecord) {
      const dummyPassword = Math.random().toString(36).substring(2, 15);
      const hashedPassword = await bcrypt.hash(dummyPassword, 10);

      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert([
          {
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: 'user',
          },
        ])
        .select()
        .single();

      if (insertError) {
        console.error('Error registering new Google user:', insertError);
        return res.status(500).json({ success: false, message: 'Failed to register Google user' });
      }

      userRecord = newUser;
    }

    // 4. Generate JWT token
    const jwtToken = jwt.sign(
      { id: userRecord.id, email: userRecord.email, role: userRecord.role },
      process.env.JWT_SECRET || 'jwt_secret_fallback',
      { expiresIn: '24h' }
    );

    // 5. Return response
    return res.status(200).json({
      success: true,
      message: 'Google login successful',
      token: jwtToken,
      user: {
        id: userRecord.id,
        email: userRecord.email,
        role: userRecord.role,
        created_at: userRecord.created_at,
      },
    });
  } catch (error) {
    console.error('Google login controller error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = {
  register,
  login,
  getAllUsers,
  googleLogin,
};
