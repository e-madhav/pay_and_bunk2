# Crop Advisory - Firebase Console Guide

## Quick Start: Adding AI Recommendations

### Location in Firebase Console
```
Firebase Console 
  → farmfrenzy-40366 project
    → Firestore Database
      → Collections
        → cropAdvisories
          → [Select your advisory document]
```

---

## Adding Recommendations to an Advisory

### Step 1: Navigate to the Document
1. Open [Firebase Console](https://console.firebase.google.com)
2. Select `farmfrenzy-40366` project
3. Go to **Firestore Database** (left sidebar)
4. Click on `cropAdvisories` collection
5. Select a document with `status: "testing"`

### Step 2: Update Status
1. Click the document
2. Find the `status` field
3. Click "Edit" (pencil icon)
4. Change from `"testing"` to `"completed"`
5. Click the checkmark to save

### Step 3: Add Suggestions
1. Find the `suggestions` field (currently an empty array)
2. Click "Edit Array" (or expand the array)
3. Add first suggestion:
   - Click "Add element"
   - Fill in the object:
     ```javascript
     {
       "crops": "Rice",
       "estimatedYield": 5500,
       "estimatedProfit": 45000,
       "soilFertilityImprovement": "Add nitrogen-rich fertilizer. Recommended: Urea 100 kg/acre in 2 splits",
       "harvestTime": "September 2026"
     }
     ```

4. Add second suggestion:
   - Click "Add element"
   - Fill in:
     ```javascript
     {
       "crops": "Wheat",
       "estimatedYield": 4200,
       "estimatedProfit": 38000,
       "soilFertilityImprovement": "Mix farmyard manure 15 tons/acre for organic matter. Apply boron 2 kg/acre",
       "harvestTime": "March 2026"
     }
     ```

5. Click "Save" at the bottom

---

## Example Data Templates

### Suggestion 1: High-Return Crop
```javascript
{
  "crops": "Cotton",
  "estimatedYield": 18,
  "estimatedProfit": 75000,
  "soilFertilityImprovement": "Apply 20-24 tons/hectare of farmyard manure. Add zinc sulfate 25 kg/hectare",
  "harvestTime": "November 2026"
}
```

### Suggestion 2: Sustainable Option
```javascript
{
  "crops": "Pulses (Pigeon Pea)",
  "estimatedYield": 2000,
  "estimatedProfit": 32000,
  "soilFertilityImprovement": "Nitrogen-fixing crop - improves soil naturally. Add phosphate 100 kg/acre",
  "harvestTime": "December 2026"
}
```

### Suggestion 3: Water-Conservative
```javascript
{
  "crops": "Millets",
  "estimatedYield": 3500,
  "estimatedProfit": 28000,
  "soilFertilityImprovement": "Drought-resistant. Apply green manure 2 months before plantation",
  "harvestTime": "October 2026"
}
```

---

## Field Descriptions

| Field | Type | Example | Notes |
|-------|------|---------|-------|
| `crops` | string | "Rice" | Crop name |
| `estimatedYield` | number | 5500 | Yield in kg per acre |
| `estimatedProfit` | number | 45000 | Profit in ₹ (Indian Rupees) |
| `soilFertilityImprovement` | string | "Add Urea..." | Soil preparation & fertilizer plan |
| `harvestTime` | string | "September 2026" | Expected harvest month/year |

---

## Frontend Result

After you add the suggestions and refresh the page, farmers will see:

```
ADVISORY CARD
├─ STATUS: "Testing Complete" ✓
├─ SUGGESTED CROPS
│  ├─ Crop 1: Rice
│  │  ├─ Estimated Yield: 5500 kg
│  │  ├─ Estimated Profit: ₹45,000
│  │  └─ Soil Plan: Add nitrogen-rich fertilizer...
│  │
│  └─ Crop 2: Wheat
│     ├─ Estimated Yield: 4200 kg
│     ├─ Estimated Profit: ₹38,000
│     └─ Soil Plan: Mix farmyard manure...
│
└─ FARMER DECISIONS
   ├─ [Accept] Button
   ├─ [Reject] Button
   └─ [Decide Later] Button
```

---

## Common Mistakes to Avoid

❌ **DON'T forget to change status to "completed"**
- Showing the "Soil testing in process" message instead of recommendations

❌ **DON'T leave suggestions array empty after changing status**
- Farmers will see "Complete" but no crops to review

❌ **DON'T use strings for numbers**
- `"estimatedYield": "5500"` ❌ WRONG
- `"estimatedYield": 5500` ✓ CORRECT

❌ **DON'T forget closing braces/brackets**
- Firebase editor will show validation errors

---

## Verified Example (Copy & Paste Ready)

#### Rice + Wheat Recommendation
```javascript
// Add to suggestions array:

// Suggestion 1:
{
  "crops": "Rice",
  "estimatedYield": 5500,
  "estimatedProfit": 45000,
  "soilFertilityImprovement": "Apply Urea 100 kg/acre in 2 splits. Add potash 40 kg/acre for grain quality",
  "harvestTime": "September 2026"
}

// Suggestion 2:
{
  "crops": "Wheat",
  "estimatedYield": 4200,
  "estimatedProfit": 38000,
  "soilFertilityImprovement": "Mix FYM 15 tons/acre. Apply Urea 120 kg/acre in 3 splits",
  "harvestTime": "March 2026"
}
```

---

## Keyboard Shortcuts in Firebase Console

| Action | Shortcut |
|--------|----------|
| Save | Ctrl+S / Cmd+S |
| Cancel | Esc |
| Delete field | Delete key |

---

## If Something Goes Wrong

1. **Can't see the document?**
   - Refresh Firestore page (F5)
   - Check the `status` field - it should be "testing"

2. **Data not showing on frontend?**
   - Wait 5 seconds and refresh the advisory page
   - Check browser console for errors (F12)

3. **Invalid data error?**
   - Hover over the red warning icon
   - Check number fields don't have quotes: `5500` not `"5500"`

4. **Lost all suggestions?**
   - Click "Undo" in Firebase Console (Ctrl+Z)
   - Or manually re-add them

---

## Next Year: Automating This Process

Once you're comfortable with the manual process, consider:
- Creating a Firebase Cloud Function to auto-generate recommendations
- Building an admin dashboard for bulk adding recommendations
- Implementing ML model predictions directly in the app

