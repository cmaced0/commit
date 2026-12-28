import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { NeonButton } from '@/components/ui/NeonButton';
import { PanelGrid } from '@/components/ui/PanelGrid';
import { palette, spacing, typeface } from '@/constants/theme';
import { useAppearance } from '@/features/appearance/useAppearance';
import { useAuth } from '@/features/auth/hooks';
import { useCabinetTitle } from '@/features/cabinet/useCabinet';
import { ChallengeCard } from '@/features/challenges/ChallengeCard';
import { ChallengePanel } from '@/features/challenges/ChallengePanel';
import { PlayerFilterRow } from '@/features/challenges/PlayerFilterRow';
import { weekStats } from '@/features/challenges/stats';
import type { ChallengePlayer } from '@/features/challenges/types';
import { useChallenges } from '@/features/challenges/useChallenges';
import { WeekStats } from '@/features/challenges/WeekStats';
import { useRoom } from '@/features/rooms/useRoom';
import { useRoomPlayers } from '@/features/rooms/useRoomPlayers';

export default function RoomChallengesPage() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const { primary } = useAppearance();
  const { session } = useAuth();
  const userId = session?.user.id ?? '';

  const { room, loading: roomLoading, notFound } = useRoom(roomId);
  useCabinetTitle(room?.name ?? '');
  const { players } = useRoomPlayers(room?.id);
  const { challenges, commits, loading, error, refresh, respond, responding } = useChallenges(room?.id);

  const [creatorId, setCreatorId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  // useRoomPlayers leaves you out, so add yourself first.
  const everyone = useMemo<ChallengePlayer[]>(
    () => [
      { id: userId, name: 'You', avatarUrl: null },
      ...players.map((p) => ({ id: p.id, name: p.name, avatarUrl: null })),
    ],
    [players, userId],
  );
  const playerById = (id: string) =>
    everyone.find((p) => p.id === id) ?? { id, name: 'Former player', avatarUrl: null };

  const visible = creatorId ? challenges.filter((c) => c.createdBy === creatorId) : challenges;
  const open = challenges.find((c) => c.id === openId);
  const stats = weekStats(challenges, commits, userId);
  const waiting = new Set(
    commits.filter((c) => c.receiverId === userId && c.status === 'sent').map((c) => c.challengeId),
  );

  if (notFound) {
    return (
      <View style={styles.center}>
        <Text style={styles.note}>This room doesn't exist, or you're not in it.</Text>
      </View>
    );
  }

  if (roomLoading || (room && loading)) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={primary} />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <PanelGrid />
      <View style={styles.header}>
        <PlayerFilterRow players={everyone} selectedId={creatorId} onSelect={setCreatorId} />
        <WeekStats {...stats} />
      </View>

      {error ? (
        <View style={styles.center}>
          <Text style={styles.note}>{error}</Text>
          <NeonButton label="Try again" onPress={refresh} />
        </View>
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={visible}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ChallengeCard challenge={item} needsAnswer={waiting.has(item.id)} onPress={() => setOpenId(item.id)} />
          )}
          ListEmptyComponent={<Text style={styles.note}>No challenges. Have you no will?</Text>}
        />
      )}

      {open ? (
        <ChallengePanel
          key={open.id}
          challenge={open}
          commits={commits.filter((c) => c.challengeId === open.id)}
          userId={userId}
          playerById={playerById}
          responding={responding}
          onRespond={respond}
          onPlayerPress={(id) => {
            setCreatorId(id);
            setOpenId(null);
          }}
          onClose={() => setOpenId(null)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, gap: spacing.sm },
  list: { flex: 1, marginTop: spacing.sm },
  // Side padding leaves room for the balloon effect.
  listContent: { padding: spacing.md, gap: spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  note: { ...typeface.body, color: palette.muted, textAlign: 'center' },
});