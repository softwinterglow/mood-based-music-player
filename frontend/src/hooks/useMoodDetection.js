import { useCallback, useEffect, useRef, useState } from 'react'
import { clearOverlay, detectFace, drawOverlay, loadModels } from '../faceDetection'
import { moodMeta } from '../moods'

const DETECT_INTERVAL_MS = 180
const MOOD_STABLE_MS = 1600
const MIN_CONFIDENCE = 0.4
const FACE_LOST_MS = 1400

export default function useMoodDetection() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const startingRef = useRef(false)
  const runningRef = useRef(false)
  const sessionRef = useRef(0)
  const candidateRef = useRef({ mood: null, since: 0 })
  const moodRef = useRef(null)
  const lastFaceRef = useRef(0)

  const [status, setStatus] = useState('idle') // idle | loading | ready | error
  const [error, setError] = useState('')
  const [mood, setMood] = useState(null)
  const [confidence, setConfidence] = useState(0)
  const [scores, setScores] = useState(null)
  const [faceDetected, setFaceDetected] = useState(false)
  const [running, setRunning] = useState(false)

  const stop = useCallback(() => {
    // Invalidates any start() that is still waiting on models or permission,
    // so it cannot attach a camera stream after the user asked to stop.
    sessionRef.current += 1
    startingRef.current = false
    runningRef.current = false

    clearTimeout(timerRef.current)
    timerRef.current = null

    const stream = streamRef.current
    streamRef.current = null
    if (stream) {
      for (const track of stream.getTracks()) {
        track.enabled = false
        track.stop()
      }
    }

    const video = videoRef.current
    if (video) {
      video.pause()
      video.srcObject = null
    }

    clearOverlay(canvasRef.current)
    candidateRef.current = { mood: null, since: 0 }
    lastFaceRef.current = 0
    setRunning(false)
    setFaceDetected(false)
    setStatus('idle')
  }, [])

  const start = useCallback(async () => {
    // Synchronous guard: a second click must never open a second stream.
    if (startingRef.current || runningRef.current) return

    startingRef.current = true
    const session = sessionRef.current

    setError('')
    setStatus('loading')

    try {
      const video = videoRef.current
      if (!video) throw new Error('The camera view is not ready yet.')

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('This browser does not expose a camera API.')
      }

      await loadModels()
      if (session !== sessionRef.current) return

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
        audio: false,
      })

      // The user cancelled while the permission prompt or model load was open.
      if (session !== sessionRef.current) {
        for (const track of stream.getTracks()) track.stop()
        return
      }

      streamRef.current = stream
      video.srcObject = stream
      await video.play().catch(() => {})

      if (session !== sessionRef.current) {
        for (const track of stream.getTracks()) track.stop()
        return
      }

      startingRef.current = false
      runningRef.current = true
      setRunning(true)
      setStatus('ready')
      lastFaceRef.current = Date.now()

      const tick = async () => {
        if (session !== sessionRef.current) return

        try {
          const detection = await detectFace(video)
          if (session !== sessionRef.current) return

          const now = Date.now()
          const color = moodMeta(moodRef.current).color

          drawOverlay(canvasRef.current, video, detection, color)

          if (detection) {
            lastFaceRef.current = now
            setFaceDetected(true)
            setScores(detection.scores)
            setConfidence(detection.confidence)

            if (detection.confidence >= MIN_CONFIDENCE) {
              const candidate = candidateRef.current
              if (candidate.mood !== detection.mood) {
                candidateRef.current = { mood: detection.mood, since: now }
              } else if (
                now - candidate.since >= MOOD_STABLE_MS &&
                moodRef.current !== detection.mood
              ) {
                moodRef.current = detection.mood
                setMood(detection.mood)
              }
            }
          } else if (now - lastFaceRef.current > FACE_LOST_MS) {
            setFaceDetected(false)
            candidateRef.current = { mood: null, since: 0 }
          }
        } catch {
          // Skip a frame if the detector is still warming up.
        }

        if (session === sessionRef.current) {
          timerRef.current = setTimeout(tick, DETECT_INTERVAL_MS)
        }
      }

      tick()
    } catch (err) {
      startingRef.current = false
      if (session !== sessionRef.current) return

      const message =
        err?.name === 'NotAllowedError'
          ? 'Camera permission was blocked. Allow access and try again.'
          : err?.name === 'NotFoundError'
            ? 'No camera was found on this device.'
            : err?.message || 'Could not start the camera.'
      setError(message)
      setStatus('error')
      setRunning(false)
    }
  }, [])

  useEffect(() => stop, [stop])

  return {
    videoRef,
    canvasRef,
    status,
    error,
    mood,
    confidence,
    scores,
    faceDetected,
    running,
    start,
    stop,
  }
}
