import { z } from "zod";

export const messageSchema = z.object({
  content : z
  .string()
  .min(10, { message: "Message content must be at least 10 characters long" })
  .max(300, { message: "Message content is too long, it must be under 300 characters" }),
});