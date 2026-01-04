import jwt from "jsonwebtoken";
import { config } from "../config.js";

export function signUser(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    config.jwtSecret,
    { expiresIn: "7d" }
  );
}
