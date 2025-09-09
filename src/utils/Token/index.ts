import { sign } from "jsonwebtoken";
import AuthConfig from "../../config/authConfig";
import { JwtPayload } from "../../interfaces/auth";

export const generateToken = (payload: JwtPayload) => {
  const token = sign(payload, AuthConfig.JWT_SECRET as string, {
    expiresIn: AuthConfig.EXPIRES_IN as any,
  });
  return token;
};
