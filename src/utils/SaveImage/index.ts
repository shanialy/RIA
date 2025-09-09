import path from "path";
import fs from "fs";

const rootDir = path.resolve();
export const saveImage = (buffer: Buffer, filename: string) => {
  const publicDir = path.join(rootDir, "src", "public", "uploads");

  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const filePath = path.join(publicDir, filename);

  fs.writeFileSync(filePath, buffer);
  return filePath;
};
