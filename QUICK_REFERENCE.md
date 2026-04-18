# 🚀 Quick Reference: Database Seeding

## TL;DR - Just 3 Steps!

### 1️⃣ Get Firebase Service Account Key

```
Firebase Console → Settings → Service Accounts → Generate New Private Key
↓
Save as: dvras-key.json (in project root folder)
```

### 2️⃣ Run Seed Script

```bash
npm run seed
```

### 3️⃣ Login & Verify

```
Email: admin@dvras.test
Password: (set on first login)
```

---

## 📊 What You'll Get

| Item                        | Count | Purpose                       |
| --------------------------- | ----- | ----------------------------- |
| Admin Users                 | 1     | Full access to admin features |
| Normal Users                | 40    | Test user management          |
| Pending Vehicles            | 8     | Test review queue & approvals |
| In-Workshop Vehicles        | 10    | Test active repairs           |
| Completed-Approved Vehicles | 25    | Test successful completions   |
| Completed-Rejected Vehicles | 7     | Test rejection scenarios      |

**Total:** 1 Admin + 40 Users + 50 Vehicles = Real Analytics Data! 📈

---

## 🎮 Testing Scenarios Available

### Scenario 1: Admin Review Queue

- 8 pending vehicles waiting for approval
- Test approve/reject functionality
- See decisions recorded in analytics

### Scenario 2: Analytics Dashboard

- Real data for charts and statistics
- 70% approval rate
- 14% rejection rate
- Vehicle status distribution
- Unit-wise breakdowns

### Scenario 3: User Management

- 40 normal users to manage
- Promote users to admin
- Demote admins back to users
- User creation date tracking

### Scenario 4: Vehicle Records

- 50 vehicles with different scenarios
- Various statuses and approval states
- Random fault types and units
- Filter/search testing

---

## 📝 Files Created/Modified

| File                   | Purpose                           |
| ---------------------- | --------------------------------- |
| `scripts/seedData.js`  | Main seed script (generates data) |
| `scripts/README.md`    | Technical documentation           |
| `SEEDING_GUIDE.md`     | Complete step-by-step guide ⭐    |
| `SEED_DATA_SUMMARY.md` | Data structure details            |
| `QUICK_REFERENCE.md`   | This file (you're reading it!)    |
| `package.json`         | Added `npm run seed` command      |

---

## ⚠️ Prerequisites

- ✅ Firebase Admin SDK installed (`npm install` done)
- ⏳ **NEEDED:** Firebase service account key (dvras-key.json)
- ⏳ **NEEDED:** Place key in project root folder

---

## 🔑 Getting the Service Account Key

### Option A: Firebase Console (Recommended)

1. Open https://console.firebase.google.com
2. Select: **test-defence-vehicle-analytics**
3. Click ⚙️ **Settings**
4. **Project settings** → **Service Accounts**
5. Click **Generate New Private Key**
6. Save as **dvras-key.json** in project root

### Option B: Firebase CLI

```bash
firebase init  # If not already done
# Then use the generated key
```

---

## 🛠️ Execution

### Run Script

```bash
# Method 1: npm script (recommended)
npm run seed

# Method 2: Direct node execution
node scripts/seedData.js
```

### Expected Output

```
🌱 Starting database seeding...
📝 Creating admin user...
✅ Admin user created: admin@dvras.test
👥 Creating 40 normal users...
✅ 40 users created
🚗 Creating 50 vehicle records...
✅ Total 50 vehicles created
📊 SEEDING COMPLETE
```

---

## ✅ Verification

After seeding, check:

```
Firebase Console → Firestore
├── users collection (should have 41 docs)
└── vehicles collection (should have 50 docs)

App Dashboard
├── Login as admin@dvras.test ✓
├── Admin → Review Queue (8 pending) ✓
├── Admin → Analytics (see charts) ✓
├── Admin → Users (41 users) ✓
└── Vehicles (50 records) ✓
```

---

## 🆘 Common Issues

| Problem                            | Fix                                                   |
| ---------------------------------- | ----------------------------------------------------- |
| "dvras-key.json not found"         | Download from Firebase Console, place in project root |
| "Module not found: firebase-admin" | Run `npm install`                                     |
| "Permission denied"                | Check Firestore rules in Firebase Console             |
| Script runs but no data appears    | Check browser Network tab, Firestore rules            |

---

## 📚 Full Documentation

For detailed information, see:

- **SEEDING_GUIDE.md** ← Complete guide with all details
- **scripts/README.md** ← Technical reference
- **SEED_DATA_SUMMARY.md** ← Data structure details

---

## 🎯 Next Steps

1. [ ] Get Firebase service account key from Console
2. [ ] Save as `dvras-key.json` in project root
3. [ ] Run `npm run seed`
4. [ ] Login as admin@dvras.test
5. [ ] Explore analytics with real data
6. [ ] Decide on next features

---

## 💡 Tips

- ✨ The seed script is **idempotent** - safe to run multiple times
- 🔄 Running again updates existing data with new randomized values
- 📊 All timestamps are server-generated for accuracy
- 🔐 dvras-key.json is in .gitignore - won't be committed
- 🚀 Consider running seed after each major Firestore schema change

---

**Ready? Get that service account key and run `npm run seed`! 🌱🚀**
