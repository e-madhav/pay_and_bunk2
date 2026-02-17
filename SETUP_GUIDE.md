# FarmFrenzy Authentication Implementation Guide

## Overview

The authentication system for FarmFrenzy has been successfully implemented with the following features:

✅ Email/Password Registration & Sign-In
✅ Google OAuth Sign-In
✅ Role-Based Landing Page (Farmer, Dealer, Consumer)
✅ User Profile Storage in Firestore
✅ Protected Dashboard Routes
✅ TypeScript Type Safety

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing page (role selection)
│   │   ├── auth/
│   │   │   ├── login/page.tsx         # Login page
│   │   │   └── signup/page.tsx        # Signup page
│   │   ├── farmer/
│   │   │   └── dashboard/page.tsx     # Farmer dashboard
│   │   ├── dealer/
│   │   │   └── dashboard/page.tsx     # Dealer dashboard
│   │   ├── consumer/
│   │   │   └── dashboard/page.tsx     # Consumer dashboard
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── lib/
│   │   ├── firebase.ts                # Firebase config (initialized)
│   │   ├── auth-actions.ts            # Server actions for auth
│   │   └── auth-client.ts             # Client-side auth utilities
├── tsconfig.json                       # (Updated with correct path aliases)
├── package.json
└── AUTHENTICATION.md                   # Detailed authentication docs
```

## Setup Instructions

### 1. Set Up Environment Variables

Create `.env.local` in the project root with your Firebase config:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
```

To get these values:
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Click "Project Settings" → "General"
4. Scroll to "Your apps" and copy the firebaseConfig values

### 2. Set Up Google OAuth

1. In [Firebase Console](https://console.firebase.google.com):
   - Go to Authentication → Sign-in method
   - Enable Google
   - Add authorized redirect URIs:
     - `http://localhost:3000` (development)
     - Your production domain

2. In [Google Cloud Console](https://console.cloud.google.com):
   - Create OAuth 2.0 credentials (Web application)
   - Add authorized origins and redirect URIs

### 3. Set Up Firestore

1. In Firebase Console:
   - Go to Firestore Database
   - Create a database in test mode (for development)
   - Create a collection named `users`

2. Set up security rules for production:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth.uid == userId;
       }
       match /farmerBids/{document=**} {
         allow read: if request.auth != null;
         allow write: if request.auth.uid == resource.data.uid;
       }
       match /dealerPurchases/{document=**} {
         allow read, write: if request.auth != null;
       }
       match /dealerProducts/{document=**} {
         allow read: if request.auth != null;
         allow write: if request.auth != null;
       }
       match /consumerOrders/{document=**} {
         allow read, write: if request.auth != null;
       }
       match /cropAdvisoryRequests/{document=**} {
         allow read, write: if request.auth != null;
       }
       match /futureCropAlerts/{document=**} {
         allow read: if request.auth != null;
       }
     }
   }
   ```

### 4. Run the Project

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## User Flow

1. **Landing Page** (`/`)
   - Select role: Farmer, Dealer, or Consumer
   - Role passed as query param to auth pages

2. **Sign-Up** (`/auth/signup?role=farmer|dealer|consumer`)
   - Email/password registration with validation
   - OR Sign up with Google
   - Collects: username, email, PIN code, password
   - Creates user in Firebase Auth + Firestore

3. **Sign-In** (`/auth/login?role=farmer|dealer|consumer`)
   - Email/password login with validation
   - OR Sign in with Google
   - Redirects to role-specific dashboard

4. **Dashboards**
   - `/farmer/dashboard` - Farmer options
   - `/dealer/dashboard` - Dealer options
   - `/consumer/dashboard` - Consumer options
   - Protected routes with auth state verification

## Firestore Database Schema

### `users` Collection

```typescript
{
  uid: string;              // Firebase Auth UID
  username: string;         // User-provided username
  email: string;            // Email address
  pinCode: string;          // 6-digit postal code
  createdAt: string;        // ISO timestamp
}
```

## File Descriptions

### [src/lib/firebase.ts](src/lib/firebase.ts)
Initializes Firebase app, auth, and Firestore. Exports:
- `auth` - Firebase Auth instance
- `db` - Firestore instance
- `googleProvider` - Google OAuth provider

### [src/lib/auth-actions.ts](src/lib/auth-actions.ts)
Server actions for authentication:
- `signupWithEmail()` - Register with email/password
- `loginWithEmail()` - Sign in with email/password
- `signOut()` - Sign out user
- `getUserProfile()` - Fetch user profile from Firestore

### [src/lib/auth-client.ts](src/lib/auth-client.ts)
Client-side auth utilities:
- `signInWithGoogle()` - Google OAuth sign-in
- `onAuthStateChanged()` - Observe auth state
- `getCurrentUser()` - Get current user

### [src/app/page.tsx](src/app/page.tsx)
Landing page with role selection. Routes to `/auth/signup?role=X` or `/auth/login?role=X`

### Auth Pages
- [src/app/auth/signup/page.tsx](src/app/auth/signup/page.tsx) - Registration form
- [src/app/auth/login/page.tsx](src/app/auth/login/page.tsx) - Login form

### Dashboard Pages
- [src/app/farmer/dashboard/page.tsx](src/app/farmer/dashboard/page.tsx)
- [src/app/dealer/dashboard/page.tsx](src/app/dealer/dashboard/page.tsx)
- [src/app/consumer/dashboard/page.tsx](src/app/consumer/dashboard/page.tsx)

## Features Implemented

### Email/Password Authentication
- Form validation (email format, password strength, PIN format)
- Error handling and user feedback
- Real-time validation feedback

### Google OAuth
- One-click sign-in/sign-up
- Auto-creates Firestore profile if new user
- Handles existing user detection

### User Management
- Unique username validation
- 6-digit PIN code for location services
- User profile persistence in Firestore
- Auto-logout on browser refresh

### Security
- Firebase Security Rules configured
- Protected routes with auth verification
- Server actions for sensitive operations
- No hardcoded secrets in code

## Testing the System

### 1. Test Sign-Up (Email)
```
1. Go to http://localhost:3000
2. Select "Farmer"
3. Click "Sign Up"
4. Fill in form:
   - Username: testfarmer
   - Email: farmer@test.com
   - PIN Code: 560001
   - Password: Test@123
