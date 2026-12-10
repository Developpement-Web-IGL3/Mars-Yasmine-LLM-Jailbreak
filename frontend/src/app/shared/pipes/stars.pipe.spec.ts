import { StarsPipe } from './stars.pipe';

describe('StarsPipe', () => {
  const pipe = new StarsPipe();

  it('affiche la difficulté sur 5 étoiles', () => {
    expect(pipe.transform(2)).toBe('★★☆☆☆');
    expect(pipe.transform(5)).toBe('★★★★★');
  });

  it('borne les valeurs hors limites', () => {
    expect(pipe.transform(9)).toBe('★★★★★');
    expect(pipe.transform(-1)).toBe('☆☆☆☆☆');
  });
});
