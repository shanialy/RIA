import admin from "firebase-admin";

const initializeFirebase = () => {
  const serviceAccount = require("../double-date-75235-firebase-adminsdk-of5zc-dee7f9a489.json");

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  console.log("Firebase Connected");
  return admin;
};

export default initializeFirebase;
