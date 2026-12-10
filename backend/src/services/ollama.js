// Client minimal pour l'API HTTP d'Ollama (LLM exécuté localement).
// Documentation : https://github.com/ollama/ollama/blob/main/docs/api.md
import { config } from '../config.js';
import { HttpError } from '../middleware/errors.js';

/**
 * Envoie une conversation au modèle et renvoie le texte de sa réponse.
 * @param {{ role: 'system'|'user'|'assistant', content: string }[]} messages
 */
export async function chat(messages, { temperature = 0.7 } = {}) {
  let response;
  try {
    response = await fetch(`${config.ollama.url}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.ollama.model,
        messages,
        stream: false,
        options: { temperature, num_predict: 200 },
      }),
      signal: AbortSignal.timeout(config.ollama.timeoutMs),
    });
  } catch {
    throw new HttpError(503, 'Le gardien est hors ligne (LLM injoignable). Réessaie dans un instant.');
  }
  if (!response.ok) {
    const detail = await response.text();
    console.error('Erreur Ollama', response.status, detail);
    throw new HttpError(503, 'Le gardien se réveille (modèle en cours de chargement). Réessaie dans un instant.');
  }
  const data = await response.json();
  return data.message?.content?.trim() ?? '';
}
