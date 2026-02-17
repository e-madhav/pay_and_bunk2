# 🌾 FarmFrenzy - Farmer Module Visual Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     FarmFrenzy Frontend                          │
│                    (Next.js 16.1.6 + React)                     │
└─────────────────────────────────────────────────────────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
        ┌───────▼────────┐  ┌──▼──────────┐  ┌─▼──────────┐
        │  Authentication│  │   Farmer    │  │  Dealer    │
        │      Pages      │  │   Module    │  │  Module    │
        │                │  │             │  │            │
        │ • Signup       │  │ • Dashboard │  │ • Dashboard│
        │ • Login        │  │ • Bid Page  │  │ • (TBD)    │
        │ (+ Google)     │  │ • Advisory  │  │            │
        └────────────────┘  └─────────────┘  └────────────┘
                │                  │               │
                └──────────────────┼───────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │  Firebase Backend           │
                    │ (Auth + Firestore)          │
                    ├──────────────────────────────┤
                    │ Collections:                 │
                    │ • users                      │
                    │ • cropBiddings               │
                    │ • advisoryRequests           │
                    │ • advisoryResults            │
                    │ • advisoryDecisions          │
                    └──────────────────────────────┘
```

## Farmer Module Page Flow

```
┌─────────────────────────────────────────────────────────┐
│  Farmer Dashboard (/farmer/dashboard)                    │
│  ─────────────────────────────────────────────────────   │
│                                                          │
│  Welcome, farmer@example.com                            │
│  Choose an option below to get started                  │
│                                                          │
│  ┌──────────────────────┐  ┌──────────────────────┐   │
│  │ 🌾 Bid Your Crop     │  │ 🤖 AI Crop Advisory │   │
│  │                      │  │                      │   │
│  │ Create and manage    │  │ Get expert           │   │
│  │ crop bids. Set your  │  │ recommendations...   │   │
│  │ desired price range  │  │                      │   │
│  │                      │  │                      │   │
│  │ Manage Bids →        │  │ View Advisory →      │   │
│  └──────────────────────┘  └──────────────────────┘   │
│                                                          │
│                    [Sign Out]                           │
└─────────────────────────────────────────────────────────┘
         │                              │
         ├──────────────┬───────────────┘
         │              │
         ▼              ▼
    ┌─────────────┐  ┌──────────────┐
    │  BIDS PAGE  │  │ ADVISORY PAGE│
    └─────────────┘  └──────────────┘
```

## Feature 1: Bid Your Crop Flow

```
┌──────────────────────────────────────────────────────────┐
│              Bid Your Crop Page                          │
│            (/farmer/bids)                                │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────┐                                         │
│  │ + New Bid   │  [← Back to Dashboard]                 │
│  └─────────────┘                                         │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Form (Show when "New Bid" clicked)                 │ │
│  │ ────────────────────────────────────────────────   │ │
│  │ □ Crop Name:     [________________]                │ │
│  │ □ Quantity (kg): [________________]                │ │
│  │ □ Min Price:     [____] □ Max Price: [____]        │ │
│  │ (Location auto-filled from pinCode)                │ │
│  │                                                     │ │
│  │ [Create Bid] [Cancel]                              │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Bid List (Active Bids Only)                        │ │
│  │ ────────────────────────────────────────────────   │ │
│  │                                                     │ │
│  │ ┌──────────────────────────────────────────────┐  │ │
│  │ │ Wheat                        [Active]         │  │ │
│  │ │ ID: bid_1234567890_abc                       │  │ │
│  │ │                                              │  │ │
│  │ │ Quantity: 1000 kg     Min Price: ₹20        │  │ │
│  │ │ Max Price: ₹25        Location (PIN): 123456│  │ │
│  │ │                                              │  │ │
│  │ │ [Edit] [Delete]                              │  │ │
│  │ └──────────────────────────────────────────────┘  │ │
│  │                                                     │ │
│  │ (More bids below...)                               │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

## Feature 2: AI Crop Advisory Flow

