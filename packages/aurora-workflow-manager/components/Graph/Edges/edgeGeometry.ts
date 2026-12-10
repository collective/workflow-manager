/**
 * The geometry of the edges of the graph, as plain numbers: no React, so it
 * can be tested alone.
 */

export interface EdgeEnds {
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
}

/**
 * How far the control point of a curved edge sits from the straight line
 * between its ends: a quarter of the distance, between 30 and 100 pixels.
 */
export function getBidirectionalOffset({
  sourceX,
  sourceY,
  targetX,
  targetY,
}: EdgeEnds): number {
  const horizontalDistance = Math.abs(sourceX - targetX);
  const verticalDistance = Math.abs(sourceY - targetY);
  const distance = Math.hypot(horizontalDistance, verticalDistance);
  const baseOffset = Math.min(Math.max(distance * 0.25, 30), 100);

  if (horizontalDistance >= verticalDistance) {
    return sourceX <= targetX ? baseOffset : -baseOffset;
  }

  return sourceY <= targetY ? -baseOffset : baseOffset;
}

/** The control point of the curve, shifted from the middle of the ends. */
export function getBidirectionalControlPoint(
  { sourceX, sourceY, targetX, targetY }: EdgeEnds,
  offset: number,
): { x: number; y: number } {
  const centerX = (sourceX + targetX) / 2;
  const centerY = (sourceY + targetY) / 2;
  const horizontalDistance = Math.abs(sourceX - targetX);
  const verticalDistance = Math.abs(sourceY - targetY);

  if (horizontalDistance >= verticalDistance) {
    return { x: centerX, y: centerY + offset };
  }

  return { x: centerX + offset, y: centerY };
}

/** The SVG path of a curved edge: a quadratic curve through the control point. */
export function getSpecialPath(ends: EdgeEnds, offset: number): string {
  const { sourceX, sourceY, targetX, targetY } = ends;
  const controlPoint = getBidirectionalControlPoint(ends, offset);
  return `M ${sourceX} ${sourceY} Q ${controlPoint.x} ${controlPoint.y} ${targetX} ${targetY}`;
}

/** The middle of the curve, where the label of the edge goes. */
export function getBidirectionalLabelPosition(
  ends: EdgeEnds,
  offset: number,
): { x: number; y: number } {
  const { sourceX, sourceY, targetX, targetY } = ends;
  const controlPoint = getBidirectionalControlPoint(ends, offset);
  const t = 0.5;
  const oneMinusT = 1 - t;

  return {
    x:
      oneMinusT * oneMinusT * sourceX +
      2 * oneMinusT * t * controlPoint.x +
      t * t * targetX,
    y:
      oneMinusT * oneMinusT * sourceY +
      2 * oneMinusT * t * controlPoint.y +
      t * t * targetY,
  };
}

/** The label of an edge, cut to its first two words and an ellipsis. */
export function truncateLabel(label: string | undefined): string {
  if (!label) return '';
  const words = label.split(' ');
  if (words.length > 2) {
    return `${words.slice(0, 2).join(' ')}...`;
  }
  return label;
}
