export function clean(text) {
  return text
    .trim()
    .replace(/^```(?:html)?\s*/i, '')
    .replace(/\s*```$/, '')
}
export async function* unpack(stream) {
  let buffer = ''
  for await (const chunk of stream.pipeThrough(new TextDecoderStream())) {
    const parts = (buffer + chunk).split('\n')
    buffer = parts.pop()
    for (const line of parts) if (line) yield JSON.parse(line)
  }
  if (buffer) yield JSON.parse(buffer)
}
