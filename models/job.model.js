const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: "" }, // ছবির জন্য
  companyName: { type: String, default: "Not specified" }, // অপশনাল
  salary: { type: String, default: "Negotiable" }, // অপশনাল
  category: { type: String, default: "General" }, // ক্যাটাগরি
  postedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  applicants: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }] // যারা অ্যাপ্লাই করবে তাদের আইডি
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);