const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const createAccessToken = (user) =>
  jwt.sign({ userId: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

const isAdminEmail = (email) => (process.env.ADMIN_EMAILS || '')
  .split(',').map((value) => value.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());

const register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: isAdminEmail(email) ? 'admin' : 'customer'
    });

    const accessToken = createAccessToken(user);

    return res.status(201).json({
      message: 'User registered successfully',
      accessToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = user.password && await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const accessToken = createAccessToken(user);

    return res.status(200).json({
      message: 'Login successful',
      accessToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DEMO ONLY: phone-number-only sign-in does not verify ownership and is NOT production safe.
const mobileLogin = async (req, res) => {
  try {
    const { phone, fullName, email } = req.body;
    if (typeof phone !== 'string' || !/^(?:\+91|91|0)?[6-9]\d{9}$/.test(phone.trim())) {
      return res.status(400).json({ message: 'Enter a valid Indian mobile number.' });
    }
    const nationalNumber = phone.trim().slice(-10);
    const normalizedPhone = `+91${nationalNumber}`;
    const matches = await User.find({ phone: { $in: [normalizedPhone, nationalNumber, `91${nationalNumber}`, `0${nationalNumber}`] } }).limit(2);
    if (matches.length > 1) return res.status(409).json({ message: 'Multiple accounts use this number. Please contact support.' });
    let user = matches[0];
    if (user && user.role !== 'customer') return res.status(403).json({ message: 'Please use your existing sign-in method for this account.' });

    if (!user) {
      if (fullName === undefined) return res.status(200).json({ requiresRegistration: true });
      if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 100 ||
          (email !== undefined && (typeof email !== 'string' || (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))))) {
        return res.status(400).json({ message: 'Enter a valid name and email address.' });
      }
      user = await User.create({
        fullName: fullName.trim(),
        ...(email?.trim() ? { email: email.trim().toLowerCase() } : {}),
        phone: normalizedPhone,
        role: 'customer'
      });
    }

    return res.status(200).json({
      message: 'Login successful',
      accessToken: createAccessToken(user),
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email || '',
        role: user.role
      }
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This email or account is already in use.' });
    return res.status(500).json({ message: 'Unable to complete mobile sign-in' });
  }
};

module.exports = {
  register,
  login,
  mobileLogin
};
