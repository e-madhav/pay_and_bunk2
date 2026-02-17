// // // Import the functions you need from the SDKs you need
// // import { initializeApp } from "firebase/app";
// // // TODO: Add SDKs for Firebase products that you want to use
// // // https://firebase.google.com/docs/web/setup#available-libraries

// // // Your web app's Firebase configuration
// // const firebaseConfig = {
// //   apiKey: "AIzaSyB0lseiXRizjNaZ9KGCK6k0dNqUPmumqCA",
// //   authDomain: "farmfrenzy-40366.firebaseapp.com",
// //   projectId: "farmfrenzy-40366",
// //   storageBucket: "farmfrenzy-40366.firebasestorage.app",
// //   messagingSenderId: "463447551148",
// //   appId: "1:463447551148:web:5e6b6fe516a05f7cc30309"
// // };

// // // Initialize Firebase
// // const app = initializeApp(firebaseConfig);

// // lib/firebase.ts
// import { initializeApp, getApps, getApp } from "firebase/app";
// import { getAuth } from "firebase/auth";
// import { getFirestore } from "firebase/firestore";



// // Prevent re-initialization on hot reload
// const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// // 👇 THESE are what your page is trying to import
// export const auth = getAuth(app);
// export const db = getFirestore(app);

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB0lseiXRizjNaZ9KGCK6k0dNqUPmumqCA",
  authDomain: "farmfrenzy-40366.firebaseapp.com",
   databaseURL:
    'https://farmfrenzy-40366-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: "farmfrenzy-40366",
  storageBucket: "farmfrenzy-40366.firebasestorage.app",
  messagingSenderId: "463447551148",
  appId: "1:463447551148:web:5e6b6fe516a05f7cc30309",
};
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app); // ✅ Realtime Database (for bids)
export const firestore = getFirestore(app); // ✅ Firestore (for crop advisories)