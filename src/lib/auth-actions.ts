import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { ref, set } from 'firebase/database';
import { auth, db } from './firebase';

export type UserRole = 'farmer' | 'dealer' | 'consumer';

/* ================= SIGNUP ================= */
export async function signupWithEmail({
  email,
  password,
  username,
  pinCode,
  role,
}: {
  email: string;
  password: string;
  username: string;
  pinCode: string;
  role: UserRole;
}) {
  try {
    console.log('Creating auth user...');

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const user = cred.user;

    console.log('Auth user created:', user.uid);
    console.log('Writing to Realtime DB...');

    const userData = {
      uid: user.uid,
      email: user.email,
      username,
      pinCode,
      role,
      createdAt: Date.now(),
    };

    // 🔥 Prevent infinite hang
    await Promise.race([
      Promise.all([
        // Store in role-specific collection
        set(ref(db, `${role}s/${user.uid}`), userData),
        // Store in global users collection for quick lookup by email
        set(ref(db, `users/${user.uid}`), userData),
      ]),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Realtime DB write timeout')), 5000)
      ),
    ]);

    console.log('Realtime DB write successful');

    return { success: true };
  } catch (err: unknown) {
    console.error('Signup failed:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Signup failed',
    };
  }
}

/* ================= LOGIN ================= */
export async function loginWithEmail({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  try {
    await signInWithEmailAndPassword(auth, email, password);
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Login failed',
    };
  }
}

/* ================= LOGOUT ================= */
/* ✅ Export name FIXED */
export async function signOut() {
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Logout failed',
    };
  }
}