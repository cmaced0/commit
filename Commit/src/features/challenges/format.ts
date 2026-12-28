import type { Challenge } from './types';

export const formatMoney = (cents: number) => `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;

export function valueLabel(challenge: Challenge): string {
  if (challenge.type === 'money') return formatMoney(challenge.amount ?? 0);
  if (challenge.type === 'cubies') return `${challenge.amount ?? 0} cubies`;
  return challenge.rewardName ?? 'Reward';
}