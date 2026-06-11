// firebase.ts
import { initializeApp } from "firebase/app";
import { 
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA8CrwLe5gNvahhbSngaXOAgVddKsL_b5k",
  authDomain: "architutor-36333.firebaseapp.com",
  projectId: "architutor-36333",
  storageBucket: "architutor-36333.appspot.com",
  messagingSenderId: "358765710832",
  appId: "1:358765710832:web:9145c634661cb036812135"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth & DB
export const auth = getAuth(app);
export const db = getFirestore(app);

// ⭐ Google 로그인 Provider
export const googleProvider = new GoogleAuthProvider();

// ⭐ 이메일 로그인
export const emailLogin = (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password);
};

// ⭐ 이메일 회원가입
export const emailSignUp = (email: string, password: string) => {
  return createUserWithEmailAndPassword(auth, email, password);
};
