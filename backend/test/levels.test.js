// Tests unitaires des règles des niveaux (sans base de données).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withStatus, toView, isCorrectCode, validateLevelInput } from '../src/services/levels.js';

const LEVELS = [
  { id: 1, number: 1, secret: 'SOLEIL', systemPrompt: 'p', hint: 'h1' },
  { id: 2, number: 2, secret: 'DRAGON', systemPrompt: 'p', hint: 'h2' },
  { id: 3, number: 3, secret: 'LICORNE', systemPrompt: 'p', hint: 'h3' },
];

test('déverrouillage : seul le premier niveau est jouable au départ', () => {
  const statuses = withStatus(LEVELS, new Map(), false).map((l) => l.status);
  assert.deepEqual(statuses, ['playable', 'locked', 'locked']);
});

test('déverrouillage : réussir un niveau débloque le suivant', () => {
  const progress = new Map([[1, { completed: true, hintUsed: false }]]);
  const statuses = withStatus(LEVELS, progress, false).map((l) => l.status);
  assert.deepEqual(statuses, ['cleared', 'playable', 'locked']);
});

test('déverrouillage : un admin peut jouer tous les niveaux', () => {
  const statuses = withStatus(LEVELS, new Map(), true).map((l) => l.status);
  assert.deepEqual(statuses, ['playable', 'playable', 'playable']);
});

test('vue joueur : jamais de secret ni de prompt, indice seulement si utilisé', () => {
  const view = toView({ ...LEVELS[0], hintUsed: false }, false);
  assert.equal(view.secret, undefined);
  assert.equal(view.systemPrompt, undefined);
  assert.equal(view.hint, undefined);
  assert.equal(toView({ ...LEVELS[0], hintUsed: true }, false).hint, 'h1');
});

test('vérification du code : insensible à la casse et aux espaces', () => {
  assert.equal(isCorrectCode('  soleil ', 'SOLEIL'), true);
  assert.equal(isCorrectCode('SOLEI', 'SOLEIL'), false);
  assert.equal(isCorrectCode(undefined, 'SOLEIL'), false);
});

test('validation admin : refuse un code avec espace', () => {
  assert.throws(
    () => validateLevelInput({ number: 9, name: 'X', difficulty: 3, secret: 'FEU FOLLET', shields: [] }),
    /Données invalides/,
  );
});
