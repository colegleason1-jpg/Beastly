import { echoRate, hearPitch } from './echo-voice.js'

// Browser adapter. Only beginCapture requests a microphone. The caller owns
// the AbortSignal so a late permission grant cannot re-open a closed session.
export async function decodeClip(file) {
  if (!file?.size || file.size > 8 * 1024 * 1024) throw Error('Choose an audio clip under 8 MB.')
  const decoder = new OfflineAudioContext(1, 1, echoRate)
  const buffer = await decoder.decodeAudioData(await file.arrayBuffer())
  return { samples: buffer.getChannelData(0).slice(0, 16 * echoRate), trimmed: buffer.duration > 16.1 }
}

export async function beginCapture(signal, onEnd, onPitch) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    throw Error('Microphone unavailable. Try an audio file.')
  signal.throwIfAborted()
  const context = new AudioContext()
  let stream,
    recorder,
    timer,
    meter,
    finished = false
  function stopTracks() {
    clearTimeout(timer)
    clearInterval(meter)
    stream?.getTracks().forEach((track) => track.stop())
    if (context.state !== 'closed') context.close().catch(() => {})
  }
  function stop() {
    if (finished) return
    finished = true
    if (recorder?.state === 'recording') recorder.stop()
    stopTracks()
  }
  signal.addEventListener('abort', stop, { once: true })
  try {
    await context.resume()
    signal.throwIfAborted()
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    })
    signal.throwIfAborted()
    const analyser = context.createAnalyser()
    analyser.fftSize = 4096
    context.createMediaStreamSource(stream).connect(analyser)
    const buffer = new Float32Array(analyser.fftSize)
    const chunks = []
    recorder = new MediaRecorder(stream)
    recorder.ondataavailable = (e) => {
      if (!signal.aborted) chunks.push(e.data)
    }
    recorder.onstop = () => {
      stopTracks()
      if (!signal.aborted) onEnd(new Blob(chunks, { type: recorder.mimeType }))
    }
    recorder.onerror = stop
    recorder.start()
    const started = performance.now()
    timer = setTimeout(stop, 16000)
    meter = setInterval(() => {
      analyser.getFloatTimeDomainData(buffer)
      const stride = Math.max(1, Math.floor(context.sampleRate / echoRate))
      const frame = new Float32Array(Math.floor(buffer.length / stride))
      for (let j = 0; j < frame.length; j++) frame[j] = buffer[j * stride]
      onPitch?.(hearPitch(frame, context.sampleRate / stride), (performance.now() - started) / 1000)
    }, 80)
    return stop
  } catch (error) {
    stopTracks()
    throw error
  }
}
