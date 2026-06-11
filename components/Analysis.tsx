
import React, { useEffect, useState, useMemo } from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, XAxis, Tooltip } from 'recharts';
import { Sparkles } from 'lucide-react';
import { getStudyInsight } from '../services/geminiService';
import { Question, TodoItem } from '../types';

interface AnalysisProps {
    questions: Question[];
    todos: TodoItem[];
    onAddTodo: (todo: TodoItem) => void;
}

const Analysis: React.FC<AnalysisProps> = ({ questions, todos, onAddTodo }) => {
  const [aiInsight, setAiInsight] = useState<string>("학습 데이터를 분석 중입니다...");
  const [loading, setLoading] = useState(false);

  // 1. Check if user has solved any questions
  const hasSolvedQuestions = useMemo(() => questions.some(q => q.userAnswer !== undefined), [questions]);

  // 2. Calculate Subject Achievement (Radar Data)
  const radarData = useMemo(() => {
    const subjects = ['계획', '구조', '시공', '법규', '환경']; // Main subjects
    const stats: Record<string, { total: number; correct: number }> = {};
    
    // Initialize
    subjects.forEach(s => stats[s] = { total: 0, correct: 0 });

    // Aggregate Data
    questions.forEach(q => {
        if (q.userAnswer !== undefined && stats[q.subject]) {
            stats[q.subject].total += 1;
            if (q.userAnswer === q.correctAnswer) {
                stats[q.subject].correct += 1;
            }
        }
    });

    // Format for Recharts
    return subjects.map(subject => {
        const { total, correct } = stats[subject];
        // If no questions solved, return 0
        const score = total === 0 ? 0 : Math.round((correct / total) * 100);
        return {
            subject,
            score,
            fullMark: 100
        };
    });
  }, [questions]);

  // 3. Calculate Weakest Subject & Strongest Subject
  const { weakestSubject, strongestSubject, weakScore } = useMemo(() => {
      if (!hasSolvedQuestions) {
          return { weakestSubject: null, strongestSubject: null, weakScore: 0 };
      }

      let minScore = 101;
      let maxScore = -1;
      let weak = '';
      let strong = '';

      radarData.forEach(item => {
          if (item.score < minScore) {
              minScore = item.score;
              weak = item.subject;
          }
          if (item.score > maxScore) {
              maxScore = item.score;
              strong = item.subject;
          }
      });
      
      // Fallback
      if (!weak && radarData.length > 0) weak = radarData[0].subject;
      if (!strong && radarData.length > 0) strong = radarData[0].subject;

      return { weakestSubject: weak, strongestSubject: strong, weakScore: minScore };
  }, [radarData, hasSolvedQuestions]);

  // 4. Extract Specific Wrong Topics for the Weakest Subject
  const wrongTopics = useMemo(() => {
    if (!weakestSubject) return [];
    
    return questions
        .filter(q => q.subject === weakestSubject && q.userAnswer !== undefined && q.userAnswer !== q.correctAnswer)
        .slice(0, 3) // Top 3 recent wrong questions
        // Try to extract tag like [계획-면적산정] -> 면적산정, or use full title
        .map(q => {
            const match = q.title.match(/\[.*-(.*?)\]/);
            return match ? match[1] : q.title;
        });
  }, [questions, weakestSubject]);

  // 5. Calculate Weekly Study Time (Bar Data)
  const weeklyData = useMemo(() => {
      const weekDays = ['월', '화', '수', '목', '금', '토', '일'];
      const jsDayToIdx = [6, 0, 1, 2, 3, 4, 5]; // Sun(0)->6, Mon(1)->0
      
      const dayHours = [0, 0, 0, 0, 0, 0, 0];
      const now = new Date();
      // Reset time portion of 'now' to end of day to include all of today's tasks
      now.setHours(23, 59, 59, 999); 
      
      const oneWeekAgo = new Date(now);
      oneWeekAgo.setDate(now.getDate() - 7);
      
      todos.forEach(todo => {
          if (todo.completed && todo.completedAt) {
              const d = new Date(todo.completedAt);
              // Check if within last 7 days
              if (d > oneWeekAgo && d <= now) {
                  const idx = jsDayToIdx[d.getDay()];
                  dayHours[idx] += (todo.time / 60);
              }
          }
      });

      return weekDays.map((day, idx) => ({
          day,
          hours: parseFloat(dayHours[idx].toFixed(1))
      }));
  }, [todos]);

  useEffect(() => {
    const fetchInsight = async () => {
        setLoading(true);
        try {
           if (!hasSolvedQuestions) {
               setAiInsight("아직 풀이한 문제가 없습니다. 문제를 풀어 학습 데이터를 쌓아보세요!");
           } else if (weakestSubject) {
               // Call AI with context
               const insight = await getStudyInsight(weakestSubject, weakScore, wrongTopics);
               setAiInsight(insight);
           }
        } catch (e) {
           if (weakestSubject) {
                setAiInsight(`"${weakestSubject}" 과목 성취도가 낮습니다. 집중 보완이 필요합니다.`);
           } else {
                setAiInsight("학습 데이터를 분석할 수 없습니다.");
           }
        } finally {
            setLoading(false);
        }
    };

    fetchInsight();
  }, [weakestSubject, weakScore, questions, wrongTopics, hasSolvedQuestions]);

  const handleAddInsightToPlan = () => {
      if (!weakestSubject) {
          alert("먼저 문제를 풀어 학습 데이터를 쌓아주세요.");
          return;
      }

      const newTodo: TodoItem = {
          id: Date.now(),
          type: 'REVIEW',
          title: `${weakestSubject} 집중 보완`,
          subtitle: 'AI Insight',
          time: 60,
          completed: false
      };
      onAddTodo(newTodo);
      alert(`"${weakestSubject} 집중 보완" 일정이 추가되었습니다.`);
  };

  return (
    <div className="p-6 pb-24">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">학습 분석</h1>

      {/* Radar Chart Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 mb-6">
        <h2 className="text-center text-sm font-bold text-gray-600 mb-2">과목별 성취도 (나의 데이터)</h2>
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                        name="Score"
                        dataKey="score"
                        stroke="#6366f1"
                        strokeWidth={2}
                        fill="#818cf8"
                        fillOpacity={0.4}
                    />
                </RadarChart>
            </ResponsiveContainer>
        </div>
        <div className="text-center mt-2 flex justify-center space-x-4">
            {weakestSubject ? (
                <>
                    <span className="text-xs text-gray-500">강점: <b className="text-blue-600">{strongestSubject}</b></span>
                    <span className="text-xs text-gray-500">약점: <b className="text-red-500">{weakestSubject}</b> ({weakScore}점)</span>
                </>
            ) : (
                <span className="text-xs text-gray-400">학습 데이터가 없습니다. 문제를 풀어보세요.</span>
            )}
        </div>
      </div>

      {/* AI Insight Card */}
      <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-6 shadow-lg shadow-indigo-200 mb-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-20">
            <Sparkles size={64} />
        </div>
        <div className="flex items-center space-x-2 mb-3">
            <Sparkles size={18} className="text-yellow-300" />
            <h3 className="font-bold text-base">AI 인사이트</h3>
        </div>
        <p className={`text-sm leading-relaxed text-indigo-100 mb-4 ${loading ? 'animate-pulse' : ''}`}>
            {aiInsight}
        </p>
        <button 
            onClick={handleAddInsightToPlan}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-xs font-bold py-2 px-4 rounded-lg transition-colors active:scale-95"
        >
            학습 계획에 추가
        </button>
      </div>

      {/* Bar Chart Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
        <h2 className="text-left text-sm font-bold text-gray-900 mb-6">주간 학습 시간 (최근 7일)</h2>
        <div className="h-48 w-full">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                    <XAxis 
                        dataKey="day" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12 }} 
                    />
                    <Tooltip 
                        cursor={{fill: '#f1f5f9'}}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(value: number) => [`${value} 시간`, '학습 시간']}
                    />
                    <Bar 
                        dataKey="hours" 
                        fill="#8b5cf6" 
                        radius={[4, 4, 4, 4]} 
                        barSize={12} 
                    />
                </BarChart>
             </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Analysis;
