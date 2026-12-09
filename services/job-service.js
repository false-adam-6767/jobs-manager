const JobModel = require("../models/job.js");
const {
  NotFoundError,
  BadRequestError,
} = require("../errors/custom-api-errors.js");

const getAllJobs = async (userId) => {
  return await JobModel.find({ createdBy: userId }).sort("createdAt");
};

const getJobById = async ({ userId, jobId }) => {
  const job = await JobModel.findOne({ _id: jobId, createdBy: userId });
  if (!job) {
    throw new NotFoundError(`No job with id ${jobId}`, "JOB_NOT_FOUND");
  }
  return job;
};

const createJob = async ({ userId, company, position, status } = {}) => {
  return await JobModel.create({
    company,
    position,
    status,
    createdBy: userId,
  });
};

const updateJob = async ({ userId, jobId, company, position, status } = {}) => {
  const updates = {};
  if (company !== undefined) updates.company = company;
  if (position !== undefined) updates.position = position;
  if (status !== undefined) updates.status = status;

  if (Object.keys(updates).length === 0) {
    throw new BadRequestError(
      "Please provide at least one valid field to update",
      "EMPTY_UPDATE_PAYLOAD",
    );
  }

  const job = await JobModel.findOneAndUpdate(
    { _id: jobId, createdBy: userId },
    updates,
    { returnDocument: "after", runValidators: true },
  );

  if (!job) {
    throw new NotFoundError(`No job with id ${jobId}`, "JOB_NOT_FOUND");
  }

  return job;
};

const deleteJob = async ({ userId, jobId }) => {
  const job = await JobModel.findOneAndDelete({
    _id: jobId,
    createdBy: userId,
  });

  if (!job) {
    throw new NotFoundError(`No job with id ${jobId}`, "JOB_NOT_FOUND");
  }
};

module.exports = {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
};
