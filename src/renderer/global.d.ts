import type { ScreenShieldApi } from '../preload/api'

declare global {
  interface Window {
    readonly screenShield: ScreenShieldApi
  }
}
