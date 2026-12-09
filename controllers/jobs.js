const { StatusCodes } = require("http-status-codes");
const jobService = require("../services/job-service.js");

const getAllJobs = async (req, res) => {
  const jobs = await jobService.getAllJobs(req.user.userId);
  res.status(StatusCodes.OK).json({ jobs, count: jobs.length });
};

const getJob = async (req, res) => {
  const job = await jobService.getJobById({
    userId: req.user.userId,
    jobId: req.params.id,
  });
  res.status(StatusCodes.OK).json({ job });
};

const createJob = async (req, res) => {
  const { company, position, status } = req.body || {};
  const job = await jobService.createJob({
    userId: req.user.userId,
    company,
    position,
    status,
  });
  res.status(StatusCodes.CREATED).json({ job });
};

const updateJob = async (req, res) => {
  const { company, position, status } = req.body || {};
  const job = await jobService.updateJob({
    userId: req.user.userId,
    jobId: req.params.id,
    company,
    position,
    status,
  });
  res.status(StatusCodes.OK).json({ job });
};

const deleteJob = async (req, res) => {
  await jobService.deleteJob({
    userId: req.user.userId,
    jobId: req.params.id,
  });
  res.status(StatusCodes.OK).json({ msg: "Job deleted successfully" });
};

module.exports = {
  getAllJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
};
