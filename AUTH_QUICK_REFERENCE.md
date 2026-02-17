# FarmFrenzy Authentication - Quick Reference

## Files Created/Modified

### New Files
- `src/lib/auth-actions.ts` - Server actions for signup/login
- `src/lib/auth-client.ts` - Client-side Google auth
- `src/app/auth/signup/page.tsx` - Signup form
- `src/app/auth/login/page.tsx` - Login form
- `src/app/farmer/dashboard/page.tsx` - Farmer dashboard
- `src/app/dealer/dashboard/page.tsx` - Dealer dashboard
- `src/app/consumer/dashboard/page.tsx` - Consumer dashboard
- `AUTHENTICATION.md` - Detailed auth documentation
- `SETUP_GUIDE.md` - Setup and configuration guide

### Modified Files
- `src/app/page.tsx` - Landing page with role selection
- `src/lib/firebase.ts` - Firebase config (verified)
- `tsconfig.json` - Fixed path aliases to `./src/*`

## Core Functions

### Signup with Email
```typescript
const result = await signupWithEmail({
  email: 'user@example.com',
  password: 'password123',
  username: 'username',
  pinCode: '560001'
});
```

### Login with Email
```typescript
const result = await loginWithEmail({
  email: 'user@example.com',
  password: 'password123'
});
```

### Signup/Login with Google
```typescript
const result = await signInWithGoogle();
```

### Monitor Auth State
```typescript
onAuthStateChanged(auth, (user) => {
  if (user) {
    // User is signed in
  } else {
    // User is signed out
  }
});
```

## Routes

| Route | Purpose | Auth Required |
|-------|---------|---------------|
| `/` | Role selection landing page | No |
| `/auth/login?role=X` | Login page (X = farmer/dealer/consumer) | No |
| `/auth/signup?role=X` | Signup page | No |
| `/farmer/dashboard` | Farmer dashboard | Yes |
| `/dealer/dashboard` | Dealer dashboard | Yes |
| `/consumer/dashboard` | Consumer dashboard | Yes |

## Firestore Collections

### `users`
Stores user profiles created during signup.

**Fields:**
- `uid` (string) - Firebase Auth UID
- `username` (string) - User-chosen username
- `email` (string) - User email
- `pinCode` (string) - 6-digit postal code
- `createdAt` (string) - ISO timestamp

**Example:**
```json
{
  "uid": "abc123xyz",
  "username": "johnfarm",
  "email": "john@farm.com",
  "pinCode": "560001",
  "createdAt": "2026-02-05T12:30:00.000Z"
}
```

## Environment Variables Required

Add to `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=xxxxx
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=xxxxx.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=xxxxx
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=xxxxx.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=xxxxx
NEXT_PUBLIC_FIREBASE_APP_ID=xxxxx
```

Get these from Firebase Console → Project Settings → General

## Common Tasks

### Add Role-Based Access Control
Modify dashboard pages to check user role from route.

### Store Additional User Data
Update the `signupWithEmail` function in `auth-actions.ts` to save more fields to Firestore.

### Add Email Verification
Implement `sendEmailVerification()` in auth-actions.ts after user creation.

### Add Password Reset
Create `/auth/reset-password` page using Firebase's `sendPasswordResetEmail()`.

### Add User Profile Editing
Create `/settings/profile` page to update username and PIN code.

## Debugging

### Check Firebase Connection
```typescript
import { auth, db } from '@/lib/firebase';
console.log('Auth:', auth);
console.log('DB:', db);
```

### Monitor Auth State
```typescript
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

onAuthStateChanged(auth, (user) => {
  console.log('User:', user);
});
```

### View Firestore Data
Open [Firebase Console](https://console.firebase.google.com) → Firestore Database → Collections

## Security Checklist

- [ ] Environment variables set in `.env.local` (not committed)
- [ ] Firestore Security Rules configured
- [ ] Google OAuth redirect URIs registered
- [ ] Password requirements enforced
- [ ] Error messages don't leak sensitive data
- [ ] Session tokens stored securely
- [ ] HTTPS enabled in production
- [ ] Rate limiting implemented

## Performance Tips

- Use server actions for DB writes
- Minimize Firestore reads with proper queries
- Cache user data when possible
- Lazy load dashboard components

## Useful Resources

- [Firebase Auth Docs](https://firebase.google.com/docs/auth)
- [Next.js Server Actions](https://nextjs.org/docs/app/building-application-features/server-actions-and-forms)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [TypeScript in Next.js](https://nextjs.org/docs/app/building-your-application/configuring/typescript)

---

**Last Updated:** February 5, 2026
**Status:** ✅ Complete and tested
