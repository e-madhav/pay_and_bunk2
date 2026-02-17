# 🌾 Farmer Module - Quick Reference Guide

## Farmer Module Features Overview

### Feature 1: Bid Your Crop 🌾
**URL**: `http://localhost:3000/farmer/bids`

**What it does**:
- Create crop bids with price ranges
- Edit your existing bids
- Delete bids you no longer need
- View all your active bids

**How to use**:
1. Click "New Bid" button
2. Fill in crop details:
   - Crop Name: Name of the crop (e.g., "Wheat")
   - Quantity: How many kg you're offering
   - Min Price: Lowest price per kg in ₹
   - Max Price: Highest price per kg in ₹
3. Location is auto-filled from your profile PIN code
4. Click "Create Bid"
5. Your bid appears in the list below

**Available Actions**:
- **Edit**: Modify bid details
- **Delete**: Remove bid (soft deleted - can be recovered from database)

**Firestore Location**: `cropBiddings` collection

---

### Feature 2: AI-Based Crop Advisory 🤖
**URL**: `http://localhost:3000/farmer/advisory`

**What it does**:
- Book an advisory service for your farm
- Track advisory status
- View AI-generated recommendations
- Make decisions (Accept/Reject/Pending)

**How to use**:

#### Step 1: Book Advisory
1. Click "Book Advisory Service"
2. Fill in the form:
   - Land Size: Size of your farm in acres
   - Water Availability: Select Low/Medium/High
   - Previous Crop: What crop did you grow last?
3. Click "Book Advisory"
4. Advisory status shows "🔬 Soil testing in process..."

#### Step 2: Wait for Results
- Status stays at "Soil testing in process" while being evaluated
- Results are manually entered by the admin

#### Step 3: Review Results
Once results are entered, you'll see:
- **Recommended Crops**: Best crops for your farm
- **Estimated Yield**: Expected production
- **Estimated Profit**: Expected income
- **Harvest Time**: When to harvest
- **Soil Fertility Improvement**: Soil quality enhancement

#### Step 4: Make Decision
Click one of:
- **Accept**: You'll follow the recommendation
- **Reject**: You won't follow it
- **Decide Later**: You'll decide after thinking about it

**Firestore Locations**:
- Requests: `advisoryRequests` collection
- Results: `advisoryResults` collection (manually added)
- Decisions: `advisoryDecisions` collection

---

## Database Collections Explained

### 1. cropBiddings
Stores all crop bids from farmers.

