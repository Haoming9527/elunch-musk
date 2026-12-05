import "./env.js";
import { Firestore } from "@google-cloud/firestore";

export const firestore = new Firestore({
  projectId: process.env.GOOGLE_CLOUD_PROJECT || undefined,
  databaseId: process.env.FIRESTORE_DATABASE_ID || "(default)",
});
