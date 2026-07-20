


const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/middleware');
const { createJob, getAllJobs, applyForJob, getJobApplicants, getUserJobs, updateJob, deleteJob } = require('../controllers/job.controller');

router.post('/create', protect, createJob);
router.get('/all', protect, getAllJobs);
router.post('/:jobId/apply', protect, applyForJob);
router.get('/:jobId/applicants', protect, getJobApplicants);
router.get('/user/:userId', protect, getUserJobs);
router.put('/:jobId', protect, updateJob);
router.delete('/:jobId', protect, deleteJob);

module.exports = router;