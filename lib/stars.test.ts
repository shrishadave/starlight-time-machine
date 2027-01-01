
import { describe, expect, it } from 'vitest';
import { getStarById } from './stars';

describe('getStarById', () => {

  it('should return Sirius when given its correct ID', () => {
    const star = getStarById('sirius');

    expect(star).toBeDefined();
    expect(star?.id).toBe('sirius');
    expect(star?.name).toBe('Sirius');
  });

  it('should return undefined for an unknown star ID', () => {
    const star = getStarById('unknown-star');

    expect(star).toBeUndefined();
  });

});
