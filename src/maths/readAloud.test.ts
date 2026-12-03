import { describe, expect, it } from 'vitest';
import { choiceLines, questionLine } from './readAloud';

describe('Hear it', () => {
  it('reads the spoken line, adding the instruction only when the line is not a question', () => {
    expect(questionLine({ parts: ['After 3 comes ?'], spoken: 'What number comes after 3?', prompt: 'What number comes next?' })).toBe('What number comes after 3?');
    expect(questionLine({ parts: ['0.5', '= ?'], spoken: '0 point 5 as a fraction', prompt: 'Write it as a fraction.' })).toBe('0 point 5 as a fraction. Write it as a fraction.');
    expect(questionLine({ parts: ['7', '+', '8', '=', '?'] })).toBe('7 + 8 = ?');
  });

  it('reads word and number choices, never picture ones', () => {
    expect(choiceLines({ parts: [], choiceLabels: ['Tuesday', 'Monday', '3/4', '4th'] })).toEqual(['Tuesday.', 'Monday.', '3 quarters.', '4th.']);
    expect(choiceLines({ parts: [], choiceLabels: ['🐱', '🐶', '🐟', '🐦'] })).toEqual([]);
    expect(choiceLines({ parts: [] })).toEqual([]);
  });
});
