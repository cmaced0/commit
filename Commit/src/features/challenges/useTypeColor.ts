import { useAppearance } from '@/features/appearance/useAppearance';
import type { ChallengeType } from './types';

/** cubies = secondary, connected reward = primary, money = green. */
export function useTypeColor() {
  const { primary, secondary } = useAppearance();
  // Arcade's primary is already green, so money turns cyan there.
  const money = primary.toUpperCase() === '#39FF88' ? '#22D3EE' : '#39FF88';
  return (type: ChallengeType) =>
    type === 'money' ? money : type === 'cubies' ? secondary : primary;
}