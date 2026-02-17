This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# FarmFrenzy – System Instructions for GitHub Copilot

You are generating code for a hackathon project called **FarmFrenzy**.

TECH STACK:
- Frontend: Next.js (App Router, React, TypeScript)
- Backend: Node.js using Next.js API routes
- Database: Firebase Firestore
- Authentication: Firebase Authentication (Google Sign-In)
- Styling: Tailwind CSS
- Port: 3000
- Single Next.js project (frontend + backend together)

IMPORTANT:
- firebase.ts and .env.local already exist and must be reused
- Do NOT reinitialize Firebase
- Do NOT change project architecture
- Follow this framework STRICTLY
- Do NOT invent new features or roles

--------------------------------------------------
AUTHENTICATION & USERS
--------------------------------------------------

Authentication:
- Google Sign-In
- Email is available from Google Auth

During signup, store the following in Firestore `users` collection:
- uid (from Firebase Auth)
- username
- email
- pinCode
- createdAt

ROLE HANDLING:
- Role is selected on the landing page
- Role is inferred from the route (/farmer, /dealer, /consumer)
- Do NOT ask user to select role during signup
- Do NOT store role redundantly unless explicitly required by route logic

--------------------------------------------------
FARMER FEATURES
--------------------------------------------------

Farmer Dashboard has ONLY two options:

1) Bid Your Crop
- Farmer can create a bid
- Farmer can edit a bid
- Fields:
  - cropType
  - quantityQuintal
  - priceMin
  - priceMax
  - pinCode (auto from user profile)
- Store in `farmerBids` collection
- Dealers can see ALL bids (no pin-code filtering)

2) AI-Based Crop Advisory
- Farmer clicks "Book AI Advisory Service"
- Farmer inputs:
  - landSizeAcres
  - waterAvailability (low | medium | high)
  - previousCrop
- After submit, show status:
  "Soil testing in process..."
- Store request in `cropAdvisoryRequests` with status = "testing"

AI RESULTS:
- AI results are manually entered later via Firebase Console
- System must READ these results, not generate them
- Each request contains TWO suggestions:
  - crops
  - estimatedYield
  - estimatedProfit
  - soilFertilityImprovement
  - harvestTime

Farmer decision:
- accepted | rejected | pending
- Store decision in same advisory document

If ACCEPTED:
- Create entry in `futureCropAlerts`
- Share alert ONLY with dealers whose pinCode matches farmer pinCode

--------------------------------------------------
DEALER FEATURES
--------------------------------------------------

Dealer Dashboard has two options:

1) Farmer Biddings
- Dealer sees ALL farmer bids
- Dealer can:
  - enter buying price
  - buy
- Store purchases in `dealerPurchases`
- Status after purchase = "delivered"

2) Sell to Consumers
- Dealer can sell ONLY crops he purchased
- Product fields:
  - cropType (auto from purchases)
  - pricePerKg
  - stockKg (must not exceed purchased quantity)
- Store in `dealerProducts`

--------------------------------------------------
CONSUMER FEATURES
--------------------------------------------------

Consumer Dashboard:
- View products from `dealerProducts`
- Search by crop name
- Add to cart
- Buy (mock checkout)

Store orders in `consumerOrders`

--------------------------------------------------
DATABASE COLLECTIONS (DO NOT CHANGE NAMES)
--------------------------------------------------

users
farmerBids
cropAdvisoryRequests
futureCropAlerts
dealerPurchases
dealerProducts
consumerOrders

--------------------------------------------------
GENERAL RULES
--------------------------------------------------

- Use TypeScript everywhere
- Use server actions or API routes for DB writes
- No hardcoded data
- No AI logic generation
- No payment gateway
- Mock delivery status where needed
- Clean, readable code
- Hackathon-optimized, not overengineered
