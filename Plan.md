1. Firebase Schema Recommendations
   To support the new features, update the vehicles collection documents with the following fields:

   1 interface VehicleDoc {
   2 // Existing fields...
   3 baNumber: string; // Unique Vehicle ID
   4
   5 // Requirement 3: Editable WIP & Audit Log
   6 faults: Array<{
   7 id: string;
   8 description: string;
   9 timestamp: Timestamp;
   10 addedBy: string; // User ID
   11 }>;
   12 auditLog: Array<{
   13 action: string; // e.g., "FAULT_ADDED", "STATUS_CHANGED"
   14 timestamp: Timestamp;
   15 userId: string;
   16 details: string;
   17 }>;
   18
   19 // Requirement 4: Parts Demand State
   20 partsDemandStatus: 'NO_DEMAND' | 'DEMAND_PENDING' | 'RECEIVED' | 'CANCELLED';
   21 }

   ***

2. Feature Implementation Guide

Requirement 1: Advanced Analytics Dashboard
Enhance the existing AnalyticsPage.jsx with more sophisticated visualizations.

- Library: Already using recharts.
- New Components:
  - Intake Trend: Use an AreaChart to show the cumulative intake of vehicles over time.
  - Fault Frequency: Use a horizontal BarChart to display the top 5 most common faults parsed from the majorFault field.
  - Parts Status Distribution: A PieChart showing the ratio of "Demand Pending" vs "No Demand".

Requirement 2: Vehicle History & Data Lookup
Implement a historical timeline for each vehicle based on its baNumber.

- Implementation Step:
  1.  In vehicleService.js, add a function getVehicleHistory(baNumber).
  2.  Query Firestore: where("baNumber", "==", baNumber) ordered by createdAt descending.
- UI: In VehicleDetailPage.jsx, add a "View History" button that opens a slide-over panel showing a vertical timeline of all
  previous workshop entries for that specific baNumber.

Requirement 3: Editable WIP Entries & Fault Logging
Allow dynamic updates to vehicles currently in the workshop.

- Implementation Step:
  1.  In VehicleDetailPage.jsx, check if status === 'IN_WORKSHOP'.
  2.  Add an "Add Fault" input field.
  3.  Use Firebase's arrayUnion to atomically push new fault objects to the faults array.
- Audit Log: Every update (status change, fault addition) should trigger a write to the auditLog array to track which user made the
  change and when.

Requirement 4: Parts Demand State Indicator
Visual tracking for parts requested from the Depot.

- States: NO_DEMAND (Gray), DEMAND_PENDING (Amber), RECEIVED (Green).
- UI Component:

1 const PartsBadge = ({ status }) => (
2 <span className={clsx(
3 "px-2 py-0.5 rounded text-xs font-bold uppercase",
4 status === 'DEMAND*PENDING' ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"
5 )}>
6 {status.replace('*', ' ')}
7 </span>
8 );

- Location: Display this badge in the VehicleTable and prominently in the VehicleDetail header.

Requirement 5: Advanced Filtering & Analysis
Build an "Advanced Search" view for business decision-making.

- Approach: Since the dataset is manageable, use client-side filtering for a snappier, Excel-like experience.
- Integration: Implement a custom hook useVehicleFilter(vehicles) that handles multi-parameter logic:
  - Filter by Date Range (Start/End).
  - Filter by Vehicle Group (Multi-select).
  - Filter by Fault Keyword (Full-text search).
  - Filter by Parts Status.
- Export: Add a button to export the filtered result set to CSV/Excel using json-as-xlsx.

Requirement 6: AI Chatbot for Fault Diagnosis
Integrate a diagnostic assistant.

- Recommendation: Use OpenAI API (GPT-4o-mini).
- Integration Flow: 1. Create a Chatbot floating component. 2. Context Injection: When the user opens the chat from a vehicle page, send a "System Prompt" like: > "You are a mechanical diagnostic assistant for a vehicle workshop. The current vehicle is a [Model] with the following
  symptom: [Major Fault]. Suggest 3 possible causes and inspection steps." 3. Store chat history in the local state or a temporary Firebase collection for continuity.

---

3. External Library Recommendations
1. Date Management: date-fns for easy filtering of date ranges.
1. Excel Export: xlsx or json-as-xlsx for the filtering system requirements.
1. AI Integration: openai (Official Node/Web SDK) for the chatbot.
1. UI Feedback: react-hot-toast (already present) for success/error states during WIP edits.

1. Best Practices for Implementation

- Atomic Updates: Always use updateDoc with arrayUnion for faults and audit logs to prevent data overwrites in multi-user
  environments.
- Security Rules: Update firestore.rules to ensure only workshop staff can modify entries in IN_WORKSHOP status and only admins can
  modify APPROVED records.
- Loading States: Use the existing Loader2 (Lucide) component for all asynchronous operations (AI chat responses, history fetching,
  and WIP updates).
- Responsive Design: Ensure the new Analytics charts use ResponsiveContainer from Recharts to maintain layout integrity on mobile
  tablets used by workshop floor staff.
