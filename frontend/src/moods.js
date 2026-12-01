export const MOODS = {
  happy: {
    label: 'Happy',
    color: '#d97706',
  },
  sad: {
    label: 'Sad',
    color: '#2563eb',
  },
  angry: {
    label: 'Angry',
    color: '#dc2626',
  },
  neutral: {
    label: 'Neutral',
    color: '#52525b',
  },
  surprised: {
    label: 'Surprised',
    color: '#7c3aed',
  },
  fearful: {
    label: 'Fearful',
    color: '#0d9488',
  },
  disgusted: {
    label: 'Disgusted',
    color: '#65a30d',
  },
}

export const MOOD_ORDER = [
  'happy',
  'sad',
  'angry',
  'neutral',
  'surprised',
  'fearful',
  'disgusted',
]

// face-api.js expression keys line up 1:1 with our mood keys.
export const EXPRESSION_TO_MOOD = {
  happy: 'happy',
  sad: 'sad',
  angry: 'angry',
  neutral: 'neutral',
  surprised: 'surprised',
  fearful: 'fearful',
  disgusted: 'disgusted',
}

export function moodMeta(mood) {
  return MOODS[mood] || MOODS.neutral
}
