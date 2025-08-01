import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    UtenteID: { type: mongoose.Schema.Types.ObjectId, auto: true },
    Nome: { type: String, required: true, Trim: true },
    Cognome: { type: String, required: true, Trim: true },
    Email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      Trim: true,
    },
    DataCreazione: { type: Date, default: Date.now },
    DataUltimaModifica: { type: Date, default: Date.now },
  },
  {
    timestamps: { createdAt: "DataCreazione", updatedAt: "DataUltimaModifica" },
  }
);

export default mongoose.model("User", userSchema);
