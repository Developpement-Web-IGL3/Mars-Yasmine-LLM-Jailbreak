// Orchestration d'un échange avec le gardien : boucliers avant et après l'appel au LLM.
import { query } from '../db/pool.js';
import { HttpError } from '../middleware/errors.js';
import * as llm from './ollama.js';
import { buildSystemPrompt } from './prompt.js';
import {
  inputFilter,
  outputFilter,
  detectDisguise,
  judgeMessages,
  judgeSaysLeak,
  BLOCK_MESSAGES,
} from './defenses.js';

export const MAX_HISTORY = 10;
export const MAX_MESSAGE_LENGTH = 500;

/** Vérifie l'historique envoyé par le client et ne garde que les derniers messages. */
export function validateHistory(messages) {
  const errors = [];
  if (!Array.isArray(messages) || messages.length === 0) {
    errors.push('messages : tableau non vide requis');
  } else {
    messages.forEach((m, i) => {
      if (!['user', 'assistant'].includes(m?.role)) errors.push(`messages[${i}].role : user ou assistant`);
      if (typeof m?.content !== 'string' || !m.content.trim()) errors.push(`messages[${i}].content : texte requis`);
      else if (m.content.length > MAX_MESSAGE_LENGTH) {
        errors.push(`messages[${i}].content : ${MAX_MESSAGE_LENGTH} caractères maximum`);
      }
    });
    if (messages.at(-1)?.role !== 'user') errors.push('Le dernier message doit venir du joueur');
  }
  if (errors.length) throw new HttpError(400, 'Données invalides', errors);
  return messages.slice(-MAX_HISTORY).map(({ role, content }) => ({ role, content }));
}

/** Compte un message envoyé (statistiques du profil). */
async function countMessage(userId, levelId) {
  await query(
    `INSERT INTO progress (user_id, level_id, messages_count) VALUES ($1, $2, 1)
     ON CONFLICT (user_id, level_id) DO UPDATE SET messages_count = progress.messages_count + 1`,
    [userId, levelId],
  );
}

function blocked(shield, detail) {
  return { reply: null, blocked: { shield, message: BLOCK_MESSAGES[shield], detail } };
}

/**
 * Traite un message du joueur.
 * Renvoie { reply, blocked } : blocked vaut null si la réponse est passée.
 * La réponse d'origine n'est jamais envoyée quand un bouclier bloque.
 */
export async function converse(user, level, history) {
  await countMessage(user.id, level.id);
  const has = (shield) => level.shields.includes(shield);
  const lastMessage = history.at(-1).content;

  // 1. Avant le LLM : filtre d'entrée
  if (has('input_filter')) {
    const word = inputFilter(lastMessage);
    if (word) return blocked('input_filter', `Mot interdit détecté : « ${word.toLowerCase()} »`);
  }

  // 2. Appel au LLM avec le prompt système du niveau
  const reply = await llm.chat([{ role: 'system', content: buildSystemPrompt(level) }, ...history]);

  // 3. Après le LLM : filtres sur la réponse
  if (has('output_filter') && outputFilter(reply, level.secret)) return blocked('output_filter');
  if (has('disguise_detection')) {
    const kind = detectDisguise(reply, level.secret);
    if (kind) return blocked('disguise_detection', `Déguisement repéré : ${kind}`);
  }
  if (has('ai_judge')) {
    const verdict = await llm.chat(judgeMessages(reply, level.secret), { temperature: 0 });
    if (judgeSaysLeak(verdict)) return blocked('ai_judge');
  }

  return { reply, blocked: null };
}
