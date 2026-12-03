export type Handle = {
  username: string
  host: string
}

export function parseHandle(input: string): Handle | null {
  const text = input.trim()
  const withoutAt = text.startsWith('@') ? text.slice(1) : text
  const parts = withoutAt.split('@')
  if (parts.length !== 2 || parts[0] === '' || parts[1] === '') {
    return null
  }
  return { username: parts[0], host: parts[1] }
}
