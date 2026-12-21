import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { usePanelFill } from '@/components/ui/CabinetFrame';
import { useCabinetTitle } from '@/features/cabinet/useCabinet';
import { fontSize, palette, spacing, typeface } from '@/constants/theme';
import { useRoom } from './useRoom';

export function RoomPlaceholder({ heading, note }: { heading: string; note: string }) {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const { room } = useRoom(roomId);
  const fill = usePanelFill();
  useCabinetTitle(room?.name ?? '');

  return (
    <View style={[styles.root, { backgroundColor: fill }]}>
      <Text style={styles.heading}>{heading}</Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.sm },
  heading: { ...typeface.heading, fontSize: 28, color: palette.text, textAlign: 'center' },
  note: { ...typeface.body, fontSize: fontSize.body, color: palette.muted, textAlign: 'center' },
});