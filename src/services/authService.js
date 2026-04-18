import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "./firebase";

// Map Firebase Auth error codes to user-friendly messages
export function getAuthErrorMessage(err) {
  const code = err?.code || "";
  const map = {
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/user-not-found": "No account found with this email.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/too-many-requests":
      "Too many attempts. Please wait a moment and try again.",
    "auth/network-request-failed": "Network error. Check your connection.",
    "auth/operation-not-allowed":
      "Email/Password sign-in is not enabled. Enable it in Firebase Console → Authentication → Sign-in method.",
    "auth/invalid-credential": "Invalid email or password.",
    "auth/configuration-not-found":
      "Firebase Auth is not configured. Check your .env credentials.",
  };
  return map[code] || err?.message || "An unexpected error occurred.";
}

export async function registerUser(
  email,
  password,
  displayName,
  role = "user",
) {
  let cred;
  try {
    cred = await createUserWithEmailAndPassword(auth, email, password);
  } catch (err) {
    console.error(
      "[DVRAS] Firebase signUp error code:",
      err.code,
      "| message:",
      err.message,
    );
    throw err;
  }
  await updateProfile(cred.user, { displayName });
  await setDoc(doc(db, "users", cred.user.uid), {
    uid: cred.user.uid,
    email,
    displayName,
    role,
    createdAt: new Date(),
  });
  return cred.user;
}

export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function getUserProfile(uid) {
  try {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    // Firestore can temporarily report offline/unavailable on blocked networks.
    // Return null profile and let UI continue rather than crashing auth flow.
    if (
      err?.code === "unavailable" ||
      err?.code === "failed-precondition" ||
      err?.code === "deadline-exceeded"
    ) {
      console.warn("[DVRAS] Could not fetch user profile:", err.code);
      return null;
    }
    throw err;
  }
}

export async function fetchAllUsers() {
  try {
    const snapshot = await getDocs(collection(db, "users"));
    return snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));
  } catch (err) {
    console.error("[DVRAS] Failed to fetch users:", err);
    throw err;
  }
}

export async function updateUserRole(uid, newRole) {
  try {
    await updateDoc(doc(db, "users", uid), {
      role: newRole,
    });
  } catch (err) {
    console.error("[DVRAS] Failed to update user role:", err);
    throw err;
  }
}

export async function changePassword(currentPassword, newPassword) {
  try {
    const user = auth.currentUser;
    if (!user || !user.email) {
      throw new Error("No user logged in");
    }

    // Reauthenticate user with current password
    const credential = EmailAuthProvider.credential(
      user.email,
      currentPassword,
    );
    await reauthenticateWithCredential(user, credential);

    // Update password
    await updatePassword(user, newPassword);
    return { success: true };
  } catch (err) {
    console.error("[DVRAS] Failed to change password:", err);
    throw err;
  }
}
