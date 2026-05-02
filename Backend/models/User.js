const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name']
  },
  username: {
    type: String,
    required: [true, 'Please add a username'],
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['User', 'Admin', 'SubAdmin', 'Resolver'],
    default: 'User'
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Suspended'],
    default: 'Active'
  },
  branch: {
    type: String,
    default: 'Main'
  },
  directorate: {
    type: String,
    default: 'General'
  },
  lastLogin: {
    type: Date
  },
  loginHistory: [{
    ip: String,
    device: String,
    timestamp: { type: Date, default: Date.now }
  }],
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  resetPasswordToken: {
    type: String,
    select: false
  },
  resetPasswordExpire: {
    type: Date,
    select: false
  },
  otp: {
    type: String,
    select: false
  },
  otpExpire: {
    type: Date,
    select: false
  },
  avatar: {
    type: String,
    default: ''
  },
  uiSettings: {
    themeMode: { type: String, enum: ['Light', 'Dark', 'Auto'], default: 'Light' },
    brightness: { type: Number, default: 100 },
    primaryColor: { type: String, default: '#6366f1' },
    fontSize: { type: String, enum: ['Small', 'Medium', 'Large'], default: 'Medium' },
    density: { type: String, enum: ['Compact', 'Comfortable', 'Spacious'], default: 'Comfortable' },
    headerConfig: {
      logoPosition: { type: String, default: 'Left' },
      showNotifications: { type: Boolean, default: true },
      showProfile: { type: Boolean, default: true },
      showSearch: { type: Boolean, default: true },
      showStatus: { type: Boolean, default: true }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Encrypt password using bcrypt
userSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
