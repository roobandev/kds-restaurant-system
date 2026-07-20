import { useEffect, useState } from 'react'

/**
 * Returns a live "elapsed time" string (mm:ss or hh:mm:ss) counting up from
 * the given ISO timestamp, updating every second. Also returns the elapsed
 * minutes as a number for threshold-based styling (e.g. turning red after
 * 20 minutes).
 */
export default function useElapsedTime(sinceIso, active = true) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!active) return undefined
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [active])

  if (!sinceIso) return { label: '--:--', minutes: 0 }

  const start = new Date(sinceIso).getTime()
  const diffSeconds = Math.max(0, Math.floor((now - start) / 1000))
  const hours = Math.floor(diffSeconds / 3600)
  const minutes = Math.floor((diffSeconds % 3600) / 60)
  const seconds = diffSeconds % 60

  const pad = (n) => String(n).padStart(2, '0')
  const label = hours > 0
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`

  return { label, minutes: Math.floor(diffSeconds / 60) }
}
