# Database Seeding Guide

## Overview

This script populates your DVRAS Firestore database with test data including:

- 1 Admin user
- 40 Normal users
- 50 Vehicle records with different scenarios (pending, approved, rejected, completed)

## Prerequisites

### 1. Get Firebase Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project (test-defence-vehicle-analytics)
3. Click ⚙️ **Settings** → **Project settings**
4. Go to the **Service Accounts** tab
5. Click **Generate New Private Key**
6. Save the JSON file as `dvras-key.json` in the project root folder:
   ```
   dvras/
   ├── src/
   ├── public/
   ├── scripts/
   │   └── seedData.js
   └── dvras-key.json  ← Place the key file here
   ```

⚠️ **Important:**

- Never commit `dvras-key.json` to version control
- It's already in `.gitignore` for security

### 2. Install Firebase Admin SDK (if not already installed)

```bash
npm install firebase-admin
```

## Running the Seed Script

### Option 1: Direct Node.js Execution

```bash
node scripts/seedData.js
```

### Option 2: Using npm script

Add this to `package.json` scripts section:

```json
{
  "scripts": {
    "seed": "node scripts/seedData.js"
  }
}
```

Then run:

```bash
npm run seed
```

## What Gets Created

### Admin User

- **Email:** admin@dvras.test
- **Password:** Create on first login or use Firebase Console
- **Role:** admin

### Sample Normal Users

- 40 users with emails: user001@dvras.test to user040@dvras.test
- All have role: "user"
- Random creation dates (last 30 days)

### Vehicle Records (50 total)

**Distribution:**

- **8 records:** IN_WORKSHOP + PENDING (awaiting admin approval)
- **10 records:** IN_WORKSHOP + APPROVED (approved and in repair)
- **25 records:** COMPLETED + APPROVED (completed and approved)
- **7 records:** COMPLETED + REJECTED (rejected repairs)

**Random Data:**

- BA Numbers: Random 6-digit codes
- Vehicle Models: Mix of available models
- Units: Different military units
- Major Faults: Various fault types
- Status: IN_WORKSHOP or COMPLETED
- Parts Demand Status: NO_DEMAND, DEMAND_PENDING, or RECEIVED
- Days in Workshop: 1-90 days
- In Date: Last 60 days
- Remarks: Various maintenance notes

## Expected Output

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
...
```

## Testing the Data

### 1. View Users

- Login as admin (admin@dvras.test)
- Navigate to **Admin** → **Users**
- See all 41 users (1 admin + 40 normal users)
- Try promoting/demoting users

### 2. View Analytics

- Navigate to **Admin** → **Analytics**
- See charts with:
  - Total vehicles: 50
  - Approved: 35
  - Pending: 8
  - Rejected: 7

### 3. Review Queue

- Navigate to **Admin** → **Review Queue**
- See 8 pending vehicle records waiting for approval
- Test approve/reject functionality

### 4. Vehicle Records

- Navigate to **Vehicles**
- See all vehicle records
- Filter and search functionality

## Troubleshooting

### Error: "Firebase service account not found"

**Solution:** Make sure `dvras-key.json` is in the project root folder

### Error: "Module not found: firebase-admin"

**Solution:** Install firebase-admin

```bash
npm install firebase-admin
```

### Error: "Permission denied"

**Solution:** Make sure your service account has proper Firestore permissions in Firebase Console

### Want to Clear Data?

Go to Firebase Console → Firestore Database → Delete all documents manually, then run the seed script again.

## Notes

- The seed script is idempotent (running it multiple times will update existing records)
- Data is randomly generated, so BA numbers and timestamps vary each run
- The script uses Firestore batch operations for efficiency
- All timestamps use server time for consistency

---

For more information, see the main [README.md](../README.md)
