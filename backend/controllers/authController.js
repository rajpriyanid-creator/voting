const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { findVoterById } = require('../utils/xmlParser');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// POST /api/auth/verify-voter
const verifyVoter = async (req, res) => {
  try {
    const { voterId } = req.body;
    if (!voterId || !String(voterId).trim()) {
      return res.status(400).json({ success: false, message: 'Voter ID is required.' });
    }

    const voterRecord = findVoterById(String(voterId).trim());
    if (!voterRecord) {
      return res.status(404).json({
        success: false,
        message: 'Voter ID not found in the electoral roll. Please check your ID and try again.',
      });
    }

    // Check if already registered
    const existing = await User.findOne({ voterId: voterRecord.voterId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This Voter ID is already registered. Please sign in.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Voter record found.',
      data: voterRecord,
    });
  } catch (error) {
    console.error('verifyVoter error:', error);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { voterId, password } = req.body;

    // Re-verify from XML (don't trust client-sent data for voter info)
    const voterRecord = findVoterById(String(voterId).trim());
    if (!voterRecord) {
      return res.status(404).json({ success: false, message: 'Voter ID not found.' });
    }

    const existing = await User.findOne({ voterId: voterRecord.voterId });
    if (existing) {
      return res.status(409).json({ success: false, message: 'This Voter ID is already registered.' });
    }

    const emailExists = await User.findOne({ email: voterRecord.email });
    if (emailExists) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const user = new User({
      voterId: voterRecord.voterId,
      email: voterRecord.email,
      password,
      firstName: voterRecord.firstName || '',
      lastName: voterRecord.lastName || '',
      dob: voterRecord.dob || '',
      gender: voterRecord.gender || '',
      constituency: voterRecord.constituency || '',
      address: voterRecord.address || '',
      phone: voterRecord.phone || '',
      role: 'voter',
    });

    await user.save();

    await AuditLog.create({
      actor: user._id,
      actorRole: 'voter',
      action: 'USER_REGISTERED',
      resource: 'User',
      resourceId: user._id,
      status: 'success',
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Registration successful!',
      data: { user, token },
    });
  } catch (error) {
    console.error('register error:', error);
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'This Voter ID or email is already registered.' });
    }
    return res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { voterId, password } = req.body;

    const user = await User.findOne({ voterId: String(voterId).trim().toUpperCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid Voter ID or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account deactivated. Contact admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await AuditLog.create({
        actor: user._id,
        actorRole: user.role,
        action: 'LOGIN_FAILED',
        resource: 'User',
        resourceId: user._id,
        status: 'failure',
      });
      return res.status(401).json({ success: false, message: 'Invalid Voter ID or password.' });
    }

    user.lastLogin = new Date();
    await user.save();

    await AuditLog.create({
      actor: user._id,
      actorRole: user.role,
      action: 'USER_LOGIN',
      resource: 'User',
      resourceId: user._id,
      status: 'success',
    });

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      data: { user, token },
    });
  } catch (error) {
    console.error('login error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { verifyVoter, register, login, getMe };
