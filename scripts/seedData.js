/**
 * Seed Script for DVRAS Database
 * Populates Firestore with test users and vehicle records
 * Run with: node scripts/seedData.js
 */

import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin SDK
const serviceAccountPath = path.join(__dirname, "../dvras-key.json");

let app;
try {
  const serviceAccountJson = fs.readFileSync(serviceAccountPath, "utf-8");
  const serviceAccount = JSON.parse(serviceAccountJson);
  if (!getApps().length) {
    app = initializeApp({
      credential: cert(serviceAccount),
    });
  } else {
    app = getApps()[0];
  }
} catch (err) {
  console.error(
    "❌ Firebase service account not found at:",
    serviceAccountPath,
  );
  console.error(
    "Please download your Firebase service account key and save it as dvras-key.json",
  );
  process.exit(1);
}

const db = getFirestore(app);
const auth = getAuth(app);

// Sample data
const vehicleGroups = [
  "Staff Car",
  "Bus",
  "Truck",
  "Coaster Bus",
  "Motorcycle",
  "Jeep",
  "Ambulance",
  "APC",
];

const vehicleModels = [
  "Toyota Land Cruiser",
  "Toyota Hilux",
  "Hummer H1",
  "Nissan Patrol",
  "Mercedes Benz 911",
  "Isuzu Truck",
  "Hyundai Bus",
  "Ashok Leyland Bus",
  "Volvo Bus",
];

const units = [
  "HQ 10 Inf Div",
  "HQ 5 Mech Div",
  "A Company",
  "B Company",
  "C Company",
  "Support Unit",
];

const majorFaults = [
  "Engine Failure",
  "Transmission Problem",
  "Brake System Failure",
  "Electrical Issues",
  "Suspension Damage",
  "Body Damage",
  "Overheating",
  "Fuel System Problem",
];

const statuses = ["IN_WORKSHOP", "COMPLETED"];
const partsDemandStatuses = ["NO_DEMAND", "DEMAND_PENDING", "RECEIVED"];
const approvalStatuses = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "APPROVED",
  "APPROVED",
];

// Generate random BA Number
function generateBANumber() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// Generate random user
function generateUser(index) {
  const names = [
    "Ahmed Khan",
    "Fatima Ali",
    "Hassan Malik",
    "Ayesha Khan",
    "Muhammad Sarim",
    "Zainab Ahmad",
    "Ali Raza",
    "Sara Hassan",
    "Omar Farooq",
    "Noor Fatima",
    "Bilal Ahmed",
    "Maryam Khan",
    "Imran Hussain",
    "Hina Malik",
    "Sana Abbas",
    "Faisal Khan",
    "Yasmin Ali",
    "Adnan Raza",
    "Leila Hassan",
    "Karim Ahmed",
  ];

  const name = names[index % names.length];
  const email = `user${String(index + 1).padStart(3, "0")}@dvras.test`;

  return {
    email,
    displayName: name,
    role: "user",
    createdAt: Timestamp.fromDate(
      new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    ),
  };
}

// Generate random vehicle record
function generateVehicleRecord(index, adminUid) {
  const inDate = new Date();
  inDate.setDate(inDate.getDate() - Math.floor(Math.random() * 60));

  const daysInWorkshop = Math.floor(Math.random() * 90) + 1;
  const approvalStatus =
    approvalStatuses[Math.floor(Math.random() * approvalStatuses.length)];

  return {
    baNumber: generateBANumber(),
    model: vehicleModels[Math.floor(Math.random() * vehicleModels.length)],
    vehicleGroup:
      vehicleGroups[Math.floor(Math.random() * vehicleGroups.length)],
    unit: units[Math.floor(Math.random() * units.length)],
    inDate: Timestamp.fromDate(inDate),
    demandNo: `${Math.floor(Math.random() * 1000)}/25/${Math.floor(Math.random() * 999)}`,
    daysInWorkshop,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    partsDemandStatus:
      partsDemandStatuses[
        Math.floor(Math.random() * partsDemandStatuses.length)
      ],
    majorFault: majorFaults[Math.floor(Math.random() * majorFaults.length)],
    remarks: [
      "Requires immediate inspection",
      "Waiting for spare parts",
      "Engine overhaul in progress",
      "Under maintenance",
      "Ready for deployment",
    ][Math.floor(Math.random() * 5)],
    approvalStatus,
    submittedBy: adminUid,
    submittedAt: Timestamp.fromDate(inDate),
    imageUrl: null,
  };
}

