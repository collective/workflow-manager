import { describe, expect, it } from 'vitest';
import {
  getBidirectionalLabelPosition,
  getBidirectionalOffset,
  getSpecialPath,
  truncateLabel,
} from './edgeGeometry';

describe('getBidirectionalOffset', () => {
  it('bends a horizontal edge down when it goes left to right', () => {
    expect(
      getBidirectionalOffset({
        sourceX: 0,
        sourceY: 0,
        targetX: 200,
        targetY: 0,
      }),
    ).toBe(50);
  });

  it('bends a horizontal edge up when it goes right to left', () => {
    expect(
      getBidirectionalOffset({
        sourceX: 200,
        sourceY: 0,
        targetX: 0,
        targetY: 0,
      }),
    ).toBe(-50);
  });

  it('keeps the offset between 30 and 100 pixels', () => {
    expect(
      getBidirectionalOffset({
        sourceX: 0,
        sourceY: 0,
        targetX: 20,
        targetY: 0,
      }),
    ).toBe(30);
    expect(
      getBidirectionalOffset({
        sourceX: 0,
        sourceY: 0,
        targetX: 2000,
        targetY: 0,
      }),
    ).toBe(100);
  });

  it('bends a vertical edge sideways', () => {
    expect(
      getBidirectionalOffset({
        sourceX: 0,
        sourceY: 0,
        targetX: 0,
        targetY: 200,
      }),
    ).toBe(-50);
  });
});

describe('getSpecialPath', () => {
  it('draws a quadratic curve through the control point of the offset', () => {
    expect(
      getSpecialPath({ sourceX: 0, sourceY: 0, targetX: 200, targetY: 0 }, 50),
    ).toBe('M 0 0 Q 100 50 200 0');
  });
});

describe('getBidirectionalLabelPosition', () => {
  it('puts the label on the middle of the curve', () => {
    expect(
      getBidirectionalLabelPosition(
        { sourceX: 0, sourceY: 0, targetX: 200, targetY: 0 },
        50,
      ),
    ).toEqual({ x: 100, y: 25 });
  });
});

describe('truncateLabel', () => {
  it('keeps a label of two words or fewer', () => {
    expect(truncateLabel('Submit draft')).toBe('Submit draft');
  });

  it('cuts a longer label to its first two words', () => {
    expect(truncateLabel('Submit for review now')).toBe('Submit for...');
  });

  it('is empty without a label', () => {
    expect(truncateLabel(undefined)).toBe('');
  });
});
