# FarmFrenzy Authentication System

## Overview

This authentication system provides email/password and Google Sign-In functionality for FarmFrenzy's three user roles: **Farmer**, **Dealer**, and **Consumer**.

## Features

✅ Email/Password Sign-Up & Sign-In  
✅ Google OAuth Sign-In  
✅ Role-Based Redirect (farmer/dealer/consumer)  
✅ User Profile Storage in Firestore  
✅ Protected Dashboard Routes  
✅ Session Persistence  

## User Flow

### 1. Landing Page (`/`)
- User selects their role: Farmer, Dealer, or Consumer
- Role is passed as a query parameter to auth pages

### 2. Authentication Pages

#### Sign-Up (`/auth/signup?role=farmer|dealer|consumer`)
Collects:
- **Username** (min 3 characters)
- **Email** (validated)
- **PIN Code** (6 digits - used for location-based features)
- **Password** (min 6 characters, must match confirmation)

Option to sign up with Google (auto-creates profile if new)

#### Sign-In (`/auth/login?role=farmer|dealer|consumer`)
Collects:
- **Email**
- **Password**

Option to sign in with Google

### 3. Post-Authentication
After successful sign-in/sign-up:
- User is redirected to their role-based dashboard
  - Farmer → `/farmer/dashboard`
  - Dealer → `/dealer/dashboard`
  - Consumer → `/consumer/dashboard`

## File Structure

```
src/
├── app/
│   ├── page.tsx                          # Landing page (role selection)
│   ├── auth/
│   │   ├── login/page.tsx               # Login page
│   │   └── signup/page.tsx              # Signup page
│   ├── farmer/
│   │   └── dashboard/page.tsx           # Farmer dashboard
│   ├── dealer/
│   │   └── dashboard/page.tsx           # Dealer dashboard
│   ├── consumer/
│   │   └── dashboard/page.tsx           # Consumer dashboard
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   ├── firebase.ts                      # Firebase config (existing)
│   ├── auth-actions.ts                  # Server actions for authentication
│   ├── auth-client.ts                   # Client-side auth utilities
│   └── firebase.ts
└── middleware.ts                         # Route protection middleware

```

## Database Structure

### Firestore `users` Collection

```typescript
{
  uid: string;                 // From Firebase Auth
  username: string;            // User-provided username
  email: string;               // User email
  pinCode: string;             // 6-digit postal code
  createdAt: string;           // ISO timestamp
}
```

## API & Server Actions

### `src/lib/auth-actions.ts`

#### `signupWithEmail(data: SignupData)`
Creates a new user account and stores profile in Firestore.

```typescript
const result = await signupWithEmail({
  email: 'user@example.com',
  password: 'secure123',
  username: 'farmername',
  pinCode: '560001'
});
```

#### `loginWithEmail(data: LoginData)`
Signs in an existing user.

```typescript
const result = await loginWithEmail({
  email: 'user@example.com',
  password: 'secure123'
});
```

#### `signOut()`
Signs out the current user.

#### `getUserProfile(uid: string)`
Retrieves the user profile from Firestore.

### `src/lib/auth-client.ts`

#### `signInWithGoogle()`
Signs in or signs up using Google OAuth. Automatically creates a Firestore profile for new users.

#### `onAuthStateChanged(callback: (user: User | null) => void)`
Observes authentication state changes.

#### `getCurrentUser()`
Returns the current authenticated user or null.

## Configuration

### Environment Variables (`.env.local`)

Required Firebase environment variables (already configured):
```
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create or select your project
3. Enable the Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:3000` (development)
   - Your production domain
6. Copy the Client ID and add to Firebase Console:
   - Firebase → Authentication → Sign-in method → Google

## Security Notes

⚠️ **For Production:**

1. **Enable Firebase Security Rules:**
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth.uid == userId;
       }
     }
   }
   ```

2. **Use Environment Variables:** Keep Firebase config in `.env.local`

3. **Enable Password Requirements:**
   - Minimum 6 characters (can be increased)
   - Consider enforcing stronger passwords

4. **Enable Email Verification:** Add email verification flow in production

5. **Rate Limiting:** Implement rate limiting on auth endpoints to prevent brute force

6. **HTTPS Only:** Ensure all auth flows use HTTPS in production

## Testing the Flow

### Test Sign-Up
1. Navigate to `http://localhost:3000`
2. Select a role (e.g., Farmer)
3. Click "Sign Up"
4. Fill in form with:
   - Username: `testuser`
   - Email: `test@example.com`
   - PIN Code: `560001`
   - Password: `Test123456`
5. Should redirect to `/farmer/dashboard`

### Test Google Sign-In
1. On any auth page, click "Google" button
2. Complete Google auth flow
3. Should auto-create profile and redirect to dashboard

### Test Sign-In
1. Navigate to `http://localhost:3000`
2. Select a role
3. Click "Sign In"
4. Enter credentials from sign-up
5. Should redirect to dashboard

### Test Protected Routes
1. Try accessing `/farmer/dashboard` without signing in
2. Should redirect to login page

## Common Issues & Solutions

### Issue: "User not found" error
**Solution:** Ensure user was created during sign-up. Check Firestore console.

### Issue: Google sign-in not working
**Solution:** Verify Google OAuth credentials in Firebase Console and Cloud Console.

### Issue: Redirect loop between login and dashboard
**Solution:** Check Firebase auth state is properly initialized. Clear browser cache.

### Issue: PIN Code validation failing
**Solution:** Ensure PIN Code is exactly 6 digits. No letters or special characters.

## Next Steps

Once authentication is working:

1. **Implement Farmer Features:**
   - Bid Your Crop
   - AI Crop Advisory

2. **Implement Dealer Features:**
   - Farmer Biddings
   - Sell to Consumers

3. **Implement Consumer Features:**
   - Browse Products
   - Add to Cart
   - Checkout

4. **Add Email Verification** for production

5. **Implement Password Reset** functionality

## Support

For issues or questions:
- Check Firebase console for auth errors
- Review browser console for client-side errors
- Check Firestore for user data creation
