import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NeonButton } from '@/components/ui/NeonButton';
import { fontSize, layout, palette, spacing, typeface } from '@/constants/theme';
import { glow } from '@/utils/glow';
import { readable } from '@/utils/color';
import { valueLabel } from './format';
import { PlayerBubble } from './PlayerBubble';
import { useTypeColor } from './useTypeColor';
import type { Challenge, ChallengeCommit, ChallengePlayer } from './types';

type Props = {
  challenge: Challenge;
  commits: ChallengeCommit[]; // this challenge only
  userId: string;
  playerById: (id: string) => ChallengePlayer;
  responding: boolean;
  onRespond: (commitId: string, accept: boolean) => Promise<string | null>;
  onPlayerPress: (id: string) => void;
  onClose: () => void;
};

export function ChallengePanel({
  challenge,
  commits,
  userId,
  playerById,
  responding,
  onRespond,
  onPlayerPress,
  onClose,
}: Props) {
  const color = useTypeColor()(challenge.type);
  const [error, setError] = useState<string | null>(null);
  const pending = commits.find((c) => c.receiverId === userId && c.status === 'sent');
  const senderIds = [...new Set(commits.map((c) => c.senderId))];
  const scale = layout.maxFontScale;

  const bubble = (id: string, key: string, caption?: string) => {
    const player = playerById(id);
    return (
      <PlayerBubble
        key={key}
        label={player.name}
        avatarUrl={player.avatarUrl}
        color={color}
        caption={caption}
        onPress={() => onPlayerPress(id)}
      />
    );
  };

  const respond = async (accept: boolean) => {
    if (!pending) return;
    setError(await onRespond(pending.id, accept));
  };

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { borderColor: color }, glow(color, 'soft')]}>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.title} maxFontSizeMultiplier={scale}>{challenge.name}</Text>
          <Text style={[styles.value, { color: readable(color, palette.bgRaised) }]} maxFontSizeMultiplier={scale}>
            {valueLabel(challenge)}
          </Text>
          {challenge.description ? (
            <Text style={styles.text} maxFontSizeMultiplier={scale}>{challenge.description}</Text>
          ) : null}

          {senderIds.length === 0 ? (
            <Text style={styles.heading} maxFontSizeMultiplier={scale}>Not sent to anyone yet</Text>
          ) : (
            senderIds.map((senderId) => (
              <View key={senderId} style={styles.exchange}>
                <View style={styles.group}>
                  <Text style={styles.heading} maxFontSizeMultiplier={scale}>From</Text>
                  {bubble(senderId, senderId)}
                </View>
                <View style={[styles.group, styles.receivers]}>
                  <Text style={styles.heading} maxFontSizeMultiplier={scale}>To</Text>
                  <View style={styles.bubbles}>
                    {commits
                      .filter((c) => c.senderId === senderId)
                      .map((c) => bubble(c.receiverId, c.id, c.status))}
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {pending ? (
          <View style={styles.actions}>
            <View style={styles.action}>
              <NeonButton label="Decline" variant="secondary" disabled={responding} onPress={() => respond(false)} />
            </View>
            <View style={styles.action}>
              <NeonButton label="Accept" disabled={responding} onPress={() => respond(true)} />
            </View>
          </View>
        ) : null}
        <Pressable onPress={onClose} accessibilityRole="button" style={styles.close}>
          <Text style={styles.heading} maxFontSizeMultiplier={scale}>Close</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', padding: spacing.md },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.65)' },
  sheet: {
    maxHeight: '100%',
    borderWidth: 1,
    borderRadius: 20,
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: palette.bgRaised,
  },
  body: { gap: spacing.sm },
  title: { ...typeface.body, fontSize: 24, color: palette.text },
  value: { ...typeface.body, fontSize: fontSize.input },
  text: { ...typeface.body, fontSize: fontSize.body, lineHeight: 24, color: palette.text },
  heading: { ...typeface.body, fontSize: 13, color: palette.muted },
  exchange: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm },
  group: { gap: spacing.xs },
  receivers: { flex: 1 },
  bubbles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  error: { ...typeface.body, fontSize: 13, color: palette.danger },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
  close: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});