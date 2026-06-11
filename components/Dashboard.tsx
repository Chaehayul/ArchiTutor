import React from 'react';
import { AlertCircle, CheckCircle, Circle, Award, LogOut } from 'lucide-react';
import { TodoItem, Question } from '../types';

interface DashboardProps {
  userName: string | null | undefined;
  todos: TodoItem[];
  questions: Question[];
  onToggleTodo: (id: number) => void;
  onNavigateToPlan: () => void;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  userName,
  todos,
  questions,
  onToggleTodo,
  onNavigateToPlan,
  onLogout
}) => {
  // Progress Logic
  const completedCount = todos.filter((t) => t.completed).length;
  const progress =
    todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0;

  // Weakness Logic (Real-time analysis)
  const getWeaknessAnalysis = () => {
    const solvedQuestions = questions.filter((q) => q.userAnswer !== undefined);

    if (solvedQuestions.length === 0) {
      return {
        hasData: false,
        subject: null,
        message: '아직 분석 데이터가 없습니다.',
      };
    }

    const wrongAnswers = solvedQuestions.filter(
      (q) => q.userAnswer !== q.correctAnswer
    );

    if (wrongAnswers.length === 0) {
      return {
        hasData: true,
        subject: '전체',
        message: '모든 문제를 맞추셨습니다! 훌륭합니다.',
      };
    }

    // Count wrong answers by subject
    const subjectCounts: Record<string, number> = {};
    wrongAnswers.forEach((q) => {
      subjectCounts[q.subject] = (subjectCounts[q.subject] || 0) + 1;
    });

    // Find subject with max wrong answers
    const weakSubject = Object.keys(subjectCounts).reduce((a, b) =>
      subjectCounts[a] > subjectCounts[b] ? a : b
    );

    return {
      hasData: true,
      subject: weakSubject,
      message: `'${weakSubject}' 과목 오답률이 높습니다. 집중 학습이 필요합니다.`,
    };
  };

  const analysis = getWeaknessAnalysis();

  return (
    <div className="p-6 space-y-8 pb-24 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Hello, {userName || 'Architect'}!
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            오늘도 합격을 향해 달려볼까요?
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-yellow-50 rounded-full flex items-center justify-center shadow-sm">
            <Award className="text-yellow-500" size={20} />
          </div>
          <button
            onClick={onLogout}
            className="w-10 h-10 bg-white border border-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors shadow-sm"
            aria-label="로그아웃"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Progress Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm font-medium mb-1">
              오늘의 학습 진도율
            </p>
            <h2 className="text-4xl font-bold text-blue-900">{progress}%</h2>
            <div className="mt-3 inline-flex items-center px-3 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full">
              ⚡ 12일 연속 학습
            </div>
          </div>

          {/* Circular Progress SVG */}
          <div className="relative w-24 h-24">
            <svg
              className="w-full h-full transform -rotate-90"
              viewBox="0 0 100 100"
            >
              <circle
                className="text-gray-100"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
                r="40"
                cx="50"
                cy="50"
              />
              <circle
                className="text-blue-600 transition-all duration-1000 ease-out"
                strokeWidth="10"
                strokeDasharray={251.2}
                strokeDashoffset={251.2 - (251.2 * progress) / 100}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
                r="40"
                cx="50"
                cy="50"
              />
            </svg>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-10 -mt-10 opacity-50 z-0 pointer-events-none" />
      </div>

      {/* Today's Learning */}
      <div>
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-xl font-bold text-gray-900">오늘의 학습</h3>
          <button
            onClick={onNavigateToPlan}
            className="text-sm text-blue-600 font-medium hover:text-blue-800 transition-colors"
          >
            전체 보기
          </button>
        </div>

        <div className="space-y-4">
          {todos.map((todo) => (
            <div
              key={todo.id}
              className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50 flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform"
              onClick={() => onToggleTodo(todo.id)}
            >
              <div className="flex items-center space-x-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    todo.type === 'CONCEPT'
                      ? 'bg-blue-100 text-blue-600'
                      : todo.type === 'PRACTICE'
                      ? 'bg-purple-100 text-purple-600'
                      : 'bg-orange-100 text-orange-600'
                  }`}
                >
                  <Circle size={18} strokeWidth={3} />
                </div>
                <div>
                  <h4
                    className={`font-bold text-gray-800 ${
                      todo.completed ? 'text-gray-400 line-through' : ''
                    }`}
                  >
                    {todo.title}
                  </h4>
                  <p className="text-xs text-gray-400">
                    {todo.subtitle} • {todo.time}분
                  </p>
                </div>
              </div>
              <button
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  todo.completed
                    ? 'bg-blue-600 border-blue-600'
                    : 'border-gray-200 hover:border-blue-400'
                }`}
              >
                {todo.completed && (
                  <CheckCircle size={14} className="text-white" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Weakness Analysis */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">취약점 분석</h3>
        <div
          className={`rounded-2xl p-5 border ${
            analysis.hasData && analysis.subject
              ? 'bg-white border-gray-200'
              : 'bg-red-50 border-red-100'
          }`}
        >
          <div className="flex items-center space-x-2 text-red-600 mb-3">
            <AlertCircle size={20} />
            <span className="font-bold">집중 보완 필요 (Live)</span>
          </div>
          <div className="bg-white/60 rounded-xl p-4 text-center">
            {analysis.hasData ? (
              <div>
                <p className="text-gray-800 font-bold mb-1">
                  {analysis.subject} {analysis.subject !== '전체' && '과목'}
                </p>
                <p className="text-gray-600 text-sm">{analysis.message}</p>
              </div>
            ) : (
              <>
                <p className="text-gray-600 font-medium">
                  아직 분석 데이터가 없습니다.
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  학습 메뉴에서 문제를 풀어보세요!
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