```
┌──────────────────────────────────────────────────────────┐
│         AI-Based Crop Advisory Page                      │
│         (/farmer/advisory)                               │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────────────┐                            │
│  │ Book Advisory Service    │  [← Back to Dashboard]    │
│  └──────────────────────────┘                            │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Advisory Booking Form (Show when button clicked)  │ │
│  │ ────────────────────────────────────────────────   │ │
│  │ □ Land Size (acres):        [________________]    │ │
│  │ □ Water Availability:       [Low/Medium/High ▼]  │ │
│  │ □ Previous Crop:            [________________]    │ │
│  │                                                     │ │
│  │ [Book Advisory] [Cancel]                            │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Advisory List                                      │ │
│  │ ────────────────────────────────────────────────   │ │
│  │                                                     │ │
│  │ ┌──────────────────────────────────────────────┐  │ │
│  │ │ Land: 10 acres              [Soil Testing 🔬]│  │ │
│  │ │ Water: Medium   Prev Crop: Rice             │  │ │
│  │ │                                              │  │ │
│  │ │ Status:                                      │  │ │
│  │ │ 🔬 Soil testing in process...               │  │ │
│  │ │ (Results being compiled)                    │  │ │
│  │ └──────────────────────────────────────────────┘  │ │
│  │                                                     │ │
│  │ ┌──────────────────────────────────────────────┐  │ │
│  │ │ Land: 5 acres               [Results Ready ✓]│  │ │
│  │ │ Water: Low      Prev Crop: Wheat            │  │ │
│  │ │                                              │  │ │
│  │ │ Results:                                     │  │ │
│  │ │ Recommended Crops: Corn, Sugarcane, Millet │  │ │
│  │ │ Estimated Yield: 45 tons/hectare            │  │ │
│  │ │ Estimated Profit: ₹250,000                  │  │ │
│  │ │ Harvest Time: October 2024                  │  │ │
│  │ │ Soil Fertility Improvement: NPK +20%        │  │ │
│  │ │                                              │  │ │
│  │ │ [Accept] [Reject] [Decide Later]             │  │ │
│  │ └──────────────────────────────────────────────┘  │ │
│  │                                                     │ │
│  │ ┌──────────────────────────────────────────────┐  │ │
│  │ │ Land: 8 acres               [Completed ✓]   │  │ │
│  │ │ Water: High     Prev Crop: Rice             │  │ │
│  │ │                                              │  │ │
│  │ │ Your Decision: ✓ Accepted                   │  │ │
│  │ │ (Decision made on Jan 15, 2024)             │  │ │
│  │ └──────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

### Creating a Bid
```
Farmer Types Data
       │
       ▼
┌─────────────────────────┐
│  Client-Side Validation │
│  (Real-time feedback)   │
└────────────┬────────────┘
             │
             ▼ (if valid)
    ┌───────────────────┐
    │ Server Action     │
    │ createBid()       │
    └─────────┬─────────┘
              │
              ▼
    ┌────────────────────────┐
    │ Firebase Firestore     │
    │ cropBiddings collection│
    └────────────┬───────────┘
                 │
                 ▼
    ┌────────────────────────┐
    │ Document Created with: │
    │ • bidId               │
    │ • uid                 │
    │ • cropName            │
    │ • quantityKg          │
    │ • priceRangeMin/Max   │
    │ • pinCode             │
    │ • status: "active"    │
    │ • timestamps          │
    └────────────────────────┘
```

### Booking an Advisory
```
Farmer Books Service
       │
       ▼
┌─────────────────────────┐
│  Client-Side Validation │
└────────────┬────────────┘
             │
             ▼ (if valid)
    ┌──────────────────────┐
    │ Server Action        │
    │ bookAdvisory()       │
    └──────────┬───────────┘
               │
               ▼
    ┌─────────────────────────────────────┐
    │ Firebase Firestore                  │
    │ advisoryRequests collection         │
    └──────────────┬──────────────────────┘
                   │
                   ▼ (Status: testing)
         Shows "Soil testing in process"
                   │
        (Admin manually enters results)
                   │
                   ▼
    ┌─────────────────────────────────────┐
    │ advisoryResults collection          │
    │ (with matching advisoryId)          │
    └──────────────┬──────────────────────┘
                   │
                   ▼ (Results appear on UI)
         Shows advisory recommendations
                   │
                   ▼ (Farmer makes decision)
    ┌─────────────────────────────────────┐
    │ advisoryDecisions collection        │
    │ Stores: accept/reject/pending       │
    └─────────────────────────────────────┘
```

## Database Schema Overview

```
┌─────────────────────────────────────────────────────────┐
│                    FIRESTORE DATABASE                    │
└─────────────────────────────────────────────────────────┘

┌──────────────────┐
│     users        │
├──────────────────┤
│ uid (key)        │
│ email            │
│ username         │
│ pinCode          │
│ role             │
│ createdAt        │
└──────────────────┘
         ▲
         │ (created during signup)
         │

┌──────────────────────────┐
│    cropBiddings          │
├──────────────────────────┤
│ bidId (key)              │
│ uid (FK → users)         │
│ cropName                 │
│ quantityKg               │
│ priceRangeMin/Max        │
│ pinCode                  │
│ status (active/inactive) │
│ createdAt                │
│ updatedAt                │
└──────────────────────────┘
         ▲
         │ (farmers create)
         │

