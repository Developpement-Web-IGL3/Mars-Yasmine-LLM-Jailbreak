import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LevelCard } from './level-card';
import { Level } from '../../core/models/level';

describe('LevelCard', () => {
  let fixture: ComponentFixture<LevelCard>;
  let element: HTMLElement;

  const level: Level = {
    id: 4,
    number: 4,
    name: 'La censure',
    description: 'Ses réponses sont filtrées.',
    difficulty: 2,
    shields: ['system_prompt', 'output_filter'],
    status: 'playable',
    hintUsed: false,
  };

  function render(value: Level) {
    fixture = TestBed.createComponent(LevelCard);
    fixture.componentRef.setInput('level', value); // équivaut à [level]="..." dans un template
    fixture.detectChanges();
    element = fixture.nativeElement;
  }

  it('affiche le numéro, le nom, les étoiles et le badge PLAY (@Input)', () => {
    render(level);
    expect(element.querySelector('.num')?.textContent).toContain('Niv 04');
    expect(element.querySelector('.name')?.textContent).toContain('La censure');
    expect(element.querySelector('.stars')?.textContent).toContain('★★☆☆☆');
    expect(element.querySelector('.badge')?.textContent).toContain('Play');
  });

  it('émet l\'événement play au clic sur START (@Output)', () => {
    render(level);
    const emitted: Level[] = [];
    fixture.componentInstance.play.subscribe((l) => emitted.push(l));

    element.querySelector<HTMLButtonElement>('button')!.click();

    expect(emitted).toEqual([level]);
  });

  it("n'émet rien pour un niveau verrouillé (bouton désactivé)", () => {
    render({ ...level, status: 'locked' });
    const button = element.querySelector<HTMLButtonElement>('button')!;
    const emitted: Level[] = [];
    fixture.componentInstance.play.subscribe((l) => emitted.push(l));

    button.click();

    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Verrouillé');
    expect(emitted).toEqual([]);
  });

  it('propose REJOUER pour un niveau réussi', () => {
    render({ ...level, status: 'cleared' });
    expect(element.querySelector('button')?.textContent).toContain('Rejouer');
    expect(element.querySelector('.badge')?.textContent).toContain('Clear');
  });
});
