export type PartyId =
  | "ap"
  | "frp"
  | "h"
  | "sv"
  | "sp"
  | "r"
  | "mdg"
  | "krf"
  | "v";

export type Domain =
  | "economy"
  | "climate"
  | "immigration"
  | "healthcare"
  | "education"
  | "foreign_policy"
  | "procedural";

export type QuestionType = "position_knowledge" | "procedural_knowledge";

export type OptionId = "a" | "b" | "c" | "d";

export interface Party {
  id: PartyId;
  name_no: string;
  short_no: string;
  ideology_no: string;
  seats_2025_2029: number;
  color: string;
}

export interface DomainMeta {
  id: Domain;
  label_no: string;
  description_no: string;
}

export interface Source {
  type: "party_program" | "stortinget_vote" | "news" | "official_document";
  citation: string;
  url?: string;
}

export interface Option {
  id: OptionId;
  text_no: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  domain: Domain;
  associated_party: PartyId | null;
  in_short: boolean;
  question_no: string;
  options: Option[];
  correct_answer: OptionId;
  explanation_no: string;
  source: Source;
  version: string;
  added: string;
}

export interface UserAnswer {
  question_id: string;
  selected_option: OptionId;
  is_correct: boolean;
  time_ms: number;
}

export interface QuizResult {
  total_questions: number;
  correct: number;
  by_domain: Record<Domain, { correct: number; total: number }>;
  by_party: Record<PartyId, { correct: number; total: number }>;
  answers: UserAnswer[];
}
