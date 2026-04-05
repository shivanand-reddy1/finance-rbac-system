const mongoose = require("mongoose");

const { Schema } = mongoose;

const recordSchema = new Schema(
  {
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

recordSchema.index({ date: 1 });
recordSchema.index({ category: 1 });
recordSchema.index({ type: 1 });

const Record = mongoose.models.Record || mongoose.model("Record", recordSchema);

module.exports = Record;
