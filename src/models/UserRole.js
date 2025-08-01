import mongoose from "mongoose";

const userRoleSchema = new mongoose.Schema(
  {
    UtenteID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    RoleID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
  },
  { indexes: [{ key: { UtenteID: 1, RoleID: 1 }, unique: true }] }
);

export default mongoose.model("UserRole", userRoleSchema);
