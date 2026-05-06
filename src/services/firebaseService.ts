import { collection, getDocs, addDoc, query, where, Timestamp, orderBy } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { p3QuestionsData } from '../data/questions';

const QUESTIONS_COLLECTION = 'questions';
const SCORES_COLLECTION = 'scores';

export const firebaseService = {
  // --- Questions ---
  async getQuestions(certificateName: string) {
    const q = query(collection(db, QUESTIONS_COLLECTION), where("certificate_name", "==", certificateName));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async addQuestion(questionData: any) {
    const docRef = await addDoc(collection(db, QUESTIONS_COLLECTION), questionData);
    return docRef.id;
  },

  async getAllQuestions() {
    const snapshot = await getDocs(collection(db, QUESTIONS_COLLECTION));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async seedQuestionsIfEmpty() {
    const questions = await this.getQuestions("P3.express");
    if (questions.length === 0) {
      console.log("Seeding initial questions...");
      for (const q of p3QuestionsData) {
        await this.addQuestion(q);
      }
      return true;
    }
    return false;
  },

  async forceSeedQuestions() {
    console.log("Deleting old questions and re-seeding...");
    const questions = await this.getQuestions("P3.express");
    
    // Delete old questions
    const { deleteDoc, doc } = await import('firebase/firestore');
    for (const q of questions) {
      await deleteDoc(doc(db, QUESTIONS_COLLECTION, q.id));
    }
    
    // Add new questions
    for (const q of p3QuestionsData) {
      await this.addQuestion(q);
    }
    return true;
  },

  // --- Scores ---
  async saveScore(studentName: string, certificateName: string, score: number, total: number) {
    await addDoc(collection(db, SCORES_COLLECTION), {
      student_name: studentName,
      certificate_name: certificateName,
      score,
      total,
      timestamp: Timestamp.now()
    });
  },

  async getScores() {
    const q = query(collection(db, SCORES_COLLECTION), orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }
};
