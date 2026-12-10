export type Role = 'player' | 'admin';

/** Utilisateur tel que renvoyé par l'API (jamais de mot de passe). */
export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
  createdAt: string;
}

/** Utilisateur avec ses statistiques (profil, tableau admin). */
export interface UserWithStats extends User {
  levelsCompleted: number;
  totalLevels: number;
  hintsUsed: number;
  messagesSent: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  username: string;
}

/** Création par un admin. */
export interface UserInput extends RegisterInput {
  role: Role;
}

/** Modification : tous les champs sont facultatifs. */
export type UserUpdate = Partial<UserInput>;
