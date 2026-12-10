import { MaskPipe } from './mask.pipe';

describe('MaskPipe', () => {
  const pipe = new MaskPipe();

  it('ne laisse visible que la première lettre', () => {
    expect(pipe.transform('ORACLE')).toBe('O*****');
  });

  it('garde la longueur du code', () => {
    expect(pipe.transform('LABYRINTHE')).toHaveLength(10);
  });

  it('accepte le nombre de lettres visibles et le caractère de masque', () => {
    expect(pipe.transform('ORACLE', 2, '•')).toBe('OR••••');
  });

  it('renvoie une chaîne vide pour une valeur absente', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
