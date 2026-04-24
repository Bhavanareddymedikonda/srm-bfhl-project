/**
 * Mongoose schema for storing API response data
 * Stores processed hierarchies, validation results, and summary metrics
 */

const mongoose = require("mongoose");

// Define hierarchy object schema
const hierarchySchema = new mongoose.Schema(
  {
    root: {
      type: String,
      required: true,
    },
    tree: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    depth: {
      type: Number,
      default: null,
    },
    has_cycle: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

// Define summary schema
const summarySchema = new mongoose.Schema(
  {
    total_trees: {
      type: Number,
      required: true,
    },
    total_cycles: {
      type: Number,
      required: true,
    },
    largest_tree_root: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

// Main response schema
const responseSchema = new mongoose.Schema(
  {
    user_id: {
      type: String,
      required: true,
      index: true,
    },
    email_id: {
      type: String,
      required: true,
    },
    college_roll_number: {
      type: String,
      required: true,
    },
    hierarchies: [hierarchySchema],
    invalid_entries: [String],
    duplicate_edges: [String],
    summary: summarySchema,
    created_at: {
      type: Date,
      default: Date.now,
      index: true,
    },
    updated_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  }
);

// Create index for efficient queries
responseSchema.index({ user_id: 1, created_at: -1 });

// Export model
module.exports = mongoose.model("Response", responseSchema);
