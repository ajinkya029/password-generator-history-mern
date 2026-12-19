import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    vaultId: { type: String, required: true, index: true },
    encryptedPassword: { type: String, required: true },
    iv: { type: String, required: true },
    length: { type: Number, required: true, min: 4, max: 64 },
    options: {
      uppercase: Boolean,
      lowercase: Boolean,
      numbers: Boolean,
      symbols: Boolean,
    },
  },
  { timestamps: true },
);
schema.index({ vaultId: 1, createdAt: -1 });
export default mongoose.model("History", schema);
