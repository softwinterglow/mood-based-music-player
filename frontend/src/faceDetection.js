import * as faceapi from 'face-api.js'
import { EXPRESSION_TO_MOOD } from './moods'

const MODEL_URL = '/models'

let modelsPromise = null

export function loadModels() {
  if (!modelsPromise) {
    modelsPromise = Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
    ]).catch((error) => {
      modelsPromise = null
      throw error
    })
  }

  return modelsPromise
}

const detectorOptions = new faceapi.TinyFaceDetectorOptions({
  inputSize: 320,
  scoreThreshold: 0.45,
})

export async function detectFace(video) {
  if (!video || video.readyState < 2 || !video.videoWidth) {
    return null
  }

  const result = await faceapi
    .detectSingleFace(video, detectorOptions)
    .withFaceLandmarks()
    .withFaceExpressions()

  if (!result) {
    return null
  }

  const expressions = result.expressions
  const ranked = Object.entries(expressions).sort((a, b) => b[1] - a[1])
  const [topExpression, topScore] = ranked[0]

  return {
    box: result.detection.box,
    landmarks: result.landmarks,
    scores: expressions,
    mood: EXPRESSION_TO_MOOD[topExpression] || 'neutral',
    confidence: topScore,
  }
}

export function drawOverlay(canvas, video, detection, color) {
  if (!canvas || !video) return

  if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
  }

  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  if (!detection) return

  const { x, y, width, height } = detection.box
  const corner = Math.min(width, height) * 0.18

  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(2, canvas.width / 200)
  ctx.lineCap = 'round'

  // Draw four rounded corner brackets instead of a plain rectangle.
  ctx.beginPath()
  ctx.moveTo(x, y + corner)
  ctx.lineTo(x, y)
  ctx.lineTo(x + corner, y)

  ctx.moveTo(x + width - corner, y)
  ctx.lineTo(x + width, y)
  ctx.lineTo(x + width, y + corner)

  ctx.moveTo(x + width, y + height - corner)
  ctx.lineTo(x + width, y + height)
  ctx.lineTo(x + width - corner, y + height)

  ctx.moveTo(x + corner, y + height)
  ctx.lineTo(x, y + height)
  ctx.lineTo(x, y + height - corner)
  ctx.stroke()

  if (detection.landmarks) {
    ctx.fillStyle = color
    const radius = Math.max(1.2, canvas.width / 320)
    for (const point of detection.landmarks.positions) {
      ctx.beginPath()
      ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

export function clearOverlay(canvas) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
}
