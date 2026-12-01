import { MOOD_ORDER, moodMeta } from '../moods'

function expressionLabel(key) {
  return key.charAt(0).toUpperCase() + key.slice(1)
}

export default function MoodPanel({
  videoRef,
  canvasRef,
  status,
  error,
  running,
  faceDetected,
  mood,
  confidence,
  scores,
  onStart,
  onStop,
}) {
  const meta = moodMeta(mood)
  const rows = scores
    ? Object.entries(scores).sort((a, b) => b[1] - a[1])
    : MOOD_ORDER.map((key) => [key, 0])

  const statusText = (() => {
    if (status === 'loading') return 'Loading detection models…'
    if (status === 'error') return error
    if (status === 'idle') return 'Camera off'
    if (!faceDetected) return 'No face detected'
    if (!mood) return 'Analyzing expression…'
    return `${meta.label} (${Math.round(confidence * 100)}%)`
  })()

  const statusStateClass =
    status === 'error'
      ? 'is-error'
      : running
        ? 'is-live'
        : status === 'loading'
          ? 'is-loading'
          : ''

  return (
    <section className="panel camera-panel">
      <header className="panel-head">
        <div>
          <h2>Camera</h2>
          <p className="panel-sub">{statusText}</p>
        </div>
        <span className={`status-indicator ${statusStateClass}`}>
          <span className="status-dot" aria-hidden="true" />
          <span>
            {status === 'loading'
              ? 'Loading'
              : status === 'error'
                ? 'Error'
                : running
                  ? 'Active'
                  : 'Offline'}
          </span>
        </span>
      </header>

      <div className="camera-stage">
        <video ref={videoRef} muted playsInline className="camera-video" />
        <canvas ref={canvasRef} className="camera-canvas" />

        {!running && (
          <div className="camera-placeholder">
            <svg
              className="camera-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path
                d="M15 10l4.553-2.276A1 1 0 0 1 21 8.618v6.764a1 1 0 0 1-1.447.894L15 14M4 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p>Camera preview is off</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onStart}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Starting…' : 'Start camera'}
            </button>
            {error && <p className="inline-error">{error}</p>}
          </div>
        )}

        {running && (
          <div className="camera-overlay-tag">
            <span
              className="mood-dot"
              style={{ background: mood ? meta.color : '#a1a1aa' }}
              aria-hidden="true"
            />
            <span>{mood ? meta.label : 'Detecting'}</span>
          </div>
        )}
      </div>

      <div className="camera-actions">
        <span className="camera-note">Processed locally in browser</span>
        {running || status === 'loading' ? (
          <button type="button" className="btn btn-secondary" onClick={onStop}>
            {status === 'loading' ? 'Cancel' : 'Stop camera'}
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={onStart}>
            Start camera
          </button>
        )}
      </div>

      <div className="confidence-block">
        <div className="confidence-head">
          <span>Expression confidence</span>
          <span className="mono">
            {mood && faceDetected ? `${Math.round(confidence * 100)}%` : '—'}
          </span>
        </div>
        <ul className="score-list">
          {rows.map(([key, value]) => {
            const isTop = Boolean(scores && key === mood)
            return (
              <li key={key} className={isTop ? 'is-top' : ''}>
                <span className="score-name">{expressionLabel(key)}</span>
                <span className="score-track">
                  <span
                    className="score-fill"
                    style={{
                      width: `${scores ? Math.max(value * 100, 1) : 0}%`,
                    }}
                  />
                </span>
                <span className="score-value mono">
                  {scores ? `${Math.round(value * 100)}%` : '—'}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
