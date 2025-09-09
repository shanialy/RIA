import { Schema, model } from "mongoose";

const UserSchema = new Schema(
  {
    email: { type: Schema.Types.String, requried: true, unique: true },
    password: { type: Schema.Types.String },
    name: { type: Schema.Types.String },
    resetPasswordToken: { type: Schema.Types.String },
    resetPasswordExpires: { type: Schema.Types.Date },
    profilePicture: {
      type: Schema.Types.String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const UserModel = model("User", UserSchema);

export default UserModel;
