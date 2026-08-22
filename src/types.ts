export type QuestionType =
  | "single_choice"
  | "multi_choice"
  | "short_text"
  | "long_text"
  | "scale"
  | "balance";

export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue>;
export type ThemeId = "minimal" | "editorial" | "casual" | "dark";

export interface Question {
  id: string;
  sectionId: string;
  order: number;
  type: QuestionType;
  question: string;
  options?: string[];
  maxSelections?: number;
  maxLength?: number;
  placeholder?: string;
  helper?: string;
  scaleMin?: number;
  scaleMax?: number;
  scaleMinLabel?: string;
  scaleMaxLabel?: string;
}

export interface SurveySection {
  id: string;
  order: number;
  title: string;
  description?: string;
}

export interface QuestionBank {
  version: string;
  relationshipId: string;
  relationshipLabel: string;
  sections: SurveySection[];
  questions: Question[];
}

export interface Draft {
  version: 1;
  name: string;
  mbti?: string;
  answers: Answers;
  skipped: string[];
  theme: ThemeId;
  updatedAt: string;
}

export interface SharePayload {
  version: 1;
  relationshipId: string;
  name: string;
  mbti?: string;
  answers: Answers;
  skipped: string[];
  theme: ThemeId;
}

export interface Progress {
  completed: number;
  total: number;
  percent: number;
  remaining: number;
}

export interface VisibleSection {
  section: SurveySection;
  questions: Question[];
}
