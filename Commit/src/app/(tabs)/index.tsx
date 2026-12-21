import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useRouter, type Href } from 'expo-router'
import { NeonButton } from '@/components/ui/NeonButton'
import { PanelGrid } from '@/components/ui/PanelGrid'
import { usePanelFill } from '@/components/ui/CabinetFrame'
import { useAppearance } from '@/features/appearance/useAppearance'
import { useAuth } from '@/features/auth/hooks'
import { RoomCard } from '@/features/rooms/RoomCard'
import { RoomsEmpty } from '@/features/rooms/RoomsEmpty'
import { CreateRoomMenu } from '@/features/rooms/CreateRoomMenu'
import { useRooms } from '@/features/rooms/useRooms'
import { fontSize, layout, lineWidth, palette, radius, spacing, typeface } from '@/constants/theme'
import { readable } from '@/utils/color'

// The rooms page (the "/" route). A primer when the person is in no rooms, otherwise the
// list of rooms they belong to. Joining happens through an invite link, so there is no
// "browse all rooms" here. Sign out lives in the cabinet's control deck, not on this page.
export default function Rooms() {
  const router = useRouter()
  const { primary, secondary } = useAppearance()
  const fill = usePanelFill()
  const { session } = useAuth()
  const { rooms, loading, error, refresh } = useRooms(session?.user.id)
  const [creating, setCreating] = useState(false)

  // Text in palette colors is lightened when needed so it reads on every palette.
  const secondaryText = readable(secondary, fill)
  const mutedText = readable(palette.muted, fill)

  // Reload when coming back to this page (for example after creating a room).
  // The first focus is skipped because useRooms already loads on mount.
  const firstFocus = useRef(true)
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false
        return
      }
      refresh()
    }, [refresh])
  )

  const openCreate = () => setCreating(true)

  let body
  if (loading) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={primary} />
        <Text style={[styles.note, { color: mutedText }, styles.loadingNote]}>
          Loading your rooms…
        </Text>
      </View>
    )
  } else if (error && rooms.length === 0) {
    body = (
      <View style={styles.center}>
        <Text style={[styles.message, { color: palette.danger }]} accessibilityRole="alert">
          {error}
        </Text>
        <View style={styles.retry}>
          <NeonButton label="Try again" onPress={refresh} variant="secondary" />
        </View>
      </View>
    )
  } else if (rooms.length === 0) {
    body = <RoomsEmpty onCreate={openCreate} />
  } else {
    body = (
      <FlatList
        data={rooms}
        keyExtractor={(room) => room.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle} maxFontSizeMultiplier={layout.maxFontScale}>
              Your rooms
            </Text>
            <Text style={[styles.headerCount, { color: secondaryText }]}>
              {rooms.length} {rooms.length === 1 ? 'room' : 'rooms'}
            </Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.gap} />}
        renderItem={({ item }) => (
          <RoomCard room={item} onPress={() => router.push(`/room/${item.id}` as Href)} />
        )}
        ListFooterComponent={
          <View>
            <Pressable
              onPress={openCreate}
              accessibilityRole="button"
              accessibilityLabel="Create a room"
              style={[styles.newRoom, { borderColor: secondary }]}
            >
              <Text style={[styles.newRoomText, { color: secondaryText }]}>+ New room</Text>
            </Pressable>
            <Text style={[styles.tip, { color: mutedText }]} maxFontSizeMultiplier={layout.maxFontScale}>
              Got an invite link? Open it on this device to join that room.
            </Text>
          </View>
        }
      />
    )
  }

  return (
    <View style={styles.root}>
      <PanelGrid />
      {body}
      <CreateRoomMenu
        visible={creating}
        onClose={() => setCreating(false)}
        onCreated={() => {
          setCreating(false)
          refresh()
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  loadingNote: { marginTop: spacing.md },
  note: { ...typeface.body, fontSize: 15, textAlign: 'center' },
  message: { ...typeface.body, fontSize: 15, textAlign: 'center' },
  retry: { width: '100%', marginTop: spacing.lg },
  list: { padding: spacing.md },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  headerTitle: { ...typeface.body, color: palette.text, fontSize: fontSize.body + 3 },
  headerCount: { ...typeface.body, fontSize: 14 },
  gap: { height: spacing.md },
  newRoom: {
    minHeight: layout.controlHeight,
    marginTop: spacing.md,
    borderWidth: lineWidth,
    borderStyle: 'dashed',
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newRoomText: { ...typeface.body, fontSize: fontSize.body },
  tip: { ...typeface.body, fontSize: 13, textAlign: 'center', marginTop: spacing.md },
})
