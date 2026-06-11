
export type Difficulty = '상' | '중' | '하';
export type Subject = '계획' | '구조' | '환경' | '법규' | '시공' | '윤리';

export interface Question {
  id: number;
  year: number;
  subject: Subject;
  difficulty: Difficulty;
  title: string;
  options: string[];
  correctAnswer: number; // Index 0-3
  explanation: string;
  userAnswer?: number; // Index of selected option, undefined if not solved
}

export interface TodoItem {
  id: number;
  type: 'CONCEPT' | 'PRACTICE' | 'REVIEW';
  title: string;
  subtitle: string;
  time: number; // minutes
  completed: boolean;
  completedAt?: string; // ISO Date string
}

export interface ChartData {
  subject: string;
  score: number;
  fullMark: number;
}

export interface WeeklyData {
  day: string;
  hours: number;
}

export interface ExamResult {
  id: string;
  date: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  userAnswers: Record<number, number>;
}

export enum Tab {
  HOME = 'home',
  MATERIALS = 'materials',
  PLAN = 'plan',
  ANALYSIS = 'analysis'
}
