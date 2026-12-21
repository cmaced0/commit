import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { NeonButton } from '@/components/ui/NeonButton';
import { PanelGrid } from '@/components/ui/PanelGrid';
import { usePanelFill } from '@/components/ui/CabinetFrame';
import { useAppearance } from '@/features/appearance/useAppearance';
import { useCabinetTitle } from '@/features/cabinet/useCabinet';
import { PlayerCard } from '@/features/rooms/PlayerCard';
import { RoomPopup } from '@/features/rooms/RoomPopup';
import { useRoom } from '@/features/rooms/useRoom';
import { useRoomPlayers } from '@/features/rooms/useRoomPlayers';
import { fontSize, palette, spacing, typeface } from '@/constants/theme';
import { readable } from '@/utils/color';

export default function RoomFightPage() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const router = useRouter();
  const fill = usePanelFill();
  const { primary, secondary } = useAppearance();

  const { room, loading: roomLoading, notFound } = useRoom(roomId);
  const { players, loading, error, refresh } = useRoomPlayers(room ? roomId : undefined);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [popup, setPopup] = useState<'challenge' | 'reward' | null>(null);

  useCabinetTitle(room?.name ?? '');

  // Reload players when the page regains focus (skip the first focus).
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      refresh();
    }, [refresh]),
  );

  const selected = players.find((p) => p.id === selectedId) ?? null;
  const linkColor = readable(secondary, fill);
  const headingColor = readable(primary, fill);

  if (notFound) {
    return (
      <View style={[styles.center, { backgroundColor: fill }]}>
        <Text style={styles.message}>This room doesn't exist, or you're not in it.</Text>
        <NeonButton label="Back to rooms" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const busy = roomLoading || loading;

  return (
    <View style={[styles.root, { backgroundColor: fill }]}>
      <PanelGrid />

      <ScrollView
        contentContainerStyle={[styles.scroll, selected && styles.scrollWithBar]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.replace('/')} hitSlop={12} accessibilityRole="link">
          <Text style={[styles.back, { color: linkColor }]}>‹ Your rooms</Text>
        </Pressable>

        <Text style={[styles.heading, { color: headingColor }]}>Pick a player</Text>
        <Text style={styles.sub}>Choose someone to challenge, or ask them for a reward.</Text>

        {busy ? (
          <View style={styles.center}>
            <ActivityIndicator color={primary} />
            <Text style={styles.sub}>Loading players...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Text style={styles.message}>{error}</Text>
            <NeonButton label="Try again" variant="secondary" onPress={refresh} />
          </View>
        ) : players.length === 0 ? (
          <Text style={styles.message}>
            You're the only one here so far. Once people join this room, they show up here.
          </Text>
        ) : (
          <View style={styles.list}>
            {players.map((p) => (
              <PlayerCard
                key={p.id}
                player={p}
                selected={p.id === selectedId}
                onPress={() => setSelectedId(p.id === selectedId ? null : p.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {selected && (
        <View style={[styles.bar, { backgroundColor: fill }]}>
          <Text style={styles.barLabel} numberOfLines={1}>
            {selected.name}
          </Text>
          <NeonButton label="Send Challenge" onPress={() => setPopup('challenge')} />
          <NeonButton label="Request Reward" variant="secondary" onPress={() => setPopup('reward')} />
        </View>
      )}

      <RoomPopup
        visible={popup === 'challenge'}
        title="Send Challenge"
        subtitle={selected ? `To ${selected.name}` : undefined}
        color={primary}
        onClose={() => setPopup(null)}
      />
      <RoomPopup
        visible={popup === 'reward'}
        title="Request Reward"
        subtitle={selected ? `From ${selected.name}` : undefined}
        color={secondary}
        onClose={() => setPopup(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: spacing.md, gap: spacing.sm },
  scrollWithBar: { paddingBottom: 200 },
  back: { ...typeface.body, fontSize: 15 },
  heading: { ...typeface.heading, fontSize: 26, textAlign: 'center', marginTop: spacing.sm },
  sub: { ...typeface.body, fontSize: 15, color: palette.muted, textAlign: 'center' },
  message: { ...typeface.body, fontSize: fontSize.body, color: palette.text, textAlign: 'center', padding: spacing.md },
  center: { alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  list: { gap: spacing.sm, marginTop: spacing.sm },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.md,
    gap: spacing.sm,
  },
  barLabel: { ...typeface.body, fontSize: 15, color: palette.muted, textAlign: 'center' },
});