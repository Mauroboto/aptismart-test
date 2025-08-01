import mongoose from "mongoose";

const roleSchema = new mongoose.Schema({
  Nome: { type: String, required: true, unique: true },
  Descrizione: { type: String },
});

export default mongoose.model("Roles", roleSchema);
