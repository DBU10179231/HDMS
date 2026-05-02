const mongoose = require('mongoose');

const systemConfigSchema = new mongoose.Schema({
  slaRules: {
    High: { type: Number, default: 2 }, // hours
    Medium: { type: Number, default: 24 },
    Low: { type: Number, default: 72 }
  },
  categories: [{
    name: String,
    description: String
  }],
  notificationSettings: {
    enableEmail: { type: Boolean, default: true },
    enableSMS: { type: Boolean, default: false },
    enableInApp: { type: Boolean, default: true }
  },
  maintenanceMode: {
    active: { type: Boolean, default: false },
    message: String
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SystemConfig', systemConfigSchema);
