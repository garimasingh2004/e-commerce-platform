const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role:     { type: String, enum: ['customer', 'admin'], default: 'customer' },
  avatar:   String,
  address: {
    street:  String,
    city:    String,
    state:   String,
    zip:     String,
    country: String,
  },
  refreshToken: String,
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
