import { macos } from './macos'
import { other } from './other'
import type { PlatformAdapter } from './types'
import { windows } from './windows'

export type { PlatformAdapter } from './types'

export const platform: PlatformAdapter =
  process.platform === 'darwin' ? macos : process.platform === 'win32' ? windows : other
