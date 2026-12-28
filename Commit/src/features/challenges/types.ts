export type ChallengeType = 'cubies' | 'money' | 'connected';
export type CommitStatus = 'sent' | 'accepted' | 'declined' | 'cancelled' | 'completed';

export type Challenge = {
  id: string;
  name: string;
  description: string | null;
  type: ChallengeType;
  amount: number | null; // cubies, or cents for money
  rewardName: string | null;
  createdBy: string | null;
};

export type ChallengeCommit = {
  id: string;
  challengeId: string;
  senderId: string;
  receiverId: string;
  status: CommitStatus;
  amountSnapshot: number | null;
  completedAt: string | null;
};

export type ChallengePlayer = {
  id: string;
  name: string;
  avatarUrl: string | null; // no source yet, bubbles fall back to the initial
};