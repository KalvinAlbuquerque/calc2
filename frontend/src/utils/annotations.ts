export function parseAnnotations(text: string) {
  if (!text.trim()) return []
  const lines = text.trim().split('\n')
  if (lines.length > 8) throw new Error('Use no máximo oito marcações.')
  return lines.map(line => {
    const fields = line.split(';').map(value => value.trim())
    if (fields.length > 3 || !fields[0]) throw new Error('Use x; y; rótulo, com y vazio para linha vertical.')
    const [x, y, label = ''] = fields
    if (label.length > 24) throw new Error('Cada rótulo pode ter até 24 caracteres.')
    return { x, y: y || null, label }
  })
}
