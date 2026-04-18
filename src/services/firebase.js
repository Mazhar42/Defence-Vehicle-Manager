import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, initializeFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

function normalizeStorageBucket(bucket, projectId) {
  if (!bucket || typeof bucket !== "string") return `${projectId}.appspot.com`;
  let normalized = bucket.trim();
  if (normalized.startsWith("gs://")) normalized = normalized.slice(5);
  if (
    normalized.endsWith(".firebasestorage.com") ||
    normalized.endsWith(".firebasestorage.app")
  ) {
    normalized = `${projectId}.appspot.com`;
  }
  return normalized;
}

const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_AUTH_DOMAIN",
  projectId,
  storageBucket: normalizeStorageBucket(
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.appspot.com`,
    projectId
  ),
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
let db;
try {
  db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true, useFetchStreams: false });
} catch {
  db = getFirestore(app);
}
export { db };
export const storage = getStorage(app);
export default app;