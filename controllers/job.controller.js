const Job = require('../models/job.model');

// ১. জব ক্রিয়েট করা
exports.createJob = async (req, res) => {
  try {
    const { title, description, image, companyName, salary, category } = req.body;
    const newJob = new Job({
      title,
      description,
      image: image || "",
      companyName: companyName || "Not specified",
      salary: salary || "Negotiable",
      category: category || "General",
      postedBy: req.user.id
    });
    const savedJob = await newJob.save();
    res.status(201).json({ success: true, job: savedJob });
  } catch (error) {
    res.status(500).json({ message: "Error creating job", error: error.message });
  }
};

// ২. সব জব দেখা (Time Filter, Category & Pagination সহ)
exports.getAllJobs = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const lastId = req.query.lastId;
    const timeFilter = req.query.time; // '3days', '1week', '1month'
    const category = req.query.category;

    let query = {};
    
    // পেজিনেশন লজিক
    if (lastId) query._id = { $lt: lastId };
    
    // ক্যাটাগরি ফিল্টার
    if (category && category !== 'All') query.category = category;

    // টাইম ফিল্টার লজিক
    if (timeFilter) {
      const date = new Date();
      if (timeFilter === '3days') date.setDate(date.getDate() - 3);
      else if (timeFilter === '1week') date.setDate(date.getDate() - 7);
      else if (timeFilter === '1month') date.setMonth(date.getMonth() - 1);
      
      query.createdAt = { $gte: date };
    }

    const jobs = await Job.find(query)
      .sort({ _id: -1 })
      .limit(limit)
      .populate('postedBy', 'name profilePicture');

    res.status(200).json({
      jobs,
      lastId: jobs.length > 0 ? jobs[jobs.length - 1]._id : null,
      hasMore: jobs.length === limit
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching jobs" });
  }
};

// ৩. জবে অ্যাপ্লাই করা
exports.applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.applicants.includes(userId)) {
      return res.status(400).json({ message: "Already applied" });
    }

    job.applicants.push(userId);
    await job.save();

    res.status(200).json({ success: true, message: "Applied successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error applying for job" });
  }
};

// ৪. অ্যাপ্লিকেন্ট লিস্ট দেখা (Pagination সহ)
exports.getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;
    const limit = parseInt(req.query.limit) || 10;
    const skip = parseInt(req.query.skip) || 0; // এখানে skip ব্যবহার করা সহজ Array এর জন্য

    const job = await Job.findById(jobId).populate({
      path: 'applicants',
      select: 'name profilePicture',
      options: { limit: limit, skip: skip }
    });

    if (!job) return res.status(404).json({ message: "Job not found" });

    // মোট কতজন অ্যাপ্লাই করেছে
    const totalApplicants = await Job.findById(jobId);

    res.status(200).json({
      applicants: job.applicants,
      hasMore: (skip + limit) < totalApplicants.applicants.length
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching applicants" });
  }
};




// নির্দিষ্ট ইউজারের পোস্ট করা জবগুলো দেখার জন্য
exports.getUserJobs = async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit) || 10;
    const lastId = req.query.lastId;

    let query = { postedBy: userId };
    
    if (lastId) {
      query._id = { $lt: lastId };
    }

    const jobs = await Job.find(query)
      .sort({ _id: -1 })
      .limit(limit)
      .populate('postedBy', 'name profilePicture');

    res.status(200).json({
      jobs,
      lastId: jobs.length > 0 ? jobs[jobs.length - 1]._id : null,
      hasMore: jobs.length === limit
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching user jobs" });
  }
};



// ৫. জব আপডেট করা
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    // সিকিউরিটি চেক: যে পোস্ট করেছে, সে-ই কি রিকোয়েস্ট পাঠাচ্ছে?
    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized action" });
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.jobId, req.body, { new: true });
    res.status(200).json({ success: true, job: updatedJob });
  } catch (error) {
    res.status(500).json({ message: "Error updating job" });
  }
};

// ৬. জব ডিলিট করা
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized action" });
    }

    await Job.findByIdAndDelete(req.params.jobId);
    res.status(200).json({ success: true, message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting job" });
  }
};