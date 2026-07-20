const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = mongoose.Schema({


  name: {
    type: String,
    required: true,
    trim: true
  },

  varsityId: {
    type: String,
    required: true,
    unique: true // optional (recommended)
  },

  dateOfBirth: { 
    type: Date, 
    required: [true, "Date of birth is required"] 
  },

  gender: { 
    type: String, 
    enum: ["male", "female", "other"], 
    required: true 
  },

  phoneNumber: { 
    type: String, 
    required: true,
    unique: true
  },

  profilePicture: {
    type: String,
    default: ""
  },

  department: {
    type: String,
    enum: ["CSE", "ICT", "EEE", "ME", "IPE", "BBA", "ENG", "CE"],
    required: true
  },

  designation: {
    type: String,
    enum: ["teacher", "student"],
    required: true
  },

  bio: {
    type: String,
    default: ""
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },

  password:{
    type: String,
    required: true,
    minlength: 6
  }

}, { timestamps: true });





// Hash password
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const hashedPassword = await bcrypt.hash(this.password, 10);
  this.password = hashedPassword;
});




// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);