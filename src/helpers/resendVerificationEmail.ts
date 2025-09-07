import { resend } from "@/lib/resend";
import VerificationEmail from "../../emails/VerificationEmail";
import { ApiResponse } from "@/types/apiResponce";

export async function sendVerificationEmail(
  email: string,
  username: string,
  verifyCode: string
): Promise<ApiResponse> {
  try {
    await resend.emails.send({
      from: 'onboarding@example.com',
      to: email,
      subject: 'Mstry Messages | Verification Code',
      react: VerificationEmail({ username, otp: verifyCode }),
    });
    return {
      success: true,
      message: "Verification email resent successfully.",
    };
  } catch (emailError) {
    console.error("Error in sending verification email:", emailError);
    return {
      success: false,
      message: "Failed to resend verification email.",
    };
  }
}