import { Shield } from './level';

/** Message envoyé au LLM (format de l'API). */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  reply: string | null;
  blocked: { shield: Shield; message: string; detail?: string } | null;
}

export interface VerifyResponse {
  success: boolean;
  nextLevelId: number | null;
}

/** Ligne affichée dans la fenêtre de chat. */
export type ChatLine =
  | { kind: 'player'; text: string }
  | { kind: 'guardian'; text: string }
  | { kind: 'blocked'; shield: Shield; text: string; detail?: string }
  | { kind: 'system'; text: string };
