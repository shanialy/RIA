import { BASE_URL } from "../../config/environment";

export const makeURL = (name: string) => {
  return `${BASE_URL}src/public/uploads/` + name;
};

export const generateRandomToken = (): string => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 10; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};
