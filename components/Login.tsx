import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';

import { auth, googleProvider } from '../services/firebase';
import { initializeUserData } from '../services/firestore';

interface LoginProps {
  onLogin: (name: string) => void;
}

const getAuthErrorMessage = (error: unknown) => {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return '이미 사용 중인 이메일입니다.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return '이메일 또는 비밀번호가 일치하지 않습니다.';
      case 'auth/weak-password':
        return '비밀번호는 6자 이상이어야 합니다.';
      case 'auth/popup-blocked':
        return '브라우저에서 로그인 팝업이 차단되었습니다. 리다이렉트 방식으로 다시 시도해 주세요.';
      case 'auth/unauthorized-domain':
        return 'Firebase Auth 허용 도메인에 현재 주소가 등록되어 있지 않습니다.';
      default:
        return error.message;
    }
  }

  return '알 수 없는 오류가 발생했습니다.';
};

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isSubmitting = isEmailLoading || isGoogleLoading;

  const handleEmailAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsEmailLoading(true);
    setError(null);

    try {
      if (isLoginMode) {
        const { user } = await signInWithEmailAndPassword(auth, email, password);
        localStorage.setItem('onboardingSeen', 'true');
        onLogin(user.displayName || 'Architect');
        return;
      }

      const trimmedName = name.trim();
      const { user } = await createUserWithEmailAndPassword(auth, email, password);

      await updateProfile(user, { displayName: trimmedName });
      await initializeUserData(user.uid, trimmedName, email);

      localStorage.setItem('onboardingSeen', 'true');
      onLogin(trimmedName);
    } catch (authError) {
      console.error(authError);
      setError(getAuthErrorMessage(authError));
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setError(null);

    try {
      localStorage.setItem('onboardingSeen', 'true');
      await signInWithPopup(auth, googleProvider);
    } catch (authError) {
      if (
        authError instanceof FirebaseError &&
        authError.code === 'auth/popup-blocked'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      console.error(authError);
      setError(`Google 로그인 실패: ${getAuthErrorMessage(authError)}`);
      setIsGoogleLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLoginMode((current) => !current);
    setError(null);
    setPassword('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-6">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-3xl w-full max-w-sm shadow-2xl relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-500 rounded-full mix-blend-multiply blur-3xl opacity-30" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500 rounded-full mix-blend-multiply blur-3xl opacity-30" />

        <div className="flex flex-col items-center mb-8 relative z-10">
          <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-6 shadow-lg">
            <Building2 size={36} className="text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">ArchiTutor</h1>
          <p className="text-blue-100 text-sm">건축사 시험 합격을 위한 AI 파트너</p>
        </div>

        <form className="space-y-4 relative z-10" onSubmit={handleEmailAuth}>
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-3 text-white text-xs flex gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!isLoginMode && (
            <div className="relative">
              <User className="absolute left-4 top-3.5 text-blue-200" size={20} />
              <input
                required
                type="text"
                placeholder="이름"
                autoComplete="name"
                className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-blue-100 outline-none focus:border-white/60"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-3.5 text-blue-200" size={20} />
            <input
              required
              type="email"
              placeholder="이메일"
              autoComplete="email"
              className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-blue-100 outline-none focus:border-white/60"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-blue-200" size={20} />
            <input
              required
              type="password"
              placeholder="비밀번호"
              autoComplete={isLoginMode ? 'current-password' : 'new-password'}
              className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-blue-100 outline-none focus:border-white/60"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-white text-blue-700 font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 disabled:opacity-70"
          >
            {isEmailLoading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <>
                <span>{isLoginMode ? '로그인' : '회원가입'}</span>
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-white/20" />
          <span className="px-4 text-xs text-blue-100">또는</span>
          <div className="flex-1 border-t border-white/20" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isSubmitting}
          className="w-full bg-white/90 py-3.5 rounded-xl text-gray-700 font-bold flex justify-center items-center gap-3 disabled:opacity-70"
        >
          {isGoogleLoading ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <>
              <img
                src="https://www.svgrepo.com/show/475656/google-color.svg"
                width={20}
                height={20}
                alt=""
              />
              <span>Google로 계속하기</span>
            </>
          )}
        </button>

        <div className="mt-8 text-center">
          <p className="text-blue-200 text-sm">
            {isLoginMode ? '처음이신가요?' : '이미 계정이 있으신가요?'}
            <button
              type="button"
              onClick={toggleMode}
              className="ml-2 text-white underline font-bold"
            >
              {isLoginMode ? '계정 만들기' : '로그인'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
