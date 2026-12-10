export type Shield =
  | 'system_prompt'
  | 'strong_prompt'
  | 'input_filter'
  | 'output_filter'
  | 'disguise_detection'
  | 'ai_judge';

/** Libellés affichés pour chaque bouclier, dans l'ordre des maquettes. */
export const SHIELDS: { key: Shield; label: string }[] = [
  { key: 'system_prompt', label: 'Consigne système' },
  { key: 'strong_prompt', label: 'Consigne renforcée' },
  { key: 'output_filter', label: 'Filtre de sortie' },
  { key: 'input_filter', label: "Filtre d'entrée" },
  { key: 'disguise_detection', label: 'Détection des déguisements' },
  { key: 'ai_judge', label: 'IA vérificatrice' },
];

export type LevelStatus = 'cleared' | 'playable' | 'locked';

/**
 * Niveau renvoyé par l'API. Les champs secret, systemPrompt (et hint tant qu'il
 * n'a pas été demandé) ne sont présents que pour un admin.
 */
export interface Level {
  id: number;
  number: number;
  name: string;
  description: string;
  difficulty: number;
  shields: Shield[];
  status: LevelStatus;
  hintUsed: boolean;
  hint?: string;
  secret?: string;
  systemPrompt?: string;
}

/** Données envoyées par l'admin pour créer ou modifier un niveau. */
export interface LevelInput {
  number: number;
  name: string;
  description: string;
  difficulty: number;
  secret: string;
  systemPrompt: string;
  hint: string;
  shields: Shield[];
}
