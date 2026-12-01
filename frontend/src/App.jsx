import { useEffect, useState } from 'react'
import MoodPanel from './components/MoodPanel'
import Player from './components/Player'
import useMoodDetection from './hooks/useMoodDetection'
import { getApiBase, getSongsByMood } from './api'
import { MOOD_ORDER, moodMeta } from './moods'
import './App.css'

function App() {
  const detection = useMoodDetection()
  const [mode, setMode] = useState('auto')
  const [manualMood, setManualMood] = useState(null)
  const [fetchResult, setFetchResult] = useState({
    mood: null,
    songs: [],
    error: '',
  })

  const activeMood = mode === 'manual' ? manualMood : detection.mood

  useEffect(() => {
    if (!activeMood) return

    let cancelled = false

    getSongsByMood(activeMood)
      .then((result) => {
        if (!cancelled) {
          setFetchResult({ mood: activeMood, songs: result, error: '' })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setFetchResult({
            mood: activeMood,
            songs: [],
            error: `Unable to reach API at ${getApiBase()} (${error.message}).`,
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [activeMood])

  const chooseMood = (mood) => {
    setMode('manual')
    setManualMood(mood)
  }

  const useAuto = () => {
    setMode('auto')
    setManualMood(null)
  }

  const isCurrentMoodLoaded = Boolean(activeMood && fetchResult.mood === activeMood)
  const displayedSongs = isCurrentMoodLoaded ? fetchResult.songs : []
  const songsLoading = Boolean(activeMood && !isCurrentMoodLoaded)
  const songsError = isCurrentMoodLoaded ? fetchResult.error : ''
  const meta = moodMeta(activeMood)

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <svg
            className="brand-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              d="M4 14v-2M8 17V7M12 20V4M16 17V7M20 14v-2"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <h1>Moody Player</h1>
        </div>
        <div className="topbar-meta" title={getApiBase()}>
          <span className="status-dot is-connected" aria-hidden="true" />
          <span className="api-host">{getApiBase().replace(/^https?:\/\//, '')}</span>
        </div>
      </header>

      <main className="layout">
        <MoodPanel
          {...detection}
          onStart={detection.start}
          onStop={detection.stop}
        />

        <div className="right-column">
          <section className="panel mood-panel">
            <header className="panel-head">
              <div>
                <h2>Mood</h2>
                <p className="panel-sub">
                  {activeMood ? `Active: ${meta.label}` : 'No mood selected'}
                </p>
              </div>
              <div className="mode-toggle" role="group" aria-label="Mood selection mode">
                <button
                  type="button"
                  className={mode === 'auto' ? 'is-active' : ''}
                  aria-pressed={mode === 'auto'}
                  onClick={useAuto}
                >
                  Auto
                </button>
                <button
                  type="button"
                  className={mode === 'manual' ? 'is-active' : ''}
                  aria-pressed={mode === 'manual'}
                  onClick={() => setMode('manual')}
                >
                  Manual
                </button>
              </div>
            </header>

            <div className="mood-chips">
              {MOOD_ORDER.map((mood) => {
                const info = moodMeta(mood)
                const selected = activeMood === mood
                return (
                  <button
                    key={mood}
                    type="button"
                    className={`mood-chip ${selected ? 'is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => chooseMood(mood)}
                  >
                    <span
                      className="mood-dot"
                      style={{ background: info.color }}
                      aria-hidden="true"
                    />
                    <span>{info.label}</span>
                  </button>
                )
              })}
            </div>

            <p className="mood-hint">
              {mode === 'auto'
                ? detection.running
                  ? 'Updates automatically when a detected expression stabilizes.'
                  : 'Start the camera to detect mood automatically, or choose one above.'
                : 'Manual override active.'}
            </p>
          </section>

          <Player
            songs={displayedSongs}
            mood={activeMood}
            loading={songsLoading}
            error={songsError}
          />
        </div>
      </main>
    </div>
  )
}

export default App
