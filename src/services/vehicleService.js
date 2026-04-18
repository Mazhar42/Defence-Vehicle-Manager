import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  Timestamp,
  arrayUnion,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { db, storage } from "./firebase";
import { compressImage } from "../utils/imageCompression";

const COLLECTION = "vehicles";

function mapStorageUploadError(err) {
  const raw = `${err?.code || ""} ${err?.message || ""}`.toLowerCase();

  if (
    raw.includes("not found") ||
    raw.includes("bucket") ||
    raw.includes("storage/unknown")
  ) {
    return new Error(
      "Firebase Storage bucket is unavailable. Open Firebase Console -> Build -> Storage and create/initialize the default bucket, then verify VITE_FIREBASE_STORAGE_BUCKET.",
    );
  }

  if (raw.includes("unauthorized") || raw.includes("storage/unauthorized")) {
    return new Error(
      "Upload blocked by Firebase Storage rules. Ensure signed-in users are allowed to write to vehicle_images/.",
    );
  }

  if (
    raw.includes("cors") ||
    raw.includes("failed to fetch") ||
    raw.includes("network")
  ) {
    return new Error(
      "Network/CORS blocked the upload request. Confirm the storage bucket exists and your network/firewall allows firebasestorage.googleapis.com.",
    );
  }

  return err instanceof Error ? err : new Error("Image upload failed.");
}

// ── CREATE ──────────────────────────────────────────────────────────────────
export async function createVehicle(data, imageFile, userId) {
  let imageUrl = null;
  if (imageFile) {
    try {
      const compressed = await compressImage(imageFile);
      const storageRef = ref(
        storage,
        `vehicle_images/${Date.now()}_${imageFile.name}`,
      );
      const snap = await uploadBytes(storageRef, compressed);
      imageUrl = await getDownloadURL(snap.ref);
    } catch (err) {
      throw mapStorageUploadError(err);
    }
  }

  const docRef = await addDoc(collection(db, COLLECTION), {
    ...data,
    imageUrl,
    approvalStatus: "PENDING",
    createdBy: userId,
    approvedBy: null,
    partsDemandStatus: data.partsDemandStatus || "NO_DEMAND",
    faults: [],
    auditLog: [
      {
        action: "CREATED",
        timestamp: new Date(),
        userId,
        details: "Initial record creation",
      },
    ],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

// ── READ (paginated) ────────────────────────────────────────────────────────
export async function fetchVehicles({
  filters = {},
  pageSize = 50,
  lastDoc = null,
} = {}) {
  const constraints = [];

  if (filters.approvalStatus)
    constraints.push(where("approvalStatus", "==", filters.approvalStatus));
  if (filters.status) constraints.push(where("status", "==", filters.status));
  if (filters.vehicleGroup)
    constraints.push(where("vehicleGroup", "==", filters.vehicleGroup));
  if (filters.unit) constraints.push(where("unit", "==", filters.unit));

  const q = query(collection(db, COLLECTION), ...constraints, limit(pageSize));

  const snap = await getDocs(q);
  const docs = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime; // descending order
    });
  return { docs, lastDoc: snap.docs[snap.docs.length - 1] || null };
}

// ── READ ALL (for analytics – small dataset) ────────────────────────────────
export async function fetchAllVehicles() {
  const snap = await getDocs(collection(db, COLLECTION));
  // Sort client-side to avoid composite index requirement
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime; // descending order
    });
}

// ── GET ONE ─────────────────────────────────────────────────────────────────
export async function getVehicle(id) {
  const snap = await getDoc(doc(db, COLLECTION, id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// ── GET HISTORY ─────────────────────────────────────────────────────────────
export async function getVehicleHistory(baNumber) {
  const q = query(
    collection(db, COLLECTION),
    where("baNumber", "==", baNumber),
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime; // descending order
    });
}

// ── UPDATE ──────────────────────────────────────────────────────────────────
export async function updateVehicle(id, data, newImageFile = null) {
  let imageUrl = data.imageUrl;
  if (newImageFile) {
    try {
      const compressed = await compressImage(newImageFile);
      const storageRef = ref(
        storage,
        `vehicle_images/${Date.now()}_${newImageFile.name}`,
      );
      const snap = await uploadBytes(storageRef, compressed);
      imageUrl = await getDownloadURL(snap.ref);
    } catch (err) {
      throw mapStorageUploadError(err);
    }
  }
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    imageUrl,
    updatedAt: serverTimestamp(),
  });
}

// ── WIP ACTIONS ─────────────────────────────────────────────────────────────
export async function addFault(vehicleId, faultData, userId) {
  const fault = {
    id: crypto.randomUUID(),
    timestamp: new Date(),
    addedBy: userId,
    ...faultData,
  };

  const auditEntry = {
    action: "FAULT_ADDED",
    timestamp: new Date(),
    userId,
    details: `Added fault: ${faultData.description}`,
  };

  await updateDoc(doc(db, COLLECTION, vehicleId), {
    faults: arrayUnion(fault),
    auditLog: arrayUnion(auditEntry),
    updatedAt: serverTimestamp(),
  });
  return fault;
}

export async function updatePartsDemandStatus(vehicleId, status, userId) {
  const auditEntry = {
    action: "PARTS_STATUS_CHANGED",
    timestamp: new Date(),
    userId,
    details: `Parts status changed to ${status}`,
  };

  await updateDoc(doc(db, COLLECTION, vehicleId), {
    partsDemandStatus: status,
    auditLog: arrayUnion(auditEntry),
    updatedAt: serverTimestamp(),
  });
}

// ── APPROVE / REJECT ────────────────────────────────────────────────────────
export async function approveVehicle(id, adminId) {
  const auditEntry = {
    action: "STATUS_CHANGED",
    timestamp: new Date(),
    userId: adminId,
    details: "Record APPROVED",
  };
  await updateDoc(doc(db, COLLECTION, id), {
    approvalStatus: "APPROVED",
    approvedBy: adminId,
    auditLog: arrayUnion(auditEntry),
    updatedAt: serverTimestamp(),
  });
}

export async function rejectVehicle(id, adminId, reason = "") {
  const auditEntry = {
    action: "STATUS_CHANGED",
    timestamp: new Date(),
    userId: adminId,
    details: `Record REJECTED. Reason: ${reason}`,
  };
  await updateDoc(doc(db, COLLECTION, id), {
    approvalStatus: "REJECTED",
    approvedBy: adminId,
    rejectionReason: reason,
    auditLog: arrayUnion(auditEntry),
    updatedAt: serverTimestamp(),
  });
}

// ── DELETE ──────────────────────────────────────────────────────────────────
export async function deleteVehicle(id, imageUrl) {
  await deleteDoc(doc(db, COLLECTION, id));
  if (imageUrl) {
    try {
      const imgRef = ref(storage, imageUrl);
      await deleteObject(imgRef);
    } catch (_) {
      // image may not exist
    }
  }
}
