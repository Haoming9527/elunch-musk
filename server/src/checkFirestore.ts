import { firestore } from "./firestore.js";

try {
  await firestore.doc("nudge_schedules/connection-check").get();
  console.log("Firestore read succeeded.");
} finally {
  await firestore.terminate();
}