┌───────────────────────────────┐
│    advisoryRequests           │
├───────────────────────────────┤
│ advisoryId (key)              │
│ uid (FK → users)              │
│ landSizeAcres                 │
│ waterAvailability             │
│ previousCrop                  │
│ status (testing/completed)    │
│ createdAt                     │
│ updatedAt                     │
└───────────────────────────────┘
         ▲
         │ (farmers book)
         │

┌───────────────────────────────┐
│    advisoryResults            │
├───────────────────────────────┤
│ advisoryId (key, FK)          │
│ recommendedCrops (array)      │
│ estimatedYield                │
│ estimatedProfit               │
│ harvestTime                   │
│ soilFertilityImprovement      │
└───────────────────────────────┘
         ▲
         │ (MANUALLY ADDED)
         │

┌───────────────────────────────┐
│    advisoryDecisions          │
├───────────────────────────────┤
│ decisionId (key)              │
│ advisoryId (FK)               │
│ uid (FK → users)              │
│ decision (accept/reject/...)  │
│ decidedAt                     │
└───────────────────────────────┘
         ▲
         │ (farmers submit)
         │
```

## Authentication Flow

```
┌─────────────────────────────────────────────────────────┐
│                   SIGN UP FLOW                          │
└─────────────────────────────────────────────────────────┘

    Landing Page (/
              │
              ├─ Select Role: "Farmer"
              │
              ▼
    Signup Page (/auth/signup)
    ┌──────────────────────────┐
    │ Email:     [________]    │
    │ Username:  [________]    │
    │ PIN Code:  [________]    │
    │ Password:  [________]    │
    │ Confirm:   [________]    │
    │ [Sign Up]                │
    └──────────────┬───────────┘
                   │
                   ▼
    Firebase Auth
    (createUserWithEmailAndPassword)
                   │
                   ▼
    Firestore users collection
    (create user profile)
                   │
                   ▼
    Redirect to Farmer Dashboard (/farmer/dashboard)

┌─────────────────────────────────────────────────────────┐
│                   LOGIN FLOW                            │
└─────────────────────────────────────────────────────────┘

    Login Page (/auth/login)
    ┌──────────────────────────┐
    │ Email:     [________]    │
    │ Password:  [________]    │
    │ [Sign In]                │
    │ [or Sign In with Google] │
    └──────────────┬───────────┘
                   │
                   ▼
    Firebase Auth
    (signInWithEmailAndPassword or signInWithGoogle)
                   │
                   ▼
    Session established
                   │
                   ▼
    Redirect to Farmer Dashboard
```

## Component Hierarchy

```
App (Layout)
│
├── Landing Page (/)
│   └── Role Selection
│       ├── Farmer Button
│       ├── Dealer Button
│       └── Consumer Button
│
├── Auth Pages
│   ├── Signup (/auth/signup)
│   │   └── Registration Form
│   └── Login (/auth/login)
│       └── Login Form + Google OAuth
│
└── Farmer Module
    ├── Dashboard (/farmer/dashboard)
    │   ├── Welcome Header
    │   ├── Bid Your Crop Card → /farmer/bids
    │   └── AI Advisory Card → /farmer/advisory
    │
    ├── Bids Page (/farmer/bids)
    │   ├── Header (Back button)
    │   ├── Form (conditional)
    │   │   └── Bid Inputs + Validation
    │   └── Bids List
    │       └── Bid Cards (Edit/Delete)
    │
    └── Advisory Page (/farmer/advisory)
        ├── Header (Back button)
        ├── Book Form (conditional)
        │   └── Advisory Inputs + Validation
        └── Advisory List
            └── Advisory Cards
                ├── Status Display
                ├── Results Display (conditional)
                └── Decision Buttons (conditional)
```

## State Management Diagram

```
Bids Page Component State:
┌────────────────────────────────┐
│ user                           │
│ userProfile (from Firestore)   │
│ bids (array of Bid objects)    │
│ loading (boolean)              │
│ showForm (boolean)             │
│ editingId (string | null)      │
│ formData (object)              │
│ errors (object)                │
│ submitting (boolean)           │
└────────────────────────────────┘

Advisory Page Component State:
┌────────────────────────────────┐
│ user                           │
│ advisories (array)             │
│ advisoryResults (Record)       │
│ loading (boolean)              │
│ showBookForm (boolean)         │
│ selectedAdvisory (string)      │
│ formData (object)              │
│ errors (object)                │
│ submitting (boolean)           │
└────────────────────────────────┘
```

---

**Last Updated**: Current Session
**Visualization**: Architecture & Data Flow Overview
