import { useEffect, useEffectEvent } from 'react'

const DISMISS_AFTER_MS = 5000

// An object, not a string: posting twice shows the same text, and a new
// object is what restarts the timer
export type ToastMessage = { text: string }

type Props = {
  message: ToastMessage | null
  onDismiss: () => void
}

function Toast({ message, onDismiss }: Props) {
  const dismiss = useEffectEvent(onDismiss)

  useEffect(() => {
    if (message === null) return
    const timer = setTimeout(() => dismiss(), DISMISS_AFTER_MS)
    return () => clearTimeout(timer)
  }, [message])

  // The status region stays in the page so screen readers announce changes to it
  return (
    <div className="toast-region" role="status">
      {message !== null && <p className="toast">{message.text}</p>}
    </div>
  )
}

export default Toast
