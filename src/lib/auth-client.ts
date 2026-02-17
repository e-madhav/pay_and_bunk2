import {
  signInWithPopup,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  User,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase';

export async function signInWithGoogle() {
  try {
    // Enable persistence
    await setPersistence(auth, browserLocalPersistence);

    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Check if user exists in Firestore, if not create profile
    const userRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(userRef);

    if (!docSnap.exists()) {
      // Create new user profile
      await setDoc(userRef, {
        uid: user.uid,
        username: user.displayName || user.email?.split('@')[0] || 'User',
        email: user.email,
        pinCode: '', // User will need to set this later
        createdAt: new Date().toISOString(),
      });
    }

    return {
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      },
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to sign in with Google';
    return {
      success: false,
      error: errorMessage,
    };
  }
}

export function onAuthStateChanged(callback: (user: User | null) => void) {
  return firebaseOnAuthStateChanged(auth, callback);
}

export function getCurrentUser() {
  return auth.currentUser;
}
