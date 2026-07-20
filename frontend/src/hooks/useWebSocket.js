import { useEffect, useRef, useState, useCallback } from 'react'
import { WS_BASE_URL } from '../api/client'

/**
 * Maintains a persistent WebSocket connection to ws/kitchen/, with
 * automatic reconnect (exponential backoff) if the connection drops.
 *
 * onMessage receives the parsed JSON payload for every message except the
 * initial 'connection_established' handshake event.
 */
export default function useKitchenSocket(onMessage) {
  const [connected, setConnected] = useState(false)
  const socketRef = useRef(null)
  const retryDelayRef = useRef(1000)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  const connect = useCallback(() => {
    const token = localStorage.getItem('kds_token')
    if (!token) return

    const socket = new WebSocket(`${WS_BASE_URL}/ws/kitchen/?token=${token}`)
    socketRef.current = socket

    socket.onopen = () => {
      setConnected(true)
      retryDelayRef.current = 1000
    }

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.event === 'connection_established') return
        onMessageRef.current?.(data)
      } catch (err) {
        // Ignore malformed frames
      }
    }

    socket.onclose = () => {
      setConnected(false)
      // Exponential backoff reconnect, capped at 15s.
      const delay = Math.min(retryDelayRef.current, 15000)
      setTimeout(connect, delay)
      retryDelayRef.current = delay * 1.5
    }

    socket.onerror = () => {
      socket.close()
    }
  }, [])

  useEffect(() => {
    connect()
    return () => {
      socketRef.current?.close()
    }
  }, [connect])

  return { connected }
}
