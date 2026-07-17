export type Lang = 'es' | 'en';
export type Bilingual = { es: string; en: string };
export type QuizOption = { text: Bilingual; correct?: boolean };
export type QuizQuestion = { question: Bilingual; options: QuizOption[]; explanation: Bilingual };
export type ExamQuestion = QuizQuestion & { id: string };
export type ModuleExam = {
  title: Bilingual;
  intro: Bilingual;
  passingScore: number;
  questions: ExamQuestion[];
};
export type Lesson = {
  id: string;
  title: Bilingual;
  summary: Bilingual;
  explanation: Bilingual[];
  example: Bilingual;
  analogy: Bilingual;
  safePractice?: Bilingual;
  keyWords: Array<{ term: string; meaning: Bilingual }>;
  objectives?: Bilingual[];
  lab?: Bilingual;
  checklist?: Bilingual[];
  references?: string[];
  quiz: QuizQuestion;
};
export type CourseModule = {
  id: string;
  icon: string;
  title: Bilingual;
  description: Bilingual;
  lessons: Lesson[];
  exam?: ModuleExam;
};
