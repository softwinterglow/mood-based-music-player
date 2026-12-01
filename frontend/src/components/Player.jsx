import { useEffect, useRef, useState } from 'react'
import { moodMeta } from '../moods'

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export default function Player({ songs, mood, loading, error }) {
  const audioRef = useRef(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.85)
  const [audioError, setAudioError] = useState('')
  const [autoplayBlocked, setAutoplayBlocked] = useState(false)

  const meta = moodMeta(mood)
  const current = songs[index]
  const currentUrl = current?.url || ''
  const hasSongs = songs.length > 0

  const [prevSongs, setPrevSongs] = useState(songs)
  if (songs !== prevSongs) {
    setPrevSongs(songs)
    const firstPlayable = songs.findIndex((s) => Boolean(s.url))
    setIndex(firstPlayable >= 0 ? firstPlayable : 0)
    setCurrentTime(0)
    setDuration(0)
    setAudioError('')
    setAutoplayBlocked(false)
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (!currentUrl) {
      audio.pause()
      return
    }

    audio.load()
    const playPromise = audio.play()
    if (playPromise?.catch) {
      playPromise.catch((err) => {
        setPlaying(false)
        if (err?.name === 'NotAllowedError') {
          setAutoplayBlocked(true)
        }
      })
    }
  }, [songs, currentUrl])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  const selectIndex = (nextIndex) => {
    setIndex(nextIndex)
    setCurrentTime(0)
    setDuration(0)
    setAudioError('')
    setAutoplayBlocked(false)
  }

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio || !currentUrl) return

    if (audio.paused) {
      setAudioError('')
      setAutoplayBlocked(false)
      audio.play().catch(() => {
        setPlaying(false)
        setAudioError('This track could not be played.')
      })
    } else {
      audio.pause()
    }
  }

  const step = (direction) => {
    if (!hasSongs) return
    selectIndex((index + direction + songs.length) % songs.length)
  }

  const seek = (event) => {
    const audio = audioRef.current
    const value = Number(event.target.value)
    if (!audio || !Number.isFinite(value)) return
    audio.currentTime = value
    setCurrentTime(value)
  }

  const progress = duration ? (currentTime / duration) * 100 : 0

  return (
    <section className="panel player-panel">
      <header className="panel-head">
        <div>
          <h2>Playlist</h2>
          <p className="panel-sub">{mood ? `${meta.label} queue` : 'No playlist loaded'}</p>
        </div>
        <span className="queue-count mono">
          {loading ? 'Loading' : `${songs.length} track${songs.length === 1 ? '' : 's'}`}
        </span>
      </header>

      <div className="now-playing">
        <div className="cover-box" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M9 18V5l12-2v13" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>
        </div>

        <div className="track-meta">
          <h3 className="track-title">
            {loading
              ? 'Loading tracks…'
              : current
                ? current.title
                : mood
                  ? `No ${meta.label.toLowerCase()} tracks`
                  : 'Select a mood'}
          </h3>
          <p className="track-artist">
            {loading
              ? 'Fetching from library'
              : current?.artist ||
                (mood
                  ? 'Upload songs for this mood to play'
                  : 'Choose a mood or start the camera')}
          </p>
        </div>
      </div>

      <div className="timeline">
        <span className="mono">{formatTime(currentTime)}</span>
        <input
          className="seek"
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(currentTime, duration || 0)}
          onChange={seek}
          disabled={!currentUrl}
          aria-label="Seek"
          style={{ '--progress': `${progress}%` }}
        />
        <span className="mono">{formatTime(duration)}</span>
      </div>

      <div className="player-controls">
        <div className="transport-group">
          <button
            type="button"
            className="icon-btn"
            onClick={() => step(-1)}
            disabled={!hasSongs}
            aria-label="Previous song"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 5h2v14H6zM9.5 12l9.5 7V5z" />
            </svg>
          </button>

          <button
            type="button"
            className="play-btn"
            onClick={togglePlay}
            disabled={!currentUrl}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M7.5 4.5l12.5 7.5-12.5 7.5z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => step(1)}
            disabled={!hasSongs}
            aria-label="Next song"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 5h2v14h-2zM5 5l9.5 7L5 19z" />
            </svg>
          </button>
        </div>

        <div className="volume">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M4 9h3l4-3.5v13L7 15H4zM15 8.5a5 5 0 0 1 0 7 1 1 0 0 0 1.4 1.4 7 7 0 0 0 0-9.8A1 1 0 0 0 15 8.5z" />
          </svg>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="Volume"
            style={{ '--progress': `${volume * 100}%` }}
          />
        </div>
      </div>

      {error && <p className="inline-error">{error}</p>}
      {audioError && <p className="inline-error">{audioError}</p>}
      {autoplayBlocked && !audioError && (
        <p className="inline-notice">
          Browser paused autoplay. Press Play to start.
        </p>
      )}

      {loading ? (
        <div className="queue-empty">
          <p>Loading tracks…</p>
        </div>
      ) : hasSongs ? (
        <ul className="queue">
          {songs.map((song, songIndex) => (
            <li key={song.id || `${song.title}-${songIndex}`}>
              <button
                type="button"
                className={songIndex === index ? 'is-active' : ''}
                onClick={() => selectIndex(songIndex)}
                disabled={!song.url}
                title={song.url ? `Play ${song.title}` : 'This song has no audio URL'}
              >
                <span className="queue-index mono">
                  {songIndex === index && playing ? '▶' : String(songIndex + 1).padStart(2, '0')}
                </span>
                <span className="queue-text">
                  <strong>{song.title}</strong>
                  <small>{song.artist}</small>
                </span>
                {!song.url && <span className="queue-warn">Unavailable</span>}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="queue-empty">
          <p>
            {mood
              ? `No tracks found for ${meta.label}.`
              : 'Queue is empty.'}
          </p>
        </div>
      )}

      <audio
        ref={audioRef}
        src={currentUrl || undefined}
        preload="metadata"
        onPlay={() => {
          setPlaying(true)
          setAutoplayBlocked(false)
          setAudioError('')
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => step(1)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onError={() => {
          setPlaying(false)
          if (currentUrl) setAudioError('This track could not be loaded.')
        }}
      />
    </section>
  )
}
