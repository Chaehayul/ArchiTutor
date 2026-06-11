// authService.ts
import { 
  auth, 
  googleProvider, 
  emailLogin, 
  emailSignUp 
} from "./firebase";

import { signInWithPopup, updateProfile } from "firebase/auth";

// ⭐ 이메일 로그인
export const loginWithEmail = (email: string, password: string) => {
  return emailLogin(email, password);
};

// ⭐ 이메일 회원가입 (🔥 이름 저장 기능 추가됨)
export const signUpWithEmail = async (email: string, password: string, name: string) => {
  // 1) Firebase Auth 계정 생성
  const userCredential = await emailSignUp(email, password);
  const user = userCredential.user;

  // 2) 🔥 displayName 저장 (회원가입에서 입력한 이름)
  await updateProfile(user, {
    displayName: name
  });

  return user;
};

// ⭐ 구글 로그인
export const googleSignIn = () => {
  return signInWithPopup(auth, googleProvider);
};
