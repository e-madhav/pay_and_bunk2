# AI-Based Crop Advisory Implementation Guide

## Overview
The AI-based Crop Advisory system has been fully implemented with Firestore. The system allows farmers to request soil testing, and you can manually add AI recommendations in the Firebase Console.

---

## Firestore Collection Structure

### Collection: `cropAdvisories`

Each document contains:

```javascript
{
  id: string,                          // Auto-generated doc ID
  farmerId: string,                    // Farmer's UID
  farmerName: string,                  // Farmer's name
  pinCode: string,                     // Location pin code
  
  landSize: number,                    // Land size in acres
  waterAvailability: "low" | "medium" | "high",
  previousCrop: string,                // Previous crop grown
  
  status: "testing" | "completed",     // Current status
  
  suggestions: [                       // Array of crop recommendations
    {
      crops: string,                   // Recommended crop name
      estimatedYield: number,          // Expected yield in kg
      estimatedProfit: number,         // Expected profit in ₹
      soilFertilityImprovement: string,// Soil improvement plan
      harvestTime: string              // Expected harvest time
    },
    {
      crops: string,
      estimatedYield: number,
      estimatedProfit: number,
      soilFertilityImprovement: string,
      harvestTime: string
    }
  ],
  
  farmerDecision: "accepted" | "rejected" | "pending",
  
  createdAt: number,                   // Timestamp in milliseconds
  updatedAt: number                    // Last update timestamp
}
```

---

## Workflow

### Step 1: Farmer Books Advisory
- Farmer clicks "Book Advisory" button on the advisory page
- Fills form with: Land Size, Pin Code, Water Availability, Previous Crop
- System creates a new document with:
  - `status = "testing"`
  - `farmerDecision = "pending"`
  - `suggestions = []` (empty array)

### Step 2: Add AI Recommendations (Firebase Console)
1. Go to Firebase Console → Firestore Database
2. Find the `cropAdvisories` collection
3. Select the advisory document (status = "testing")
4. Click "Edit" and update:
   ```javascript
   status: "completed"
   suggestions: [
     {
       crops: "Rice",
       estimatedYield: 5500,
       estimatedProfit: 45000,
       soilFertilityImprovement: "Add nitrogen-rich fertilizer. Recommended: Urea 100 kg/acre",
       harvestTime: "September 2026"
     },
     {
       crops: "Wheat",
       estimatedYield: 4200,
       estimatedProfit: 38000,
       soilFertilityImprovement: "Mix farmyard manure 15 tons/acre for organic matter",
       harvestTime: "March 2026"
     }
   ]
   ```
5. Save the document

### Step 3: Farmer Reviews & Decides
- Advisory page automatically shows the recommendations
- Farmer can:
  - **Accept** → `farmerDecision = "accepted"`
  - **Reject** → `farmerDecision = "rejected"`
  - **Decide Later** → `farmerDecision = "pending"` (no change)

---

## Frontend Implementation

### Components Updated

#### 1. **firebase.ts**
Added Firestore initialization:
```typescript
import { getFirestore } from 'firebase/firestore';

export const firestore = getFirestore(app);
```

#### 2. **farmer-actions.ts**
New Firestore-based functions:

**`bookCropAdvisory(data: BookCropAdvisoryData)`**
- Creates a new advisory with `status='testing'` and empty suggestions
- Returns: `{ success: boolean, advisoryId: string }`

**`getCropAdvisories(farmerId: string)`**
- Fetches all advisories for a farmer
- Returns: `{ success: boolean, advisories: CropAdvisoryDoc[] }`

**`updateCropAdvisoryDecision(advisoryId: string, decision: 'accepted' | 'rejected' | 'pending')`**
- Updates the farmer's decision
- Returns: `{ success: boolean }`

**`getCropAdvisoryById(advisoryId: string)`**
- Fetches a single advisory by ID
- Returns: `{ success: boolean, advisory: CropAdvisoryDoc }`

#### 3. **advisory/page.tsx**
Updated UI with:
- **Book Advisory Form**: Collects land size, pin code, water availability, previous crop
- **Testing Status**: Shows "Soil testing in process..." when `status='testing'`
- **Recommendations Display**: Shows 2 suggestions with:
  - Crop name
  - Estimated yield
  - Estimated profit
  - Soil fertility plan
  - Harvest time
- **Decision Buttons**: Accept, Reject, Decide Later
- **Decision Status**: Shows farmer's choice once made

---

## Key Features

✅ **Read-Only AI Results**: System only reads and displays AI recommendations  
✅ **Manual Entry**: You add AI results directly in Firebase Console  
✅ **Real-time Updates**: UI reflects changes made in Firebase Console  
✅ **Farmer Decisions**: Track farmer's acceptance/rejection of recommendations  
✅ **Complete Metadata**: Stores farmer details, land info, and timestamps  

---

## How to Test

1. **As a Farmer:**
   - Login as a farmer
   - Go to "AI Crop Advisory" section
   - Click "Book Advisory"
   - Fill in the form with test data
   - Click "Submit"

2. **In Firebase Console:**
   - Go to Firestore Database
   - Find the new document in `cropAdvisories` collection
   - Edit the document:
     - Change `status` from "testing" to "completed"
     - Add 2-3 items to the `suggestions` array
   - Click "Save"

3. **Back in Frontend:**
   - Refresh the advisory page
   - You'll see the recommendations
   - Click Accept/Reject/Decide Later

---

## File Changes Summary

| File | Changes |
|------|---------|
| `src/lib/firebase.ts` | Added Firestore initialization |
| `src/lib/farmer-actions.ts` | Added 4 new Firestore functions + interfaces |
| `src/app/farmer/advisory/page.tsx` | Complete UI redesign for new workflow |

---

## Troubleshooting

**Advisory not showing after booking:**
- Check that you're logged in
- Verify the advisory was created in Firebase Console
- Try refreshing the page

**Changes in Firebase Console not showing:**
- Refresh the advisory page
- Check browser console for errors
- Verify Firestore security rules allow reads/writes for authenticated users

**No suggestions showing:**
- Make sure `status` is set to "completed"
- Ensure `suggestions` array has at least one item
- Check that all required fields are filled in each suggestion object

---

## Next Steps (Optional)

Once testing is complete, consider:
1. Adding analytics to track farmer decisions
2. Creating a dashboard to see all advisories across farmers
3. Implementing email notifications when recommendations are ready
4. Adding image uploads for soil samples
5. Creating a history/archive of past advisories

