import { useEffect, useRef, useState } from 'react'
import { NeonButton } from '@/components/ui/NeonButton'
import { useAuth } from '@/features/auth/hooks'

const CONFIRM_WINDOW_MS = 4000

// Sign out for the control deck. It takes two taps: the first arms it, the second
// confirms within a few seconds. Signing back in costs a text message, so an accidental
// tap should not log someone out.
export function SignOutButton() {
  const { signOut } = useAuth()
  const [armed, setArmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const onPress = async () => {
    if (busy) return

    if (!armed) {
      setArmed(true)
      timer.current = setTimeout(() => setArmed(false), CONFIRM_WINDOW_MS)
      return
    }

    clearTimeout(timer.current)
    setBusy(true)
    await signOut()
    // On success the route guard unmounts this screen. If it failed, let them try again.
    setBusy(false)
    setArmed(false)
  }

  return (
    <NeonButton
      label={armed ? 'Tap again to sign out' : 'Sign out'}
      onPress={onPress}
      loading={busy}
      variant="secondary"
    />
  )
}
