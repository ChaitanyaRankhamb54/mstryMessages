import dbConnect from "@/lib/dbConnect";
import { UserModel } from "@/model/User";
import bcrypt from "bcryptjs";

import { sendVerificationEmail } from "@/helpers/resendVerificationEmail";

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { username, email, password } = await request.json();
    let verifyCode = "";

    const existingUserVerifiedByUsername = await UserModel.findOne({
      username,
      isVerified: true
    });

    if (existingUserVerifiedByUsername) {
      return Response.json({
        success: false,
        message: "Username is already taken.",
      }, { status: 400 });
    }

    const existingUserByEmail = await UserModel.findOne({
      email
    });

    if (existingUserByEmail) {
      if (existingUserByEmail.isVerified) {
        return Response.json({
          success: false,
          message: "User already exists with this email.",
        }, { status: 400 });
      } else {
        const hashedPassword = await bcrypt.hash(password, 10);

        const expiryDate = new Date();
        expiryDate.setHours(expiryDate.getHours() + 1); // 1 hour from now  

        const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();

        existingUserByEmail.password = hashedPassword;
        existingUserByEmail.verifyCode = verifyCode;
        existingUserByEmail.verifyCodeExpiry = expiryDate;

        await existingUserByEmail.save();
      }
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);

      const expiryDate = new Date();
      expiryDate.setHours(expiryDate.getHours() + 1); // 1 hour from now

      const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();

      const newUser = new UserModel({
        username,
        email,
        password: hashedPassword,
        verifyCode,
        verifyCodeExpiry: expiryDate,
        isAcceptingMessages: true,
        messages: []
      });

      await newUser.save();
    }

    // send verification email
    const emailResponse = await sendVerificationEmail(email, username, verifyCode);

    if (!emailResponse.success) {
      return Response.json({
        success: false,
        message: emailResponse.message,
      }, { status: 500 });
    } else {
      return Response.json({
        success: true,
        message: "User registered successfully. Please verify the email.",
      }, { status: 201 });
    }
  } catch (error) {
    console.error("Error in registering user :", error);
    return Response.json({
      success: false,
      message: "Error in registering user",
    }, { status: 500 });
  }
}