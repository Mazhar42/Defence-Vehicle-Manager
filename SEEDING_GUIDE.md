# 🌱 DVRAS Database Seeding Guide

## Quick Start

### Step 1: Get Firebase Service Account Key

This is required to run the seed script. Follow these steps:

1. **Open Firebase Console**
   - Go to: https://console.firebase.google.com
   - Select your project: "test-defence-vehicle-analytics"

2. **Navigate to Service Accounts**
   - Click ⚙️ **Settings** (gear icon) in top-left
   - Select **Project settings**
   - Click the **Service Accounts** tab

3. **Generate Private Key**
   - Click **Generate New Private Key** button (blue button)
   - A JSON file will download automatically
   - ⚠️ Keep this file **SECRET** - never commit to GitHub

4. **Save the Key File**
   - Rename the downloaded file to: **`dvras-key.json`**
   - Place it in the project root folder:

   ```
   dvras/
   ├── src/
   ├── scripts/
   │   └── seedData.js
   ├── public/
   ├── package.json
   └── dvras-key.json  ← Place here (NOT in Git!)
   ```

   ✅ The `.gitignore` already includes `dvras-key.json` for security.

---

### Step 2: Install Dependencies

Already done! firebase-admin was just installed. Verify:

```bash
npm install
```

---

### Step 3: Run the Seed Script

Navigate to project folder and run:

```bash
# Option 1: Direct execution
node scripts/seedData.js

# Option 2: Using npm
npm run seed
```

**Expected Output:**

```
🌱 Starting database seeding...

📝 Creating admin user...
✅ Admin user created: admin@dvras.test

👥 Creating 40 normal users...
✅ 40 users created

🚗 Creating 50 vehicle records with different scenarios...
  ✓ 8 vehicles: IN_WORKSHOP - Pending Approval
  ✓ 10 vehicles: IN_WORKSHOP - Approved
  ✓ 25 vehicles: COMPLETED - Approved
  ✓ 7 vehicles: COMPLETED - Rejected

✅ Total 50 vehicles created

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 SEEDING COMPLETE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 Created Data Summary:
  • 1 Admin User
  • 40 Normal Users
  • 50 Vehicle Records

🔐 Test Credentials:
  Email: admin@dvras.test
  Password: (Set on first login)

💡 Sample Normal Users:
  • user001@dvras.test
  • user002@dvras.test
  • ... and 38 more

📈 Vehicle Data Distribution:
  • 8 IN_WORKSHOP (Pending Approval)
  • 10 IN_WORKSHOP (Approved)
  • 25 COMPLETED (Approved)
  • 7 COMPLETED (Rejected)

✨ Database is ready for analytics and testing!
```

---

## 📊 What Gets Created

### 1️⃣ Admin User

- **Email:** admin@dvras.test
- **Password:** Create on first login or set in Firebase Console
- **Role:** admin
- Can manage users, review vehicles, view analytics

### 2️⃣ 40 Normal Users

- Emails: user001@dvras.test to user040@dvras.test
- All with role: "user"
- Random creation dates (last 30 days)
- Available for testing user management

### 3️⃣ 50 Vehicle Records with Real Scenarios

| Scenario                          | Count | Status      | Approval |
| --------------------------------- | ----- | ----------- | -------- |
| In Workshop - Awaiting Review     | 8     | IN_WORKSHOP | PENDING  |
| In Workshop - Approved            | 10    | IN_WORKSHOP | APPROVED |
| Completed - Successfully Repaired | 25    | COMPLETED   | APPROVED |
| Completed - Work Rejected         | 7     | COMPLETED   | REJECTED |

**Random Data for Each Vehicle:**

- BA Numbers (6-digit codes)
- Vehicle Models (Toyota, Hummer, Nissan, etc.)
- Units (Infantry, Mech, Companies, etc.)
- Fault Types (Engine, Transmission, Brake, etc.)
- Days in Workshop (1-90 days)
- In Dates (Last 60 days)
- Demand Statuses (No Demand, Pending, Received)
- Maintenance Remarks

---

## 🧪 Testing the Seeded Data

### Test 1: Users Management

```
1. Refresh browser (Ctrl+F5)
2. Login with: admin@dvras.test
3. Go to: Admin → Users
4. See all 41 users (1 admin + 40 normal)
5. Try promoting a user to admin
6. Try demoting an admin to user
```

### Test 2: Review Queue

```
1. Go to: Admin → Review Queue
2. See 8 pending vehicle records
3. Click "View" on any record to see details
4. Try approving or rejecting a record
5. See it disappear from queue after action
```

### Test 3: Analytics Dashboard

```
1. Go to: Admin → Analytics
2. See charts showing:
   - Total vehicles: 50
   - Approved: 35 (10 in workshop + 25 completed)
   - Pending: 8
   - Rejected: 7
3. Check approval rate: 70%
4. Check rejection rate: 14%
5. View vehicle status distribution
```

### Test 4: Vehicle Records

```
1. Go to: Vehicles (or Dashboard)
2. See all 50 vehicle records
3. Try filtering by status, group, unit
4. Click on records to view details
5. Test search functionality
```

---

## ⚠️ Troubleshooting

### Issue: "Firebase service account not found"

**Solution:**

1. Make sure the file is named exactly `dvras-key.json` (case-sensitive)
2. Place it directly in project root (where package.json is)
3. Check it's NOT in src/ or scripts/ folder

### Issue: "Module not found: firebase-admin"

**Solution:**

```bash
npm install firebase-admin
```

### Issue: "Permission denied" or "PERMISSION_DENIED"

**Solution:**

1. Go to Firebase Console
2. Firestore Database → Rules
3. Make sure rules allow authenticated writes (for seeding)
4. Or temporarily allow all writes (DEV ONLY):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;  // DEV ONLY!
       }
     }
   }
   ```

### Issue: "Already exists" errors (second run)

This is normal! The script uses `merge: true` so running it again will:

- Update existing records with new random data
- Create missing records
- Keep existing data structure

To completely reset, delete all collections in Firestore Console first.

---

## 🔐 Security Notes

⚠️ **IMPORTANT:**

- Never commit `dvras-key.json` to GitHub (it's in `.gitignore`)
- Never share the service account key with anyone
- Treat it like a password
- If leaked, regenerate the key in Firebase Console

The file contains:

- Private key for Firebase authentication
- Project ID
- Service account email
- Other sensitive credentials

---

## 📋 Data Details

### User Data

- Random names from Pakistani/Arabic name pool
- Sequential email addresses (user001@, user002@, etc.)
- Random creation timestamps (last 30 days)
- Role: "user"

### Vehicle Records

- BA Numbers: Random 6-digit military vehicle codes
- Models: Mix of all available vehicle types
- Groups: Staff Car, Bus, Truck, Coaster, Motorcycle, Jeep, Ambulance, APC
- Units: Various military units (HQ, Companies, Support, etc.)
- Faults: Real maintenance issues (Engine, Transmission, Brake, etc.)
- Status Distribution:
  - 16% pending approval (8 of 50)
  - 48% in workshop working (10 in workshop)
  - 50% completed (32 of 50)
  - 14% rejected (7 of 50)

---

## 🚀 Next Steps

1. **Run the seed script** with the service account key
2. **Login as admin** (admin@dvras.test)
3. **Explore all features** with real test data
4. **Verify analytics** work correctly with data
5. **Test user management** with multiple users
6. **Decide on next features** based on analytics needs

---

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Verify dvras-key.json exists and is valid JSON
3. Check Firebase Console for any errors
4. Ensure project ID matches in the service account key

---

**Happy seeding! 🌱🚀**
