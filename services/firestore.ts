
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { Question, TodoItem, ExamResult } from "../types";
import { INITIAL_TODOS, QUESTIONS } from "../constants";

export interface UserData {
  name: string;
  email: string;
  todos: TodoItem[];
  questions: Question[];
  examResults: ExamResult[];
}

// Initialize user data for new users
export const initializeUserData = async (uid: string, name: string, email: string) => {
  const userRef = doc(db, "users", uid);
  const initialData: UserData = {
    name,
    email,
    todos: INITIAL_TODOS,
    questions: QUESTIONS,
    examResults: []
  };
  
  await setDoc(userRef, initialData);
  return initialData;
};

// Fetch user data
export const getUserData = async (uid: string): Promise<UserData | null> => {
  const userRef = doc(db, "users", uid);
  const docSnap = await getDoc(userRef);

  if (docSnap.exists()) {
    return docSnap.data() as UserData;
  } else {
    return null;
  }
};

// Save Todos
export const saveTodos = async (uid: string, todos: TodoItem[]) => {
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, { todos });
};

// Save Questions
export const saveQuestions = async (uid: string, questions: Question[]) => {
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, { questions });
};

// Save Exam Results
export const saveExamResults = async (uid: string, examResults: ExamResult[]) => {
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, { examResults });
};