**Fields**:
```
{
  bidId: "unique-id",
  uid: "farmer-user-id",
  cropName: "Wheat",
  quantityKg: 1000,
  priceRangeMin: 20,
  priceRangeMax: 25,
  pinCode: "123456",
  status: "active" or "inactive",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 2. advisoryRequests
Stores all advisory booking requests.

**Fields**:
```
{
  uid: "farmer-user-id",
  landSizeAcres: 10,
  waterAvailability: "medium",
  previousCrop: "Rice",
  status: "testing" or "completed",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 3. advisoryResults
Contains AI-generated recommendations (manually added).

**Fields**:
```
{
  advisoryId: "advisory-id-from-request",
  recommendedCrops: ["Wheat", "Corn"],
  estimatedYield: "45 tons/hectare",
  estimatedProfit: "₹250,000",
  harvestTime: "October 2024",
  soilFertilityImprovement: "NPK +20%"
}
```

### 4. advisoryDecisions
Stores farmer's decisions on advisory recommendations.

**Fields**:
```
{
  advisoryId: "advisory-id",
  uid: "farmer-user-id",
  decision: "accepted" or "rejected" or "pending",
  decidedAt: timestamp
}
```

---

## Manual Setup in Firebase Console

### Adding Advisory Results (for testing)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to **Firestore Database**
4. Click **+ Add collection** (if advisoryResults doesn't exist)
5. Create collection name: `advisoryResults`
6. Click **+ Add document**
7. Set document ID: Use the same ID from `advisoryRequests`
8. Add these fields:
   - `advisoryId`: (string) - Must match the request ID
   - `recommendedCrops`: (array) - Add strings like "Wheat", "Rice"
   - `estimatedYield`: (string) - e.g., "45 tons/hectare"
   - `estimatedProfit`: (string) - e.g., "₹250,000"
   - `harvestTime`: (string) - e.g., "October 2024"
   - `soilFertilityImprovement`: (string) - e.g., "NPK ratio +20%"
9. Click **Save**

### Example Data

**Advisory Request** (auto-created when farmer books):
```json
{
  "uid": "farmer-uid-123",
  "landSizeAcres": 10,
  "waterAvailability": "medium",
  "previousCrop": "Rice",
  "status": "testing",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

**Advisory Result** (manually add):
```json
{
  "advisoryId": "adv_1234567890_abc",
  "recommendedCrops": ["Wheat", "Corn", "Sugarcane"],
  "estimatedYield": "45 tons/hectare",
  "estimatedProfit": "₹250,000",
  "harvestTime": "October 2024",
  "soilFertilityImprovement": "NPK ratio improvement of 20%"
}
```

---

## Navigation

From Farmer Dashboard, you can access:
- **🌾 Bid Your Crop** → `/farmer/bids`
- **🤖 AI Crop Advisory** → `/farmer/advisory`

Click on each card to access the feature.

Back buttons are available on each page to return to dashboard.

---

## Troubleshooting

### Problem: "Page not found" when clicking cards
**Solution**: Make sure your Next.js development server is running:
```bash
npm run dev
```

### Problem: Bids not appearing in list
**Solution**: 
1. Check that you're logged in as a farmer
2. Verify the bid was created (check Firestore console)
3. Try refreshing the page
4. Check browser console for errors

### Problem: Advisory results not showing
**Solution**:
1. Book an advisory first
2. Go to Firebase console
3. Create a document in `advisoryResults` collection
4. Use the same ID as your advisory request
5. Refresh the page to see results

### Problem: Can't submit decision
**Solution**:
1. Make sure advisory results are showing first
2. Wait for "Soil testing in process" to change
3. Try refreshing the page
4. Check browser console for errors

---

## Key File Locations

**Pages**:
- Dashboard: `src/app/farmer/dashboard/page.tsx`
- Bids: `src/app/farmer/bids/page.tsx`
- Advisory: `src/app/farmer/advisory/page.tsx`

**Server Actions**:
- `src/lib/farmer-actions.ts`

**Authentication**:
- `src/lib/auth-actions.ts` - Server-side auth
- `src/lib/auth-client.ts` - Client-side auth
- `src/lib/firebase.ts` - Firebase config

---

## Form Validation Rules

### Bid Your Crop Form:
- ✅ Crop Name: Required (non-empty)
- ✅ Quantity: Must be > 0
- ✅ Min Price: Must be ≥ 0
- ✅ Max Price: Must be ≥ 0
- ✅ Max Price must be ≥ Min Price

### Advisory Booking Form:
- ✅ Land Size: Must be > 0
- ✅ Water Availability: Required (select from dropdown)
- ✅ Previous Crop: Required (non-empty)

---

## API/Server Actions Available

All server actions are in `src/lib/farmer-actions.ts`:

### Bid Operations:
```typescript
createBid(data)          // Create new bid
updateBid(data)          // Update existing bid
getFarmerBids(uid)       // Get all farmer's bids
deleteBid(bidId)         // Delete (soft) a bid
```

### Advisory Operations:
```typescript
bookAdvisory(data)              // Book advisory service
getAdvisoryRequests(uid)        // Get all advisories
submitAdvisoryDecision(data)    // Submit decision
getAdvisoryWithDecision(id)     // Get decision for advisory
```

---

## Environment Variables Needed

Create `.env.local` in project root:
```
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

---

## Testing Checklist

- [ ] Create a bid and verify it appears in list
- [ ] Edit a bid and verify changes save
- [ ] Delete a bid and verify it disappears
- [ ] Book an advisory and see "Soil testing in process"
- [ ] Manually add advisory results in Firebase
- [ ] See results appear on advisory page
- [ ] Submit Accept decision
- [ ] Verify decision saved in Firestore

---

**Last Updated**: Current Session
**Status**: ✅ Ready for Use
