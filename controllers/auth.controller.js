


const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
require('dotenv').config();



// Generate JWT Token
const generateToken = (id)=> {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });
};



// ================= REGISTER =================
exports.registerUser = async (req, res) => {
  try {
    const {
      name,
      varsityId,
      profilePicture,
      department,
      designation,
      bio,
      email,
      password,
      dateOfBirth,
      gender,
      phoneNumber
    } = req.body;

    const userExist = await User.findOne({ $or: [{ email }, { phoneNumber }, { varsityId }] });

    if (userExist) {
      return res.status(400).json({ message: "User with this email, phone or ID already exists" });
    }

    const user = await User.create({
      name,
      varsityId,
      profilePicture,
      department,
      designation,
      bio,
      email,
      password,
      dateOfBirth,
      gender,
      phoneNumber
    });

    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id)
    });

  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal server error" });
  }
};






// ================= LOGIN =================

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      return res.status(200).json({
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        designation: user.designation,
        token: generateToken(user._id)
      });

    } else {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};





// ================= GET CURRENT USER =================
exports.getMe = async (req, res) => {

  try {
    // req.user protect middleware theke asbe
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);

  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
  
};