const mongoose = require("mongoose");

const ProjectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    dueDate: {
      type: Date // proper date storage
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
    progress: {
      type: String,
      enum: ["No Progress", "In Progress", "Completed"],
      default: "No Progress"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", ProjectSchema);
