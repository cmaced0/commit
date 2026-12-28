import type { Challenge, ChallengeCommit } from './types';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Your numbers. Money and cubies count what you earned in the last 7 days. */
export function weekStats(
  challenges: Challenge[],
  commits: ChallengeCommit[],
  userId: string,
  now = Date.now(),
) {
  const byId = new Map(challenges.map((c) => [c.id, c]));
  let done = 0;
  let open = 0;
  let money = 0;
  let cubies = 0;

  for (const commit of commits) {
    if (commit.receiverId !== userId) continue;
    if (commit.status === 'accepted') open += 1;
    if (commit.status !== 'completed' || !commit.completedAt) continue;
    if (now - Date.parse(commit.completedAt) > WEEK_MS) continue;

    done += 1;
    const challenge = byId.get(commit.challengeId);
    const value = commit.amountSnapshot ?? challenge?.amount ?? 0;
    if (challenge?.type === 'money') money += value;
    if (challenge?.type === 'cubies') cubies += value;
  }

  return { done, open, money, cubies };
}