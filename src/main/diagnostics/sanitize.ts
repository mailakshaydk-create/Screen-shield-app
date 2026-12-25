import { homedir } from 'node:os'

/**
 * Andet værn mod følsomme data i loggen. Det første er, at koden kun logger faste sætninger og
 * tekniske felter: aldrig skjoldtekster, licensnøgler eller noget fra skærmen.
 */
export const REDACTED = '[fjernet]'

const MAX_INPUT = 8_000
const MAX_OUTPUT = 1_500
const MAX_FRAMES = 8
/** Kortere værdier ville ramme almindelige ord. */
const MIN_SECRET = 3

const SENSITIVE_FIELD =
  /^(?:(?:license|masked|api|private)?[_-]?key|authorization|cookie|(?:activation|organization)[_-]?id|(?:device|user|host)[_-]?name|title|text|content|.*(?:token|secret|password|label|email))$/i

const RULES: [RegExp, string][] = [
  // "key": "...", token=... og lignende. Uden anførselstegn fjernes resten af feltet.
  [
    /(\b(?:license[_-]?key|api[_-]?key|key|token|password|secret|(?:custom|default)?label|activation[_-]?id|authorization)["']?\s*[:=]\s*)(?:"[^"]*"?|'[^']*'?|[^,;}\n]+)/gi,
    `$1${REDACTED}`
  ],
  [/\bbearer\s+\S+/gi, `Bearer ${REDACTED}`],
  [/\bpolar_[a-z]+_\w+/gi, REDACTED],
  [/[^\s@"'<>()]+@[^\s@"'<>()]+\.[^\s@"'<>()]+/g, '[email]'],
  // Licensnøgler fra Polar er et UUID, eventuelt med et præfiks. Andre nøgler er ofte delt i grupper.
  [/\b(?:\w+[-_])?[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi, REDACTED],
  [/\b(?:[A-Z0-9]{4,}-){2,}[A-Z0-9]{4,}\b/g, REDACTED],
  [/\b(?=[\w-]*\d)(?=[\w-]*[a-z])[\w-]{24,}/gi, REDACTED],
  [/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b(?!\.\d)/g, '[ip]'],
  // Hjemmemappen indeholder ofte brugerens navn, også med mellemrum.
  [/((?:[/\\]|%5C|%2F)(?:Users|home)(?:[/\\]+|%5C|%2F))[^/\\\n"']+/gi, '$1[bruger]'],
  [/(\bhttps?:\/\/[^\s?#"']+)[?#][^\s"']*/gi, '$1']
]

/** Én linje uden nøgler og persondata. secrets er de værdier, der er i brug lige nu. */
export function sanitize(input: string, secrets: readonly string[] = []): string {
  let text = input.slice(0, MAX_INPUT)
  for (const secret of [...secrets].sort((a, b) => b.length - a.length)) {
    if (secret.trim().length >= MIN_SECRET) text = text.replaceAll(secret, REDACTED)
  }
  const home = homedir()
  if (home.length >= MIN_SECRET) text = text.replaceAll(home, '~')
  for (const [pattern, replacement] of RULES) text = text.replace(pattern, replacement)
  // Linjeskift kunne ellers bruges til at forfalske linjer i loggen.
  text = text.replace(/\s*[\r\n\u2028\u2029]+\s*/g, ' | ').replace(/[\u0000-\u001f\u007f]/g, ' ')
  return text.length > MAX_OUTPUT ? `${text.slice(0, MAX_OUTPUT)} …` : text
}

/** Til felterne efter en besked. Følsomme feltnavne fjernes uanset indhold. */
export function formatDetails(details: unknown): string {
  if (details instanceof Error) return describeError(details)
  try {
    return (
      JSON.stringify(details, (key, value: unknown) => {
        if (SENSITIVE_FIELD.test(key)) return REDACTED
        return value instanceof Error ? describeError(value) : value
      }) ?? String(details)
    )
  } catch {
    return '[kan ikke vises]'
  }
}

export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return `Ikke et Error-objekt: ${typeof error}`
  const { code } = error as NodeJS.ErrnoException
  // En JSON-fejl citerer filens indhold, og det kan være en licensnøgle eller en skjoldtekst.
  const message = error instanceof SyntaxError ? '[tekst udeladt]' : error.message
  // Stakkens første linjer gentager beskeden, så kun selve kaldene tages med.
  const frames = (error.stack ?? '')
    .split('\n')
    .filter((line) => /^\s+at /.test(line))
    .slice(0, MAX_FRAMES)
    .map((line) => line.trim())
  return [`${error.name}${code ? ` ${code}` : ''}: ${message}`, ...frames].join(' | ')
}
