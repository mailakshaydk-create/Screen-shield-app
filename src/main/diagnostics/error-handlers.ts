import type { App } from 'electron'
import { log } from './logger'

/**
 * Appen kører videre efter en uventet fejl: lukkede den, ville skjoldene forsvinde midt i en
 * deling. Fejlen logges, og ændringer, der venter på at blive gemt, skrives med det samme.
 */
export function installErrorHandlers(target: NodeJS.EventEmitter, saveNow: () => void): void {
  const handle = (kind: string) => (reason: unknown) => {
    log.error(kind, reason instanceof Error ? reason : { type: typeof reason })
    try {
      saveNow()
    } catch (error) {
      log.error('Kunne ikke gemme efter en fejl', error)
    }
  }
  target.on('uncaughtException', handle('Uventet fejl'))
  target.on('unhandledRejection', handle('Uventet afvist promise'))
}

/** Fejl i vinduernes sider og i Chromiums hjælpeprocesser. */
export function watchRenderers(app: App): void {
  app.on('child-process-gone', (_event, { type, reason, exitCode }) => {
    if (reason !== 'clean-exit') log.error('Hjælpeproces stoppede', { type, reason, exitCode })
  })
  app.on('web-contents-created', (_event, contents) => {
    contents.on('console-message', ({ level, message, lineNumber, sourceId }) => {
      if (level !== 'error') return
      // Kun første linje: resten kan være React-træet med indhold fra siden.
      const text = message.split('\n', 1)[0]?.slice(0, 300) ?? ''
      log.error('Fejl i vindue', `${text} (${sourceId.split(/[\\/]/).at(-1)}:${lineNumber})`)
    })
    contents.on('preload-error', (_e, _path, error) => log.error('Fejl i preload', error))
    contents.on('unresponsive', () => log.warn('Et vindue svarer ikke'))
    contents.on('responsive', () => log.info('Vinduet svarer igen'))
  })
}
