import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { NeonButton } from '@/components/ui/NeonButton';
import { NeonInput } from '@/components/ui/NeonInput';
import { usePanelFill } from '@/components/ui/CabinetFrame';
import { fontSize, radius, spacing, typeface } from '@/constants/theme';
import { useAppearance } from '@/features/appearance/useAppearance';
import { readable } from '@/utils/color';
import { glow, withAlpha } from '@/utils/glow';

import { ROOM_NAME_MAX, useCreateRoom } from './useCreateRoom';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Called after the room exists. The page should refresh its list here. */
  onCreated: (roomId: string | null) => void;
};

/**
 * Inline "Create a room" menu. Covers the rooms page inside the cabinet panel
 * (no navigation). Render it as the LAST child of the page root so it sits on top.
 */
export function CreateRoomMenu({ visible, onClose, onCreated }: Props) {
  const { primary } = useAppearance();
  const panelFill = usePanelFill();
  const { createRoom, creating } = useCreateRoom();

  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<{ focus: () => void } | null>(null);

  // Start clean every time the menu opens.
  useEffect(() => {
    if (visible) {
      setName('');
      setError(null);
      const t = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [visible]);

  if (!visible) return null;

  const trimmed = name.trim();
  const canCreate = trimmed.length > 0 && !creating;

  const submit = async () => {
    if (!canCreate) return;
    setError(null);
    const { roomId, error: err } = await createRoom(trimmed);
    if (err) {
      setError(err);
      return;
    }
    onCreated(roomId);
  };

  const cancel = () => {
    if (creating) return;
    onClose();
  };

  return (
    <View style={styles.overlay}>
      {/* Dim backdrop. Tapping it cancels. */}
      <Pressable
        style={[StyleSheet.flatten(styles.backdrop), { backgroundColor: withAlpha('#000000', 0.55) }]}
        onPress={cancel}
        accessibilityLabel="Cancel"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.center}
        pointerEvents="box-none"
      >
        <View
          style={[
            styles.card,
            { backgroundColor: panelFill, borderColor: primary },
            glow(primary, 'soft'),
          ]}
        >
          <Text style={[styles.heading, { color: readable(primary, panelFill) }]}>
            Create a room
          </Text>

          <NeonInput
            ref={inputRef as never}
            value={name}
            onChangeText={(t: string) => {
              setName(t);
              if (error) setError(null);
            }}
            placeholder="Room name"
            maxLength={ROOM_NAME_MAX}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={submit}
            editable={!creating}
            invalid={!!error}
            accessibilityLabel="Room name"
          />

          {/* Reserved height so the buttons do not jump when an error appears. */}
          <View style={styles.errorSlot}>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>

          <View style={styles.row}>
            <View style={styles.cell}>
              <NeonButton label="Cancel" variant="secondary" onPress={cancel} disabled={creating} />
            </View>
            <View style={styles.cell}>
              <NeonButton
                label="Create"
                variant="primary"
                onPress={submit}
                loading={creating}
                disabled={!canCreate}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  center: { flex: 1, justifyContent: 'center', padding: spacing[3] ?? 24 },
  card: {
    borderWidth: 1,
    borderRadius: radius.lg ?? 20,
    padding: spacing[3] ?? 24,
    gap: spacing[2] ?? 16,
  },
  heading: {
    ...typeface.body,
    fontSize: fontSize.title ? Math.min(fontSize.title, 24) : 24,
    textAlign: 'center',
  },
  errorSlot: { minHeight: 20, justifyContent: 'center' },
  error: { ...typeface.body, color: '#FF5C7A', fontSize: 13, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12 },
  cell: { flex: 1 },
});