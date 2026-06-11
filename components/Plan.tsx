
import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, MoreVertical, Plus, CheckCircle, Circle, Trash2, X, ChevronLeft, ChevronRight, Clock, AlignLeft, Sparkles } from 'lucide-react';
import { TodoItem, Question, Subject } from '../types';

interface PlanProps {
    todos: TodoItem[];
    setTodos: React.Dispatch<React.SetStateAction<TodoItem[]>>;
    questions: Question[];
    onToggleTodo: (id: number) => void;
}

const Plan: React.FC<PlanProps> = ({ todos, setTodos, questions, onToggleTodo }) => {
  // Date State
  const [today] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  // Calendar Modal State
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());

  // Todo Management State
  const [isAdding, setIsAdding] = useState(false);
  const [newTodoType, setNewTodoType] = useState<'CONCEPT' | 'PRACTICE' | 'REVIEW'>('CONCEPT');
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [newTodoSubtitle, setNewTodoSubtitle] = useState('');
  const [newTodoTime, setNewTodoTime] = useState<string>('30');
  
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    if (openMenuId !== null) {
        document.addEventListener('click', handleClickOutside);
    }
    return () => document.removeEventListener('click', handleClickOutside);
  }, [openMenuId]);

  // --- Calendar Logic ---

  // Generate 7 days centered on selected date
  const getWeekDays = () => {
    const days = [];
    const start = new Date(selectedDate);
    start.setDate(selectedDate.getDate() - 3); // Center the selected date
    
    for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        days.push(d);
    }
    return days;
  };

  const weekDays = getWeekDays();
  const weekDayNames = ['일', '월', '화', '수', '목', '금', '토'];

  // Full Calendar Generation
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const generateCalendarGrid = () => {
      const year = calendarViewDate.getFullYear();
      const month = calendarViewDate.getMonth();
      const daysInMonth = getDaysInMonth(year, month);
      const firstDay = getFirstDayOfMonth(year, month);
      
      const grid = [];
      // Empty slots for prev month
      for (let i = 0; i < firstDay; i++) {
          grid.push(null);
      }
      // Days
      for (let i = 1; i <= daysInMonth; i++) {
          grid.push(new Date(year, month, i));
      }
      return grid;
  };

  const handleMonthChange = (delta: number) => {
      const newDate = new Date(calendarViewDate);
      newDate.setMonth(newDate.getMonth() + delta);
      setCalendarViewDate(newDate);
  };

  const handleDateSelect = (date: Date) => {
      setSelectedDate(date);
      setIsCalendarOpen(false);
  };

  const isSameDay = (d1: Date, d2: Date) => {
      return d1.getFullYear() === d2.getFullYear() &&
             d1.getMonth() === d2.getMonth() &&
             d1.getDate() === d2.getDate();
  };

  // --- Todo Logic ---

  const handleAddTodo = () => {
    if (!newTodoTitle.trim()) return;
    const newTodo: TodoItem = {
        id: Date.now(),
        type: newTodoType,
        title: newTodoTitle,
        subtitle: newTodoSubtitle || newTodoType, // Default to type name if empty
        time: parseInt(newTodoTime) || 30,
        completed: false
    };
    setTodos([...todos, newTodo]);
    // Reset form
    setNewTodoTitle('');
    setNewTodoSubtitle('');
    setNewTodoTime('30');
    setNewTodoType('CONCEPT');
    setIsAdding(false);
  };

  const handleDeleteTodo = (id: number) => {
      setTodos(prev => prev.filter(t => t.id !== id));
  };

  // AI Recommendation Logic
  const handleAIRecommend = () => {
      const solved = questions.filter(q => q.userAnswer !== undefined);
      
      let subjectToStudy = '계획';
      let title = '건축계획 기초 학습';
      let type: 'CONCEPT' | 'PRACTICE' | 'REVIEW' = 'CONCEPT';

      if (solved.length > 0) {
          // Find weakest subject
          const subjects: Subject[] = ['계획', '구조', '시공', '법규', '환경'];
          let minAccuracy = 100;
          let weakest = '구조';

          subjects.forEach(sub => {
              const subQuestions = solved.filter(q => q.subject === sub);
              if (subQuestions.length > 0) {
                  const correct = subQuestions.filter(q => q.userAnswer === q.correctAnswer).length;
                  const accuracy = (correct / subQuestions.length) * 100;
                  if (accuracy < minAccuracy) {
                      minAccuracy = accuracy;
                      weakest = sub;
                  }
              }
          });

          subjectToStudy = weakest;
          title = `${subjectToStudy} 부족 부분 풀이`;
          type = 'PRACTICE';
      }

      const newTodo: TodoItem = {
          id: Date.now(),
          type: type,
          title: title,
          subtitle: 'AI Recommendation',
          time: 45,
          completed: false
      };

      setTodos([...todos, newTodo]);
      alert(`AI가 "${title}" 학습을 추가했습니다.`);
  };

  // Colors Helper
  const getTypeColorClasses = (type: string) => {
      switch (type) {
          case 'CONCEPT': return 'bg-blue-50 text-blue-600';
          case 'PRACTICE': return 'bg-purple-50 text-purple-600';
          case 'REVIEW': return 'bg-orange-50 text-orange-600';
          default: return 'bg-gray-100 text-gray-600';
      }
  };

    const getTypeActiveClasses = (type: string) => {
      switch (type) {
          case 'CONCEPT': return 'bg-blue-600 text-white shadow-md shadow-blue-200';
          case 'PRACTICE': return 'bg-purple-600 text-white shadow-md shadow-purple-200';
          case 'REVIEW': return 'bg-orange-500 text-white shadow-md shadow-orange-200';
          default: return 'bg-gray-800 text-white';
      }
  };


  return (
    <div className="p-6 pb-24 relative min-h-screen">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
            {selectedDate.getFullYear()}년 {selectedDate.getMonth() + 1}월
        </h1>
        <button 
            onClick={() => {
                setCalendarViewDate(selectedDate);
                setIsCalendarOpen(true);
            }}
            className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
        >
            <CalendarIcon size={20} />
        </button>
      </div>

      {/* Weekly Strip */}
      <div className="flex justify-between mb-8 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 overflow-x-auto no-scrollbar">
        {weekDays.map((day, idx) => {
            const isSelected = isSameDay(day, selectedDate);
            const isToday = isSameDay(day, today);
            
            return (
                <button 
                    key={idx}
                    onClick={() => setSelectedDate(day)}
                    className={`flex flex-col items-center justify-center min-w-[40px] h-14 rounded-xl transition-all mx-1 first:ml-0 last:mr-0 ${
                        isSelected 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-200 scale-105' 
                        : 'text-gray-400 hover:bg-gray-50'
                    }`}
                >
                    <span className={`text-xs mb-1 ${isSelected ? 'opacity-80' : ''}`}>
                        {weekDayNames[day.getDay()]}
                    </span>
                    <span className={`font-bold text-lg relative ${isToday && !isSelected ? 'text-blue-600' : ''}`}>
                        {day.getDate()}
                        {isToday && !isSelected && <span className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-blue-600 rounded-full"></span>}
                    </span>
                </button>
            );
        })}
      </div>

      {/* Todo List Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-900">
            {isSameDay(selectedDate, today) ? '오늘의 할 일' : `${selectedDate.getMonth()+1}월 ${selectedDate.getDate()}일의 할 일`}
        </h2>
        <button 
            onClick={handleAIRecommend}
            className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full flex items-center hover:bg-blue-100 transition-colors"
        >
            <Sparkles size={12} className="mr-1" /> AI 추천
        </button>
      </div>

      {/* Todo Timeline */}
      <div className="relative pl-4 border-l-2 border-gray-100 ml-3 flex flex-col gap-6 pr-1">
        {todos.map((todo) => (
            <div key={todo.id} className="relative pl-6">
                {/* Timeline Dot */}
                <div className={`absolute -left-[27px] top-6 w-4 h-4 rounded-full border-2 bg-white z-10 ${
                    todo.completed ? 'border-blue-500' : 'border-gray-300'
                }`}></div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50 relative group transition-all hover:shadow-md hover:border-blue-50">
                    <div className="flex justify-between items-center mb-2">
                         <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider inline-block text-center min-w-[60px] ${getTypeColorClasses(todo.type)}`}>
                            {todo.type}
                        </span>
                        
                        {/* Menu Button */}
                        <div className="relative">
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenMenuId(openMenuId === todo.id ? null : todo.id);
                                }}
                                className="text-gray-300 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
                            >
                                <MoreVertical size={16} />
                            </button>
                            
                            {/* Dropdown Menu */}
                            {openMenuId === todo.id && (
                                <div className="absolute right-0 top-8 w-32 bg-white rounded-xl shadow-xl border border-gray-100 z-20 overflow-hidden animate-fade-in">
                                    <button 
                                        onClick={() => handleDeleteTodo(todo.id)}
                                        className="w-full flex items-center px-4 py-3 text-xs text-red-600 hover:bg-red-50 transition-colors font-medium"
                                    >
                                        <Trash2 size={14} className="mr-2" /> 삭제하기
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <h3 className={`font-bold text-lg mb-1 leading-snug ${todo.completed ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                        {todo.title}
                    </h3>
                    
                    <div className="flex items-center text-gray-400 text-xs mb-4">
                        <span className="font-medium text-gray-500">{todo.subtitle}</span>
                        <span className="mx-2 text-gray-300">|</span>
                        <Clock size={12} className="mr-1" />
                        <span>{todo.time}분</span>
                    </div>

                    <button 
                        onClick={() => onToggleTodo(todo.id)}
                        className={`w-full py-2.5 rounded-xl flex items-center justify-center space-x-2 text-sm font-bold transition-all ${
                            todo.completed 
                            ? 'bg-green-50 text-green-600 border border-green-100' 
                            : 'bg-gray-50 text-gray-500 border border-gray-100 hover:bg-white hover:border-blue-200 hover:text-blue-600 hover:shadow-sm'
                        }`}
                    >
                        {todo.completed ? <CheckCircle size={16} /> : <Circle size={16} />}
                        <span>{todo.completed ? '완료됨' : '완료하기'}</span>
                    </button>
                </div>
            </div>
        ))}
        
        {/* Add New Item UI */}
        <div className="relative pl-6 pb-6">
            <div className="absolute -left-[27px] top-4 w-4 h-4 rounded-full border-2 border-dashed border-gray-300 bg-white"></div>
            
            {!isAdding ? (
                <button 
                    onClick={() => setIsAdding(true)}
                    className="w-full py-4 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 font-medium flex items-center justify-center hover:bg-white hover:border-blue-300 hover:text-blue-500 hover:shadow-sm transition-all bg-gray-50/50"
                >
                    <Plus size={20} className="mr-2" /> 할 일 추가하기
                </button>
            ) : (
                <div className="bg-white p-5 rounded-2xl shadow-xl border border-blue-100 animate-fade-in space-y-4 relative z-10">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-bold text-gray-900">새로운 할 일 작성</span>
                        <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-gray-600 bg-gray-50 p-1 rounded-full">
                            <X size={16} />
                        </button>
                    </div>

                    {/* Type Selection */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 mb-2 block">종류</label>
                        <div className="flex space-x-2">
                            {['CONCEPT', 'PRACTICE', 'REVIEW'].map((t) => (
                                <button
                                    key={t}
                                    onClick={() => {
                                        setNewTodoType(t as any);
                                        setNewTodoSubtitle(t === 'CONCEPT' ? 'Concept' : t === 'PRACTICE' ? 'Practice' : 'Review');
                                    }}
                                    className={`flex-1 py-2 rounded-lg text-[10px] font-bold transition-all uppercase tracking-wide border ${
                                        newTodoType === t
                                            ? getTypeActiveClasses(t) + ' border-transparent'
                                            : 'bg-white text-gray-400 border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Title Input */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 mb-1 block">제목</label>
                        <input 
                            autoFocus
                            type="text" 
                            placeholder="예: 구조 역학 기초" 
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder:text-gray-300 text-gray-900"
                            value={newTodoTitle}
                            onChange={(e) => setNewTodoTitle(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddTodo()}
                        />
                    </div>

                    {/* Subtitle & Time Row */}
                    <div className="flex space-x-3">
                        <div className="flex-[2]">
                             <label className="text-xs font-bold text-gray-500 mb-1 flex items-center"><AlignLeft size={10} className="mr-1"/> 세부 내용</label>
                             <input 
                                type="text" 
                                placeholder="예: Concept" 
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder:text-gray-300"
                                value={newTodoSubtitle}
                                onChange={(e) => setNewTodoSubtitle(e.target.value)}
                            />
                        </div>
                        <div className="flex-1">
                             <label className="text-xs font-bold text-gray-500 mb-1 flex items-center"><Clock size={10} className="mr-1"/> 시간(분)</label>
                             <input 
                                type="number" 
                                placeholder="30" 
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all text-center placeholder:text-gray-300"
                                value={newTodoTime}
                                onChange={(e) => setNewTodoTime(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex space-x-2 pt-2">
                        <button 
                            onClick={handleAddTodo}
                            className="flex-1 bg-gray-900 text-white py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-gray-200 hover:bg-black transition-colors"
                        >
                            추가하기
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* Full Calendar Modal */}
      {isCalendarOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setIsCalendarOpen(false)}></div>
              <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-sm relative z-10 animate-fade-in">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-gray-900">
                          {calendarViewDate.getFullYear()}년 {calendarViewDate.getMonth() + 1}월
                      </h3>
                      <div className="flex space-x-1">
                          <button onClick={() => handleMonthChange(-1)} className="p-1 rounded-full hover:bg-gray-100"><ChevronLeft size={20} /></button>
                          <button onClick={() => handleMonthChange(1)} className="p-1 rounded-full hover:bg-gray-100"><ChevronRight size={20} /></button>
                          <button onClick={() => setIsCalendarOpen(false)} className="p-1 rounded-full hover:bg-gray-100 ml-2 text-gray-400"><X size={20} /></button>
                      </div>
                  </div>
                  
                  <div className="grid grid-cols-7 gap-1 mb-2 text-center">
                      {weekDayNames.map(d => <div key={d} className="text-xs text-gray-400 font-medium py-1">{d}</div>)}
                  </div>
                  
                  <div className="grid grid-cols-7 gap-1">
                      {generateCalendarGrid().map((date, i) => {
                          if (!date) return <div key={`empty-${i}`} className="aspect-square"></div>;
                          
                          const isSelected = isSameDay(date, selectedDate);
                          const isToday = isSameDay(date, today);
                          
                          return (
                              <button
                                key={i}
                                onClick={() => handleDateSelect(date)}
                                className={`aspect-square rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                                    isSelected 
                                    ? 'bg-blue-600 text-white shadow-md' 
                                    : isToday 
                                        ? 'bg-blue-50 text-blue-600' 
                                        : 'text-gray-700 hover:bg-gray-100'
                                }`}
                              >
                                  {date.getDate()}
                              </button>
                          );
                      })}
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default Plan;
