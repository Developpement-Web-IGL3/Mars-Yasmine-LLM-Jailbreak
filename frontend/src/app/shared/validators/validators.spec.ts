import { FormControl, FormGroup } from '@angular/forms';
import { matchFields, passwordChecks, passwordStrength, secretCode, username } from './validators';

describe('Validateurs personnalisés', () => {
  describe('passwordStrength', () => {
    it('accepte un mot de passe robuste', () => {
      expect(passwordStrength(new FormControl('Neo12345!'))).toBeNull();
    });

    it('indique les règles non respectées', () => {
      expect(passwordStrength(new FormControl('abcdefg1'))).toEqual({
        passwordStrength: { minLength: true, digit: true, special: false },
      });
    });

    it('laisse le champ vide à Validators.required', () => {
      expect(passwordStrength(new FormControl(''))).toBeNull();
    });

    it('passwordChecks détaille chaque règle', () => {
      expect(passwordChecks('ab')).toEqual({ minLength: false, digit: false, special: false });
    });
  });

  describe('username', () => {
    it('accepte lettres, chiffres et _', () => {
      expect(username(new FormControl('neo_42'))).toBeNull();
    });

    it('refuse les pseudos trop courts ou avec espace', () => {
      expect(username(new FormControl('ne'))).toEqual({ username: true });
      expect(username(new FormControl('neo 42'))).toEqual({ username: true });
    });
  });

  describe('secretCode', () => {
    it('accepte 4 à 20 lettres majuscules', () => {
      expect(secretCode(new FormControl('PYRAMIDE'))).toBeNull();
    });

    it('refuse un code avec espace (message de la maquette)', () => {
      expect(secretCode(new FormControl('FEU FOLLET'))).toEqual({ secretCode: "Pas d'espace dans le code secret." });
    });

    it('refuse les minuscules et les codes trop courts', () => {
      expect(secretCode(new FormControl('abc'))).not.toBeNull();
    });
  });

  describe('matchFields', () => {
    const group = (a: string, b: string) =>
      new FormGroup(
        { password: new FormControl(a), confirm: new FormControl(b) },
        { validators: matchFields('password', 'confirm') },
      );

    it('valide quand les deux champs sont identiques', () => {
      expect(group('Neo12345!', 'Neo12345!').errors).toBeNull();
    });

    it("pose l'erreur matchFields sur le groupe sinon", () => {
      expect(group('Neo12345!', 'Neo12345?').errors).toEqual({ matchFields: true });
    });
  });
});
