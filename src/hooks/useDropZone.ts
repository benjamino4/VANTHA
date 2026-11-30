import { useCallback, useRef, useState } from 'react';

export interface Point2D {
  x: number;
  y: number;
}

export function useDropZone(extraHitRadius = 22) {
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const [isOver, setIsOver] = useState(false);

  const isPointInside = useCallback(
    (point: Point2D): boolean => {
      const el = dropZoneRef.current;
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      return (
        point.x >= rect.left - extraHitRadius &&
        point.x <= rect.right + extraHitRadius &&
        point.y >= rect.top - extraHitRadius &&
        point.y <= rect.bottom + extraHitRadius
      );
    },
    [extraHitRadius]
  );

  const updateHover = useCallback(
    (point: Point2D): boolean => {
      const hit = isPointInside(point);
      setIsOver(hit);
      return hit;
    },
    [isPointInside]
  );

  const checkDrop = useCallback(
    (point: Point2D): boolean => {
      const hit = isPointInside(point);
      setIsOver(false);
      return hit;
    },
    [isPointInside]
  );

  const resetHover = useCallback(() => {
    setIsOver(false);
  }, []);

  return {
    dropZoneRef,
    isOver,
    isPointInside,
    updateHover,
    checkDrop,
    resetHover,
  };
}
