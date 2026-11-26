import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { PropState } from "../../src/schema/manifest";
import { SPRINGS } from "../../src/theme/theme";

export interface PropRigProps {
  state?: PropState;
  initialState?: PropState;
  triggerFrame?: number;
  label?: string;
  flipX?: boolean;
  scale?: number;
  isSpeaking?: boolean;
}

export interface PropRegistryEntry {
  name: string;
  component: React.FC<PropRigProps>;
  states: readonly PropState[];
  defaultSfx?: string;
  description: string;
  aliases?: readonly string[];
}

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/**
 * Helper hook for rigged props that transition between an initial state and a target state
 * at `triggerFrame` using Remotion spring physics.
 */
export function useRigTransition(
  isTargetActive: boolean,
  wasInitiallyActive: boolean,
  triggerFrame = 0,
  springConfig: { damping: number; stiffness: number; mass: number } = SPRINGS.snap
): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (isTargetActive === wasInitiallyActive) {
    return isTargetActive ? 1 : 0;
  }

  if (triggerFrame <= 0 && !wasInitiallyActive && isTargetActive) {
    // Animate smoothly from frame 0 when no explicit triggerFrame was set
    return spring({
      frame,
      fps,
      config: springConfig,
    });
  }

  const raw = spring({
    frame: Math.max(0, frame - triggerFrame),
    fps,
    config: springConfig,
  });

  if (frame < triggerFrame) {
    return wasInitiallyActive ? 1 : 0;
  }

  return isTargetActive ? raw : 1 - raw;
}

/**
 * Resolves the currently active state at the current frame.
 */
export function useActivePropState(
  state: PropState | undefined,
  initialState: PropState | undefined,
  triggerFrame = 0,
  fallback: PropState = "idle"
): PropState {
  const frame = useCurrentFrame();
  const target = state ?? initialState ?? fallback;
  const start = initialState ?? fallback;
  if (triggerFrame > 0 && frame < triggerFrame) {
    return start;
  }
  return target;
}

/**
 * Builds the outer SVG transform string for scale + optional horizontal flip.
 */
export function propTransform(scale = 1, flipX = false): string {
  const sx = flipX ? -scale : scale;
  return `scale(${sx}, ${scale})`;
}
