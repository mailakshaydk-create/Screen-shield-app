import type { BrowserWindow, BrowserWindowConstructorOptions } from 'electron'
import type { NativeBlurSupport, OsFocusResult, OsFocusStatus, PlatformId } from '@shared/types'
import type { LoginItemAdapter } from './login-item'

export interface FocusAdapter {
  getStatus(): Promise<OsFocusStatus>
  /** Returnerer kun 'applied', når OS-kaldet faktisk lykkedes. */
  setEnabled(enabled: boolean): Promise<OsFocusResult>
  openSystemSettings(): Promise<void>
}

/** Alt, der afhænger af operativsystemet, ligger bag denne grænseflade. */
export interface PlatformAdapter {
  readonly id: PlatformId
  readonly focus: FocusAdapter
  readonly loginItem: LoginItemAdapter
  /** Filnavn i resources/. */
  readonly trayIcon: string
  configureApp(): void
  nativeBlurSupport(): NativeBlurSupport
  overlayOptions(): BrowserWindowConstructorOptions
  blurOptions(): BrowserWindowConstructorOptions
  /** Lægger vinduet øverst. Overlay ligger ét lag over systemsløringen. */
  pinOnTop(win: BrowserWindow, layer: 'overlay' | 'blur'): void
}
