import { describe, expect, it } from 'vitest';
import { polygonGeometriesOverlap } from '../site-repository.js';

function polygon(x1: number, y1: number, x2: number, y2: number) {
  return { type: 'Polygon' as const, coordinates: [[[x1,y1],[x2,y1],[x2,y2],[x1,y2],[x1,y1]] as [number,number][]] };
}

describe('site polygon overlap review', () => {
  it('flags crossing, touching and contained polygons for review', () => {
    expect(polygonGeometriesOverlap(polygon(0,0,2,2), polygon(1,1,3,3))).toBe(true);
    expect(polygonGeometriesOverlap(polygon(0,0,2,2), polygon(2,0,4,2))).toBe(true);
    expect(polygonGeometriesOverlap(polygon(0,0,4,4), polygon(1,1,2,2))).toBe(true);
  });

  it('keeps separated parcels distinct', () => {
    expect(polygonGeometriesOverlap(polygon(0,0,1,1), polygon(2,2,3,3))).toBe(false);
  });
});