5. Should redirect to /farmer/dashboard
```

### 2. Test Google Sign-In
```
1. Go to http://localhost:3000
2. Select "Dealer"
3. Click "Sign In"
4. Click "Google"
5. Complete Google auth flow
6. Should redirect to /dealer/dashboard
```

### 3. Test Protected Routes
```
1. Open http://localhost:3000/farmer/dashboard (without logging in)
2. Should redirect to /auth/login?role=farmer
```

## Next Steps

### Complete the User Features
- [ ] Farmer: Bid Your Crop
- [ ] Farmer: AI Crop Advisory
- [ ] Dealer: View Farmer Bids
- [ ] Dealer: Sell to Consumers
- [ ] Consumer: Browse Products

### Add Production Features
- [ ] Email verification on signup
- [ ] Password reset flow
- [ ] User profile editing
- [ ] Profile picture upload
- [ ] Phone number verification
- [ ] Rate limiting on auth endpoints
- [ ] Session management
- [ ] Account deletion

### Database Migrations
- [ ] Create remaining collections
- [ ] Set up indexes for queries
- [ ] Add validation rules

## Troubleshooting

### Firebase: "Invalid API Key"
- Ensure .env.local is set up with correct Firebase config
- Restart dev server after adding .env.local
- Verify API key is not restricted in Google Cloud Console

### Google Sign-In Not Working
- Confirm Google is enabled in Firebase Authentication
- Check authorized redirect URIs match your domain
- Verify Client ID in Google Cloud Console

### User Not Found After Sign-Up
- Check Firestore `users` collection in Firebase Console
- Verify user document was created with correct UID
- Check browser console for errors

### Module Import Errors
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `npm install`
- Verify tsconfig.json paths are correct

## Documentation

See [AUTHENTICATION.md](AUTHENTICATION.md) for detailed technical documentation.

## Tech Stack

- **Framework**: Next.js 16.1.6 with App Router
- **Language**: TypeScript
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth + Google OAuth
- **Styling**: Tailwind CSS
- **Runtime**: Node.js

## Project Standards

✅ All code uses TypeScript
✅ Server actions for sensitive operations
✅ Client-side rendering for interactive components
✅ Form validation on both frontend and backend
✅ Proper error handling and user feedback
✅ Security best practices
✅ Clean, readable code structure
