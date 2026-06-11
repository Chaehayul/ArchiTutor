import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

import Login from './components/Login';
import Dashboard from './components/Dashboard';
import BottomNav from './components/BottomNav';
import Materials from './components/Materials';
import Plan from './components/Plan';
import Analysis from './components/Analysis';
import Onboarding from './components/Onboarding';

import { Tab, TodoItem, Question, ExamResult } from './types';
import { INITIAL_TODOS, QUESTIONS } from './constants';

import { auth } from './services/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';

import { 
  getUserData, 
  saveTodos, 
  saveQuestions, 
  saveExamResults, 
  initializeUserData 
} from './services/firestore';

const App: React.FC = () => {

  // ⭐ 로그인하지 않은 상태에서는 항상 온보딩을 보여줌
  const [showOnboarding, setShowOnboarding] = useState(
    localStorage.getItem("onboardingSeen") !== "true"
  );

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(false);

  const [userName, setUserName] = useState('');
  const [currentTab, setCurrentTab] = useState<Tab>(Tab.HOME);

  const [todos, setTodos] = useState<TodoItem[]>(INITIAL_TODOS);
  const [questions, setQuestions] = useState<Question[]>(QUESTIONS);
  const [examResults, setExamResults] = useState<ExamResult[]>([]);

  // ----------------------------------------------------------
  // ⭐ Firebase Auth 상태 감지
  // ----------------------------------------------------------
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {

      // ---------------------------
      // 🔥 로그인된 상태
      // ---------------------------
      if (user) {
        // 온보딩은 안보이게 설정
        localStorage.setItem("onboardingSeen", "true");
        setShowOnboarding(false);

        setCurrentUser(user);
        setUserName(user.displayName || '');
        setIsDataLoading(true);

        try {
          const data = await getUserData(user.uid);

          if (data) {
            setTodos(data.todos);
            setQuestions(data.questions);
            setExamResults(data.examResults);
            if (data.name) setUserName(data.name);
          } else {
            const newData = await initializeUserData(
              user.uid,
              user.displayName || 'Architect',
              user.email || ''
            );

            setTodos(newData.todos);
            setQuestions(newData.questions);
            setExamResults(newData.examResults);
          }

        } catch (error) {
          console.error("Failed to load user data:", error);
          alert("데이터 불러오는 중 오류가 발생했습니다.");
        }

        setIsDataLoading(false);
      }

      // ---------------------------
      // ❌ 로그아웃 상태
      // ---------------------------
      else {
        setCurrentUser(null);
        setUserName('');
        setTodos(INITIAL_TODOS);
        setQuestions(QUESTIONS);
        setExamResults([]);

        // 온보딩은 무조건 다시 보여줘야 함
        setShowOnboarding(true);
      }

      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ----------------------------------------------------------
  // ⭐ Todo 업데이트
  // ----------------------------------------------------------
  const handleToggleTodo = async (id: number) => {
    if (!currentUser) return;

    const newTodos = todos.map((t) =>
      t.id === id
        ? { 
            ...t, 
            completed: !t.completed,
            completedAt: !t.completed ? new Date().toISOString() : undefined
          }
        : t
    );

    setTodos(newTodos);
    await saveTodos(currentUser.uid, newTodos);
  };

  const handleAddTodo = async (newTodo: TodoItem) => {
    if (!currentUser) return;
    const updated = [...todos, newTodo];
    setTodos(updated);
    await saveTodos(currentUser.uid, updated);
  };

  const handleSetTodosWrapper = (action: React.SetStateAction<TodoItem[]>) => {
    if (!currentUser) return;

    setTodos(prev => {
      const next = typeof action === "function" ? action(prev) : action;
      saveTodos(currentUser.uid, next).catch(console.error);
      return next;
    });
  };

  // ----------------------------------------------------------
  // ⭐ 문제 업데이트 & 추가
  // ----------------------------------------------------------
  const handleUpdateQuestion = async (updatedQuestion: Question) => {
    if (!currentUser) return;

    const updated = questions.map(q =>
      q.id === updatedQuestion.id ? updatedQuestion : q
    );

    setQuestions(updated);
    await saveQuestions(currentUser.uid, updated);
  };

  const handleAddQuestions = async (newQuestions: Question[]) => {
    if (!currentUser) return;

    const updated = [...questions];
    const existIds = new Set(updated.map(q => q.id));

    newQuestions.forEach((q) => {
      if (!existIds.has(q.id)) updated.push(q);
    });

    setQuestions(updated);
    await saveQuestions(currentUser.uid, updated);
  };

  // ----------------------------------------------------------
  // ⭐ 시험 결과 저장
  // ----------------------------------------------------------
  const handleSaveExamResult = async (result: ExamResult) => {
    if (!currentUser) return;

    const updated = [result, ...examResults];
    setExamResults(updated);
    await saveExamResults(currentUser.uid, updated);
  };

  // ----------------------------------------------------------
  // ⭐ 로그아웃
  // ----------------------------------------------------------
  const handleLogout = async () => {
    await signOut(auth);

    // 🔥 로그아웃하면 온보딩은 다시 나와야 함
    localStorage.removeItem("onboardingSeen");
    setShowOnboarding(true);

    setCurrentTab(Tab.HOME);
  };

  // ----------------------------------------------------------
  // ⭐ 로딩 화면
  // ----------------------------------------------------------
  if (isAuthLoading || isDataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <Loader2 size={40} className="text-blue-600 animate-spin" />
      </div>
    );
  }

  // ----------------------------------------------------------
  // ⭐ 온보딩 보여줘야 하는 경우
  // ----------------------------------------------------------
  if (!currentUser && showOnboarding) {
    return (
      <Onboarding 
        onFinish={() => {
          localStorage.setItem("onboardingSeen", "true");
          setShowOnboarding(false);
        }}
      />
    );
  }

  // ----------------------------------------------------------
  // ⭐ 로그인 화면
  // ----------------------------------------------------------
  if (!currentUser) {
    return <Login onLogin={setUserName} />;
  }

  // ----------------------------------------------------------
  // ⭐ 메인 탭 렌더링
  // ----------------------------------------------------------
  const renderContent = () => {
    switch (currentTab) {
      case Tab.HOME:
        return (
          <Dashboard
            userName={userName}
            todos={todos}
            questions={questions}
            onToggleTodo={handleToggleTodo}
            onNavigateToPlan={() => setCurrentTab(Tab.PLAN)}
            onLogout={handleLogout}
          />
        );

      case Tab.MATERIALS:
        return (
          <Materials
            questions={questions}
            onUpdateQuestion={handleUpdateQuestion}
            onAddQuestions={handleAddQuestions}
            examResults={examResults}
            onSaveExamResult={handleSaveExamResult}
          />
        );

      case Tab.PLAN:
        return (
          <Plan
            todos={todos}
            setTodos={handleSetTodosWrapper}
            questions={questions}
            onToggleTodo={handleToggleTodo}
          />
        );

      case Tab.ANALYSIS:
        return (
          <Analysis
            questions={questions}
            todos={todos}
            onAddTodo={handleAddTodo}
          />
        );

      default:
        return null;
    }
  };

  // ----------------------------------------------------------
  // ⭐ 앱 전체 UI
  // ----------------------------------------------------------
  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#f8fafc] shadow-2xl">
      <main>{renderContent()}</main>
      <BottomNav currentTab={currentTab} onTabChange={setCurrentTab} />
    </div>
  );
};

export default App;
