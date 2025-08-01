import mongoose from "mongoose";

const userSecuritySchema = new mongoose.Schema({
  UtenteID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  Password: { type: String, required: true, Trim: true },
  encryptedApiKey: { type: String },
  encryptionIv: { type: String },
});

export default mongoose.model("UserSecurity", userSecuritySchema);
