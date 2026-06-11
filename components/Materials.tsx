
import React, { useState, useEffect } from 'react';
import { Search, Download, X, AlertCircle, Lightbulb, Check, CheckCircle2, XCircle, Play, ChevronRight, ChevronLeft, RotateCcw, Trophy, ArrowLeft, Clock, History, Calendar } from 'lucide-react';
import { MOCK_EXAM_QUESTIONS } from '../constants';
import { Question, Subject, ExamResult } from '../types';

interface MaterialsProps {
    questions: Question[];
    onUpdateQuestion: (updatedQuestion: Question) => void;
    onAddQuestions: (newQuestions: Question[]) => void;
    examResults: ExamResult[];
    onSaveExamResult: (result: ExamResult) => void;
}

type FilterStatus = 'ALL' | 'UNSOLVED' | 'CORRECT' | 'INCORRECT' | 'HISTORY';

const Materials: React.FC<MaterialsProps> = ({ questions, onUpdateQuestion, onAddQuestions, examResults, onSaveExamResult }) => {
  // General State
  const [selectedSubject, setSelectedSubject] = useState<Subject | '전체'>('전체');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  // Quiz Modal State (Single Question)
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // Exam Mode State
  const [isExamMode, setIsExamMode] = useState(false);
  const [examCurrentIndex, setExamCurrentIndex] = useState(0);
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [examUserAnswers, setExamUserAnswers] = useState<Record<number, number>>({});
  const [examStage, setExamStage] = useState<'PLAYING' | 'RESULT' | 'REVIEW'>('PLAYING');
  const [reviewQuestionId, setReviewQuestionId] = useState<number | null>(null);
  
  // Timer State (35 minutes = 2100 seconds)
  const EXAM_TIME_LIMIT = 35 * 60;
  const [timeLeft, setTimeLeft] = useState(EXAM_TIME_LIMIT);
  const [isTimeOver, setIsTimeOver] = useState(false);

  const subjects: (Subject | '전체')[] = ['전체', '계획', '구조', '환경', '법규', '시공'];

  // --- Filtering Logic ---
  const getFilteredQuestions = () => {
    return questions.filter(q => {
        const matchesSubject = selectedSubject === '전체' || q.subject === selectedSubject;
        const matchesSearch = q.title.toLowerCase().includes(searchQuery.toLowerCase());
        
        let matchesStatus = true;
        if (filterStatus === 'UNSOLVED') matchesStatus = q.userAnswer === undefined;
        if (filterStatus === 'CORRECT') matchesStatus = q.userAnswer === q.correctAnswer;
        if (filterStatus === 'INCORRECT') matchesStatus = q.userAnswer !== undefined && q.userAnswer !== q.correctAnswer;

        return matchesSubject && matchesSearch && matchesStatus;
    }).sort((a, b) => {
        // Sort unsolved first by default in 'ALL'
        if (filterStatus === 'ALL') {
             const aSolved = a.userAnswer !== undefined;
             const bSolved = b.userAnswer !== undefined;
             if (!aSolved && bSolved) return -1;
             if (aSolved && !bSolved) return 1;
        }
        return 0;
    });
  };

  const filteredQuestions = getFilteredQuestions();

  // --- Timer Effect ---
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isExamMode && examStage === 'PLAYING' && timeLeft > 0) {
        timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);
    } else if (timeLeft === 0 && isExamMode && examStage === 'PLAYING' && !isTimeOver) {
        setIsTimeOver(true);
        // Do not auto submit, just alert or visual cue
    }
    return () => clearInterval(timer);
  }, [isExamMode, examStage, timeLeft, isTimeOver]);

  const formatTime = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // --- Handlers ---

  const handleOpenQuiz = (question: Question) => {
    setActiveQuestion(question);
    if (question.userAnswer !== undefined) {
        setSelectedOption(question.userAnswer);
        setShowExplanation(true);
    } else {
        setSelectedOption(null);
        setShowExplanation(false);
    }
  };

  const handleCloseQuiz = () => {
    setActiveQuestion(null);
  };

  const handleSubmit = (question: Question, answerIndex: number) => {
    const updatedQ = { ...question, userAnswer: answerIndex };
    onUpdateQuestion(updatedQ);
    setActiveQuestion(updatedQ);
    setShowExplanation(true);
  };

  const handleDownloadMockExam = () => {
      if (isDownloading) return;
      setIsDownloading(true);
      
      // Simulate downloading new questions
      setTimeout(() => {
          const timestamp = Date.now();
          // Generate 15 new questions based on the mock set but with unique IDs and varied years
          const newBatch = MOCK_EXAM_QUESTIONS.map((q, index) => ({
              ...q,
              id: timestamp + index, // Ensure unique ID
              year: Math.floor(Math.random() * (2024 - 2018 + 1)) + 2018, // Randomize year for variety
              userAnswer: undefined // Ensure it's unsolved
          }));

          onAddQuestions(newBatch);
          setIsDownloading(false);
          
          // Focus on the new questions
          setSearchQuery("");
          setSelectedSubject('전체');
          setFilterStatus('UNSOLVED');
      }, 800);
  };

  const startExamMode = () => {
      // Always use the Full Mock Exam Set for Exam Mode, ignoring filters
      const questionsToPlay = MOCK_EXAM_QUESTIONS;
      
      setExamQuestions(questionsToPlay);
      setExamUserAnswers({}); // Reset answers
      setExamCurrentIndex(0);
      setExamStage('PLAYING');
      setTimeLeft(EXAM_TIME_LIMIT); // Reset Timer
      setIsTimeOver(false);
      setIsExamMode(true);
  };

  const handleExamAnswer = (questionId: number, answerIndex: number) => {
      setExamUserAnswers(prev => ({...prev, [questionId]: answerIndex}));
  };

  const finishExam = () => {
      setExamStage('RESULT');
      
      const correctCount = examQuestions.filter(q => examUserAnswers[q.id] === q.correctAnswer).length;
      const score = Math.round((correctCount / examQuestions.length) * 100);

      // Save to History
      const result: ExamResult = {
          id: Date.now().toString(),
          date: new Date().toLocaleString(),
          score,
          totalQuestions: examQuestions.length,
          correctCount,
          userAnswers: { ...examUserAnswers }
      };
      onSaveExamResult(result);

      // Commit results to global state (so they appear in main list as solved)
      examQuestions.forEach(q => {
          const answer = examUserAnswers[q.id];
          if (answer !== undefined) {
              onUpdateQuestion({ ...q, userAnswer: answer });
          }
      });
  };

  const exitExamMode = () => {
      setIsExamMode(false);
      setFilterStatus('ALL');
  };
  
  const handleQuitExam = () => {
    if (confirm("시험을 중단하시겠습니까?\n중단하면 진행 상황이 저장되지 않습니다.")) {
        exitExamMode();
    }
  };

  const handleEarlySubmit = () => {
      // Immediate submission without confirmation dialog
      finishExam();
  };

  const handleReviewHistory = (result: ExamResult) => {
      setExamQuestions(MOCK_EXAM_QUESTIONS);
      setExamUserAnswers(result.userAnswers);
      setExamStage('RESULT'); // Open in Result/Review mode
      setIsExamMode(true);
  };

  // --- Exam View Component ---
  const renderExamView = () => {
      // 1. RESULT VIEW
      if (examStage === 'RESULT') {
          const correctCount = examQuestions.filter(q => examUserAnswers[q.id] === q.correctAnswer).length;
          const score = Math.round((correctCount / examQuestions.length) * 100);

          return (
              <div className="flex flex-col h-full animate-fade-in">
                  <div className="flex justify-between items-center mb-6">
                      <button onClick={exitExamMode} className="text-gray-400 hover:text-gray-600">
                          <X size={24} />
                      </button>
                      <h2 className="text-lg font-bold">시험 결과</h2>
                      <div className="w-6"></div>
                  </div>

                  <div className="bg-white rounded-3xl p-8 text-center shadow-lg border border-blue-100 mb-8">
                      <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-50 rounded-full mb-4 shadow-sm">
                          <Trophy className="text-yellow-500" size={40} />
                      </div>
                      <h3 className="text-gray-500 text-sm font-bold mb-1">총점</h3>
                      <div className="text-5xl font-extrabold text-blue-900 mb-2">{score}점</div>
                      <p className="text-gray-400 text-sm">
                          총 {examQuestions.length}문제 중 <span className="text-blue-600 font-bold">{correctCount}문제</span> 정답
                      </p>
                  </div>

                  <h3 className="text-gray-900 font-bold mb-4">문제 다시보기</h3>
                  <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pb-6">
                      {examQuestions.map((q, idx) => {
                          const userAnswer = examUserAnswers[q.id];
                          const isCorrect = userAnswer === q.correctAnswer;
                          return (
                              <button 
                                key={q.id}
                                onClick={() => {
                                    setReviewQuestionId(q.id);
                                    setExamStage('REVIEW');
                                }}
                                className={`w-full bg-white p-4 rounded-xl border flex items-center justify-between shadow-sm transition-all hover:shadow-md ${
                                    isCorrect ? 'border-gray-100' : 'border-red-100 bg-red-50/30'
                                }`}
                              >
                                  <div className="flex items-center text-left">
                                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mr-3 ${
                                          isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                      }`}>
                                          {idx + 1}
                                      </span>
                                      <span className="text-sm font-medium text-gray-800 line-clamp-1">{q.title}</span>
                                  </div>
                                  {isCorrect ? <CheckCircle2 size={18} className="text-green-500 flex-shrink-0" /> : <XCircle size={18} className="text-red-500 flex-shrink-0" />}
                              </button>
                          );
                      })}
                  </div>
                  
                  <button 
                    onClick={exitExamMode}
                    className="mt-4 w-full py-4 bg-gray-900 text-white rounded-xl font-bold shadow-lg"
                  >
                      나가기
                  </button>
              </div>
          );
      }

      // 2. REVIEW MODE (Single Question Detail)
      if (examStage === 'REVIEW' && reviewQuestionId !== null) {
          const q = examQuestions.find(q => q.id === reviewQuestionId);
          if (!q) return null;

          const userAnswer = examUserAnswers[q.id];
          const isCorrect = userAnswer === q.correctAnswer;

          return (
              <div className="flex flex-col h-full animate-fade-in">
                  <div className="flex items-center mb-6">
                      <button onClick={() => setExamStage('RESULT')} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
                          <ArrowLeft size={24} />
                      </button>
                      <h2 className="text-lg font-bold ml-2">해설 확인</h2>
                  </div>

                  <div className="flex-1 overflow-y-auto no-scrollbar">
                      <div className="mb-2 flex items-center space-x-2">
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded">{q.subject}</span>
                        <span className="text-xs text-gray-400">{q.year}년</span>
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 mb-6">{q.title}</h2>

                      <div className="space-y-3 mb-8">
                        {q.options.map((option, idx) => {
                             let optionClass = "w-full text-left p-4 rounded-xl border-2 flex items-center ";
                             if (idx === q.correctAnswer) {
                                optionClass += "border-blue-500 bg-blue-50 text-blue-700 font-bold";
                             } else if (idx === userAnswer && idx !== q.correctAnswer) {
                                optionClass += "border-red-500 bg-red-50 text-red-700";
                             } else {
                                optionClass += "border-gray-100 text-gray-400 opacity-60";
                             }
                             return (
                                <div key={idx} className={optionClass}>
                                    <span className="mr-3 text-sm">{idx + 1}.</span>
                                    {option}
                                </div>
                             )
                        })}
                      </div>

                      <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                             <div className="flex items-center space-x-2 mb-3">
                                <Lightbulb className="text-yellow-500" size={18} />
                                <span className="font-bold text-gray-800 text-sm">해설</span>
                            </div>
                            <div className="mb-2">
                                {isCorrect ? (
                                    <span className="text-green-600 text-sm font-bold">정답입니다!</span>
                                ) : (
                                    <span className="text-red-500 text-sm font-bold">오답입니다. (내가 고른 답: {userAnswer !== undefined ? userAnswer + 1 : '-'}번)</span>
                                )}
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                {q.explanation}
                            </p>
                        </div>
                  </div>
              </div>
          );
      }

      // 3. PLAYING MODE
      const currentQ = examQuestions[examCurrentIndex];
      const selectedAnswer = examUserAnswers[currentQ.id];

      return (
          <div className="flex flex-col h-full">
               {/* Exam Header */}
               <div className="flex justify-between items-center mb-6">
                    <button onClick={handleQuitExam} className="p-2 -ml-2 text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                    <div className="flex flex-col items-center flex-1 mx-2">
                        <span className="text-xs font-bold text-gray-400 mb-1">문제 {examCurrentIndex + 1} / {examQuestions.length}</span>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-[120px]">
                            <div 
                                className="h-full bg-blue-600 transition-all duration-300"
                                style={{ width: `${((examCurrentIndex + 1) / examQuestions.length) * 100}%` }}
                            ></div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className={`text-xs font-bold px-3 py-1.5 rounded-full flex items-center space-x-1 ${
                            isTimeOver ? 'bg-red-100 text-red-600' : timeLeft < 300 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-gray-50 text-gray-500'
                        }`}>
                            <Clock size={12} />
                            <span className="tabular-nums">{isTimeOver ? "Time Over" : formatTime(timeLeft)}</span>
                        </div>
                        <button 
                            onClick={handleEarlySubmit}
                            className="text-xs font-bold text-white bg-blue-600 px-3 py-1.5 rounded-full hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            제출
                        </button>
                    </div>
               </div>

               {/* Question Card */}
               <div className="flex-1 overflow-y-auto no-scrollbar pb-6">
                    <div className="mb-2 flex items-center space-x-2">
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded">
                            {currentQ.subject}
                        </span>
                        <span className="text-xs text-gray-400">{currentQ.year}년 기출</span>
                    </div>
                    
                    <h2 className="text-xl font-bold text-gray-900 mb-8 leading-snug">
                        {currentQ.title}
                    </h2>

                    <div className="space-y-3 mb-8">
                        {currentQ.options.map((option, idx) => {
                            const isSelected = selectedAnswer === idx;
                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleExamAnswer(currentQ.id, idx)}
                                    className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center ${
                                        isSelected 
                                        ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium' 
                                        : 'border-gray-100 text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    <span className="mr-3 text-sm">{idx + 1}.</span>
                                    {option}
                                    {isSelected && <Check size={16} className="ml-auto text-blue-600" />}
                                </button>
                            );
                        })}
                    </div>
               </div>

               {/* Footer Buttons */}
               <div className="pt-4 border-t border-gray-100 bg-white -mx-6 px-6 pb-6 shadow-[0_-4px_10px_rgba(0,0,0,0.02)] z-10">
                    <div className="flex space-x-3">
                            <button
                                onClick={() => {
                                    if (examCurrentIndex > 0) setExamCurrentIndex(prev => prev - 1);
                                }}
                                disabled={examCurrentIndex === 0}
                                className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-xl font-bold text-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
                            >
                                <ChevronLeft className="inline mr-1" size={20}/> 이전
                            </button>
                            <button
                                onClick={() => {
                                    if (examCurrentIndex < examQuestions.length - 1) {
                                        setExamCurrentIndex(prev => prev + 1);
                                    } else {
                                        // Directly submit without confirmation
                                        finishExam();
                                    }
                                }}
                                className="flex-[2] py-4 bg-blue-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors"
                            >
                                {examCurrentIndex < examQuestions.length - 1 ? (
                                    <>다음 문제 <ChevronRight className="inline ml-1" size={20}/></>
                                ) : (
                                    '제출 및 채점'
                                )}
                            </button>
                    </div>
               </div>
          </div>
      );
  };

  if (isExamMode) {
      return (
          <div className="p-6 h-full flex flex-col bg-white fixed inset-0 z-[200]">
              {renderExamView()}
          </div>
      );
  }

  // --- List View ---

  return (
    <div className="p-6 pb-24 min-h-screen flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">학습 자료</h1>
        <div className="flex space-x-2">
            <button 
                onClick={handleDownloadMockExam}
                className="flex items-center space-x-1 text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors"
            >
            {isDownloading ? (
                <span className="animate-pulse">다운로드 중...</span>
            ) : (
                <>
                    <Download size={14} />
                    <span>문제 다운</span>
                </>
            )}
            </button>
            <button 
                onClick={startExamMode}
                className="flex items-center space-x-1 text-xs font-medium text-white bg-blue-600 px-3 py-1.5 rounded-full hover:bg-blue-700 transition-colors shadow-sm"
            >
                <Play size={12} fill="currentColor" />
                <span>시험 모드</span>
            </button>
        </div>
      </div>

      {/* Search */}
      {filterStatus !== 'HISTORY' && (
          <div className="relative mb-4">
            <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
            <input
            type="text"
            placeholder="주제 또는 키워드 검색..."
            className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
      )}

      {/* Status Filters */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl mb-6">
          {(['ALL', 'UNSOLVED', 'CORRECT', 'INCORRECT', 'HISTORY'] as FilterStatus[]).map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    filterStatus === status 
                    ? 'bg-white text-gray-800 shadow-sm' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                  {status === 'ALL' && '전체'}
                  {status === 'UNSOLVED' && '문제풀기'}
                  {status === 'CORRECT' && '정답'}
                  {status === 'INCORRECT' && '오답'}
                  {status === 'HISTORY' && '모의고사'}
              </button>
          ))}
      </div>

      {/* Subject Filters */}
      {filterStatus !== 'HISTORY' && (
        <div className="flex space-x-2 overflow-x-auto no-scrollbar mb-4 pb-1">
            {subjects.map((sub) => (
            <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedSubject === sub
                    ? 'bg-gray-900 text-white shadow-md'
                    : 'bg-white text-gray-500 border border-gray-100'
                }`}
            >
                {sub}
            </button>
            ))}
        </div>
      )}

      {/* Main Content Area */}
      <div className="space-y-4 flex-1">
        
        {/* VIEW 1: HISTORY (Mock Exams) */}
        {filterStatus === 'HISTORY' ? (
             examResults.length > 0 ? (
                <div className="space-y-4">
                    {examResults.map((result) => (
                        <div key={result.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:border-blue-100 transition-colors">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center space-x-2">
                                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">
                                        <Trophy size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-sm">모의고사 결과</h3>
                                        <div className="flex items-center text-gray-400 text-xs mt-0.5">
                                            <Calendar size={10} className="mr-1"/>
                                            {result.date}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-extrabold text-blue-600">{result.score}점</div>
                                    <div className="text-xs text-gray-400">{result.correctCount} / {result.totalQuestions} 정답</div>
                                </div>
                            </div>
                            <button
                                onClick={() => handleReviewHistory(result)}
                                className="w-full mt-2 py-2.5 bg-gray-50 text-gray-600 text-xs font-bold rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center"
                            >
                                <History size={14} className="mr-1.5" />
                                결과 다시 보기
                            </button>
                        </div>
                    ))}
                </div>
             ) : (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <History size={48} className="mb-4 opacity-20" />
                    <p>아직 응시한 모의고사가 없습니다.</p>
                </div>
             )
        ) : (
        /* VIEW 2: QUESTION LIST */
            filteredQuestions.length > 0 ? (
                filteredQuestions.map((q) => {
                    const isSolved = q.userAnswer !== undefined;
                    const isCorrect = isSolved && q.userAnswer === q.correctAnswer;

                    return (
                        <div key={q.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:border-blue-100 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex space-x-2">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                        q.difficulty === '상' ? 'bg-red-50 text-red-600' :
                                        q.difficulty === '중' ? 'bg-yellow-50 text-yellow-600' :
                                        'bg-green-50 text-green-600'
                                    }`}>
                                        {q.difficulty}
                                    </span>
                                    <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded">{q.year}년</span>
                                </div>
                                {isSolved && (
                                    <span className={`text-xs font-bold flex items-center ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                                        {isCorrect ? <CheckCircle2 size={14} className="mr-1"/> : <XCircle size={14} className="mr-1"/>}
                                        {isCorrect ? '정답' : '오답'}
                                    </span>
                                )}
                            </div>
                            <h3 className="font-bold text-gray-800 mb-4 text-base leading-snug">{q.title}</h3>
                            <div className="flex justify-between items-end">
                            <span className="text-xs text-gray-400 font-medium">{q.subject}</span>
                            
                            {isSolved ? (
                                <button
                                    onClick={() => handleOpenQuiz(q)}
                                    className="text-gray-500 text-xs font-bold hover:text-blue-600 flex items-center bg-gray-50 px-3 py-1.5 rounded-lg"
                                >
                                    <RotateCcw size={12} className="mr-1" /> 다시 보기
                                </button>
                            ) : (
                                <button
                                    onClick={() => handleOpenQuiz(q)}
                                    className="bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm active:scale-95 transition-transform hover:bg-blue-700"
                                >
                                    문제 풀기
                                </button>
                            )}
                        
                            </div>
                        </div>
                    );
                })
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Search size={48} className="mb-4 opacity-20" />
                    <p>해당하는 학습 자료가 없습니다.</p>
                </div>
            )
        )}
      </div>

      {/* Single Question Quiz Modal */}
      {activeQuestion && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={handleCloseQuiz}></div>
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded">{activeQuestion.subject}</span>
              <button onClick={handleCloseQuiz} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <h2 className="text-xl font-bold text-gray-900 mb-6">{activeQuestion.title}</h2>

              <div className="space-y-3 mb-8">
                {activeQuestion.options.map((option, idx) => {
                    let optionClass = "w-full text-left p-4 rounded-xl border-2 transition-all flex items-center ";
                    
                    if (showExplanation) {
                        if (idx === activeQuestion.correctAnswer) {
                            optionClass += "border-blue-500 bg-blue-50 text-blue-700 font-bold";
                        } else if (idx === selectedOption && idx !== activeQuestion.correctAnswer) {
                             optionClass += "border-red-500 bg-red-50 text-red-700";
                        } else {
                            optionClass += "border-gray-100 text-gray-400 opacity-60";
                        }
                    } else {
                        if (selectedOption === idx) {
                            optionClass += "border-blue-500 bg-blue-50 text-blue-700 font-medium";
                        } else {
                            optionClass += "border-gray-100 text-gray-600 hover:bg-gray-50";
                        }
                    }

                    return (
                        <button
                            key={idx}
                            onClick={() => !showExplanation && setSelectedOption(idx)}
                            disabled={showExplanation}
                            className={optionClass}
                        >
                            <span className="mr-3 text-sm">{idx + 1}.</span>
                            {option}
                            {showExplanation && idx === activeQuestion.correctAnswer && (
                                <Check size={16} className="ml-auto text-blue-600" />
                            )}
                        </button>
                    )
                })}
              </div>

              {showExplanation && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 animate-fade-in">
                    <div className="flex items-center space-x-2 mb-2">
                        <Lightbulb className="text-yellow-500" size={18} />
                        <span className="font-bold text-gray-800 text-sm">해설</span>
                    </div>
                    <div className="mb-2">
                        {selectedOption === activeQuestion.correctAnswer ? (
                            <span className="text-green-600 text-sm font-bold">정답입니다!</span>
                        ) : (
                            <span className="text-red-500 text-sm font-bold">오답입니다. (내가 고른 답: {selectedOption !== null ? selectedOption + 1 : '-'}번)</span>
                        )}
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                        {activeQuestion.explanation}
                    </p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-100 bg-white">
                {!showExplanation ? (
                     <button
                     onClick={() => selectedOption !== null && handleSubmit(activeQuestion, selectedOption)}
                     disabled={selectedOption === null}
                     className={`w-full py-4 rounded-xl font-bold text-lg transition-colors ${
                         selectedOption !== null 
                         ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                         : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                     }`}
                   >
                     제출하기
                   </button>
                ) : (
                    <button
                    onClick={handleCloseQuiz}
                    className="w-full py-4 rounded-xl font-bold text-lg bg-gray-900 text-white shadow-lg"
                  >
                    닫기
                  </button>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Materials;