// Main seeding function
async function seedDatabase() {
  console.log("🌱 Starting database seeding...\n");

  try {
    // 1. Add Admin User
    console.log("📝 Creating admin user...");
    const adminEmail = "admin@dvras.test";
    const adminPassword = "Admin@123456";

    let adminUid;

    // Check if admin user already exists
    try {
      const existingAdmin = await auth.getUserByEmail(adminEmail);
      adminUid = existingAdmin.uid;
      console.log("✅ Admin user already exists: " + adminEmail);
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        // Create new admin user
        const adminUser = await auth.createUser({
          email: adminEmail,
          password: adminPassword,
          displayName: "System Admin",
        });
        adminUid = adminUser.uid;
        console.log("✅ Admin user created: " + adminEmail);
      } else {
        throw err;
      }
    }

    const adminData = {
      uid: adminUid,
      email: adminEmail,
      displayName: "System Admin",
      role: "admin",
      createdAt: Timestamp.now(),
    };

    await db.collection("users").doc(adminUid).set(adminData, {
      merge: true,
    });
    console.log("✅ Admin user Firestore record updated\n");

    // 2. Add Normal Users
    console.log("👥 Creating 40 normal users...");
    const userBatch = db.batch();
    const userIds = [];

    for (let i = 0; i < 40; i++) {
      const userData = generateUser(i);
      const email = userData.email;
      const password = "User@123456";

      try {
        // Create Firebase Auth user
        const authUser = await auth.createUser({
          email: email,
          password: password,
          displayName: userData.displayName,
        });

        const userId = authUser.uid;
        userIds.push(userId);
        userData.uid = userId;

        const docRef = db.collection("users").doc(userId);
        userBatch.set(docRef, userData, { merge: true });
      } catch (err) {
        if (err.code === "auth/email-already-exists") {
          console.log(`    ⚠️  User ${email} already exists, skipping...`);
        } else {
          console.error(`    ❌ Error creating user ${email}:`, err.message);
        }
      }
    }

    await userBatch.commit();
    console.log("✅ 40 users created\n");

    // 3. Add Vehicle Records
    console.log("🚗 Creating 50 vehicle records with different scenarios...");
    const vehicleBatch = db.batch();
    const scenarios = [
      {
        name: "IN_WORKSHOP - Pending Approval",
        status: "IN_WORKSHOP",
        approvalStatus: "PENDING",
        count: 8,
      },
      {
        name: "IN_WORKSHOP - Approved",
        status: "IN_WORKSHOP",
        approvalStatus: "APPROVED",
        count: 10,
      },
      {
        name: "COMPLETED - Approved",
        status: "COMPLETED",
        approvalStatus: "APPROVED",
        count: 25,
      },
      {
        name: "COMPLETED - Rejected",
        status: "COMPLETED",
        approvalStatus: "REJECTED",
        count: 7,
      },
    ];

    let vehicleCount = 0;

    for (const scenario of scenarios) {
      for (let i = 0; i < scenario.count; i++) {
        const vehicleData = generateVehicleRecord(vehicleCount, adminUid);
        vehicleData.status = scenario.status;
        vehicleData.approvalStatus = scenario.approvalStatus;

        const vehicleId = `vehicle-${String(vehicleCount + 1).padStart(4, "0")}`;
        const docRef = db.collection("vehicles").doc(vehicleId);
        vehicleBatch.set(docRef, vehicleData, { merge: true });

        vehicleCount++;
      }

      console.log(`  ✓ ${scenario.count} vehicles: ${scenario.name}`);
    }

    await vehicleBatch.commit();
    console.log(`\n✅ Total ${vehicleCount} vehicles created\n`);

    // Summary
    console.log("━".repeat(50));
    console.log("📊 SEEDING COMPLETE");
    console.log("━".repeat(50));
    console.log("\n📋 Created Data Summary:");
    console.log("  • 1 Admin User");
    console.log("  • 40 Normal Users");
    console.log("  • 50 Vehicle Records");
    console.log("\n🔐 Test Credentials:");
    console.log("  Admin Email: admin@dvras.test");
    console.log("  Admin Password: Admin@123456");
    console.log("  Regular User Password: User@123456");
    console.log("\n💡 Sample Users:");
    console.log("  • admin@dvras.test (Admin)");
    console.log("  • user001@dvras.test (Regular User)");
    console.log("  • user002@dvras.test (Regular User)");
    console.log("  • ... and 38 more regular users");
    console.log("\n📈 Vehicle Data Distribution:");
    console.log("  • 8 IN_WORKSHOP (Pending Approval)");
    console.log("  • 10 IN_WORKSHOP (Approved)");
    console.log("  • 25 COMPLETED (Approved)");
    console.log("  • 7 COMPLETED (Rejected)");
    console.log("\n✨ Database is ready for analytics and testing!\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

// Run seeding
seedDatabase();
