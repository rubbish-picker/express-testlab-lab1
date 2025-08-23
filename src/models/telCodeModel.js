import mongoose from "mongoose";

const telCodeSchema = new mongoose.Schema({
    tel: { type: String, required: true, unique: true },
    code: { type: String, required: true },
    updateAt: { type: Date, default: Date.now, expires: 300 }, // Code expires after 5 minutes
});

telCodeSchema.pre("save", function (next) {
  this.updateAt = Date.now();
  next();
});

export const TelCode = mongoose.model('TelCode', telCodeSchema);