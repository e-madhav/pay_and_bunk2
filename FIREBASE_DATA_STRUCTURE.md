# Firebase Realtime Database Structure

## Overview
All data is stored in Firebase Realtime Database with the following structure:

## User Data Organization by Role

```
├── users/
│   └── {uid}/
│       ├── uid: string
│       ├── email: string
│       ├── username: string
│       ├── pinCode: string
│       ├── role: 'farmer' | 'dealer' | 'consumer'
│       └── createdAt: number (timestamp)
│
├── farmers/
│   └── {uid}/
│       ├── uid: string
│       ├── email: string
│       ├── username: string
│       ├── pinCode: string
│       ├── role: 'farmer'
│       ├── createdAt: number
│       ├── bids/
│       │   └── {bidId}/
│       │       ├── bidId: string
│       │       ├── uid: string
│       │       ├── cropName: string
│       │       ├── quantityKg: number
│       │       ├── priceRangeMin: number
│       │       ├── priceRangeMax: number
│       │       ├── pinCode: string
│       │       ├── createdAt: number
│       │       ├── updatedAt: number
│       │       └── status: 'active' | 'inactive'
│       │
│       └── advisories/
│           └── {advisoryId}/
│               ├── advisoryId: string
│               ├── uid: string
│               ├── landSizeAcres: number
│               ├── waterAvailability: 'low' | 'medium' | 'high'
│               ├── previousCrop: string
│               ├── createdAt: number
│               ├── status: 'testing' | 'ready' | 'completed'
│               ├── decision: 'accepted' | 'rejected' | 'pending'
│               └── decisionSubmittedAt: number (optional)
│
├── dealers/
│   └── {uid}/
│       ├── uid: string
│       ├── email: string
│       ├── username: string
│       ├── pinCode: string
│       ├── role: 'dealer'
│       └── createdAt: number
│
├── consumers/
│   └── {uid}/
│       ├── uid: string
│       ├── email: string
│       ├── username: string
│       ├── pinCode: string
│       ├── role: 'consumer'
│       └── createdAt: number
│
├── bids/ (Global Bids Index for cross-farmer access)
│   └── {bidId}/
│       ├── bidId: string
│       ├── uid: string (farmer's uid)
│       ├── cropName: string
│       ├── quantityKg: number
│       ├── priceRangeMin: number
│       ├── priceRangeMax: number
│       ├── pinCode: string
│       ├── createdAt: number
│       ├── updatedAt: number
│       └── status: 'active' | 'inactive'
│
├── advisories/ (Global Advisories Index)
│   └── {advisoryId}/
│       ├── advisoryId: string
│       ├── uid: string (farmer's uid)
│       ├── landSizeAcres: number
│       ├── waterAvailability: 'low' | 'medium' | 'high'
│       ├── previousCrop: string
│       ├── createdAt: number
│       ├── status: 'testing' | 'ready' | 'completed'
│       ├── decision: 'accepted' | 'rejected' | 'pending'
│       └── decisionSubmittedAt: number (optional)
│
├── advisoryDecisions/ (Advisory Decision History)
│   └── {advisoryId}/
│       ├── advisoryRequestId: string
│       ├── uid: string (farmer's uid)
│       ├── decision: 'accepted' | 'rejected' | 'pending'
│       └── submittedAt: number
│
└── advisoryResults/ (AI Generated Results)
    └── {advisoryId}/
        ├── crops: string[]
        ├── estimatedYield: number
        ├── estimatedProfit: number
        ├── soilFertilityImprovement: string
        └── harvestTime: string
```

## Key Features

### User Storage
- **Global `users/` path**: Quick lookup by user ID regardless of role
- **Role-specific paths**: 
  - `farmers/{uid}` - All farmer users
  - `dealers/{uid}` - All dealer users
  - `consumers/{uid}` - All consumer users

### Farmer Data
- **Personal bids**: Stored in `farmers/{uid}/bids/`
- **Shared index**: Also in `bids/` for discovery by dealers/consumers
- **Advisory requests**: Stored in `farmers/{uid}/advisories/`
- **Shared index**: Also in `advisories/` for admin/system access

### Data Consistency
- Bids and advisories are stored in TWO places:
  1. **User-specific**: For the farmer's personal access
  2. **Global index**: For system-wide searches and other roles to access

## Functions Updated

### farmer-actions.ts
- `createBid(data)` - Creates bid in both user and global paths
- `updateBid(data)` - Updates bid in both locations
- `getFarmerBids(uid)` - Fetches from `farmers/{uid}/bids`
- `deleteBid(uid, bidId)` - Marks as inactive in both paths
- `bookAdvisory(data)` - Creates advisory in both paths
- `getAdvisoryRequests(uid)` - Fetches from `farmers/{uid}/advisories`
- `submitAdvisoryDecision(data)` - Updates decision in all relevant paths
- `getAdvisoryWithDecision(advisoryId)` - Fetches from global paths

### auth-actions.ts
- `signupWithEmail()` - Now stores in BOTH role-specific and global `users/` paths

## Benefits of This Structure
✅ Fast role-based user lookup
✅ Easy filtering by role
✅ Scalable for cross-role features
✅ Maintains data consistency across paths
✅ Allows farmers to manage their own data
✅ Enables system-wide searches via global indices
