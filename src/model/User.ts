import mongoose, { Schema, Document } from "mongoose";

export interface Message extends Document {
  content: string,
  created: Date
}

const MessageSchema: Schema<Message> = new Schema({
  content: {
    type: String,
    required: true
  },
  created: {
    type: Date,
    required: true,
    default: Date.now
  }
}); 

export interface User extends Document {
  username: string,
  email: string, 
  password: string,
  verifyCode: string,
  verifyCodeExpiry: Date,
  isVerified?: boolean,
  isAcceptingMessages: boolean,
  messages: Message[],
}

const UserSchema: Schema<User> = new Schema({
  username: {
    type: String,
    required: [true, "username is required"],
    trim: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, "Please fill a valid email address"],
  },
  password: {
    type: String,
    required: [true, "password is required"],
    trim: true,
    minlength: [8, "Password must be at least 8 characters long"],
  },
  verifyCode: {
    type: String,
    required: [true, "verify code is required"],
  },
  verifyCodeExpiry: {
    type: Date,
    required: [true, "verify code expiry is required"]
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isAcceptingMessages: {
    type: Boolean,
    default: true
  },
  messages: [MessageSchema]
});


export const UserModel = mongoose.models.User as mongoose.Model<User> || mongoose.model<User>("User", UserSchema);