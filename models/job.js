const mongoose = require("mongoose");
const JobSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Please provide company name"],
      maxlength: [50, "Company name must be at most 50 characters"],
      trim: true,
    },
    position: {
      type: String,
      required: [true, " Please provide position "],
      maxlength: [100, "Position must be at most 100 characters"],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ["interview", "declined", "hired", "pending"],
        message:
          "Status '{VALUE}' is not valid. Allowed values: interview, declined, hired, pending",
      },
      default: "pending",
    },
    createdBy: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: [true, " Please prvoide user"],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Job", JobSchema);
