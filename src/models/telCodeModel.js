import mongoose from "mongoose";

const telCodeSchema = new mongoose.Schema({
    tel: { type: String, required: true, unique: true },
    code: { type: String, required: true },
    codeUsed: { type: Boolean, default: false },
    updatedAt: { type: Date, default: Date.now},
});

telCodeSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

export const TelCode = mongoose.model('TelCode', telCodeSchema);