const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '')

export function getApiBase() {
  return API_BASE
}

export async function getSongsByMood(mood) {
  const response = await fetch(
    `${API_BASE}/songs?mood=${encodeURIComponent(mood)}`,
  )

  if (!response.ok) {
    throw new Error(`Backend responded with ${response.status}`)
  }

  const data = await response.json()
  const songs = Array.isArray(data.songs) ? data.songs : []

  return songs.map((song) => ({
    id: song._id,
    title: song.title || 'Untitled track',
    artist: song.artist || 'Unknown artist',
    url: song.audio || song.song || '',
    mood: song.mood,
  }))
}
