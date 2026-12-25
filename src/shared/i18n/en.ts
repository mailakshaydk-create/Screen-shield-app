import type { Texts } from './da'

export const en: Texts = {
  appName: 'ScreenShield',
  tray: {
    tooltip: 'ScreenShield',
    edit: 'Edit shields',
    toggle: 'Show or hide all shields',
    clear: 'Clear all shields',
    settings: 'Settings',
    quit: 'Quit'
  },
  menu: {
    edit: 'Edit',
    undo: 'Undo',
    redo: 'Redo',
    cut: 'Cut',
    copy: 'Copy',
    paste: 'Paste',
    selectAll: 'Select All',
    closeWindow: 'Close Window'
  },
  notifications: {
    hotkeyConflictTitle: 'Shortcut already in use',
    hotkeyConflictBody: (hotkey) =>
      `Another app is using ${hotkey}. Choose a new shortcut in Settings.`
  },
  shield: {
    defaultLabel: 'Hidden by ScreenShield'
  },
  overlay: {
    windowTitle: 'ScreenShield',
    help: 'Drag to draw a shield. Press Esc to finish.',
    helpHotkey: (hotkey) => `${hotkey} turns editing on and off`,
    freeLimit: 'The Free plan includes one shield. Move the one you have, or upgrade to Pro in Settings.',
    nativeFallback: 'System blur isn’t available here. Shields are shown as solid.',
    removeShield: 'Remove shield',
    resizeShield: 'Resize'
  },
  settings: {
    windowTitle: 'ScreenShield Settings',
    heading: 'Settings',
    language: {
      title: 'Language',
      label: 'App language',
      options: {
        auto: 'Follow system language',
        da: 'Dansk',
        en: 'English'
      }
    },
    hotkey: {
      title: 'Keyboard shortcut',
      description: 'Starts and stops editing from any app.',
      change: 'Change shortcut',
      recording: 'Press the new shortcut…',
      recordingHelp: 'Use at least Cmd, Ctrl or Alt together with another key. Press Esc to cancel.',
      cancel: 'Cancel',
      reset: 'Use default',
      saved: 'Shortcut saved.',
      invalid: 'That combination can’t be used. Try another one.',
      conflict: 'Another app is using that shortcut. Your old shortcut still applies.',
      notRegistered:
        'The shortcut isn’t working right now because another app is using it. Choose a new one, or start editing from the ScreenShield icon.'
    },
    appearance: {
      title: 'Shield appearance',
      preview: 'Preview',
      styleLegend: 'Style',
      styles: {
        solid: {
          name: 'Solid',
          description: 'Frosted, matte and fully opaque. Recommended for screen sharing.'
        },
        native: {
          name: 'System blur',
          description: 'Blurs what’s behind it. Outlines and colors may still be visible.'
        },
        pattern: {
          name: 'Pattern',
          description: 'Fully opaque with diagonal stripes.'
        }
      },
      stylesPro: 'System blur and Pattern require Pro.',
      nativeWarning:
        'System blur may look different or be missing in Teams, Zoom and Google Meet. Use Solid or Pattern for confidential content.',
      nativeUnsupported: {
        'unsupported-platform': 'System blur isn’t available on this system. Shields are shown as solid.',
        'windows-too-old': 'System blur requires Windows 11 22H2 or later. Shields are shown as solid.',
        'reduced-transparency':
          'Transparency is turned off in your system settings. Shields are shown as solid.'
      },
      tintColor: 'Color',
      tintStrength: 'Tint',
      tintValue: (percent) => `${percent}%`,
      tintNative: 'Color and tint only apply to Solid and Pattern.',
      showLabel: 'Show text on shields',
      customLabel: 'Custom text',
      customLabelPro: 'Custom text requires Pro.',
      shareWarning:
        'Share your entire screen when using shields. If you share just one window, the shields aren’t included, and viewers can see everything in it.'
    },
    silent: {
      title: 'Do Not Disturb',
      toggle: 'Silent mode in ScreenShield',
      description: 'Stops ScreenShield’s own notifications. Other apps aren’t affected.',
      osTitle: 'System Do Not Disturb',
      osStatus: {
        ready: 'Connected. The switch also runs your two shortcuts in the Shortcuts app.',
        'needs-setup': 'Not set up. The switch doesn’t change macOS Focus.',
        unsupported: 'Can’t be controlled from here. Turn it on in your system settings.'
      },
      setupMac: (on, off) =>
        `In the Shortcuts app, create two shortcuts that turn Focus on and off. Name them exactly “${on}” (on) and “${off}” (off), then open this window again.`,
      openOs: 'Open system settings',
      osFailed: 'Silent mode was changed in ScreenShield, but the system’s Focus couldn’t be changed.'
    },
    startup: {
      title: 'Startup',
      toggle: 'Start at login',
      description: 'Opens ScreenShield in the background when you log in to your computer.',
      unsupported: 'Can only be changed in the installed app on macOS and Windows.',
      needsApproval:
        'macOS is waiting for your approval. Turn on ScreenShield in System Settings, General, Login Items.',
      failed: 'The setting couldn’t be changed. Try your system’s own settings.'
    },
    license: {
      title: 'License',
      free: 'Free: one active shield in the standard style with the default text.',
      pro: (devices) =>
        `Pro: unlimited shields, all shield styles, custom text and up to ${devices} devices.`,
      upgradeTitle: 'Upgrade to Pro',
      prices: {
        monthly: (price) => `Pro Monthly: ${price} USD per month`,
        yearly: (price) => `Pro Yearly: ${price} USD per year`,
        lifetime: (price) => `Pro Lifetime for version 1.x: ${price} USD, one-time payment`
      },
      devOverride: 'Developer mode: Pro is enabled without a license.',
      keyLabel: 'Pro license key',
      activate: 'Activate',
      activating: 'Activating…',
      deactivate: 'Remove license from this computer',
      deactivating: 'Removing…',
      activeKey: (key) => `Active key: ${key}`,
      deviceName: (name) => `Device name: ${name}`,
      notConfigured: 'License activation isn’t set up in this version yet.',
      problems: {
        expired: 'Your license has expired. Renew it to use Pro again.',
        revoked: 'Your license has been canceled or disabled. Renew it to use Pro again.',
        invalid: 'The license is no longer valid for this computer or this version of the app.',
        'needs-online-check': 'Your license needs to be verified. Connect to the internet and restart the app.'
      },
      errors: {
        'not-configured': 'License activation isn’t set up in this version yet.',
        'empty-key': 'Enter a license key.',
        'invalid-key': 'The key wasn’t recognized. Check that you entered the whole key.',
        'activation-limit':
          'This key is already in use on the maximum number of devices. Remove it from another device first.',
        expired: 'The license has expired.',
        revoked: 'The license has been canceled or disabled.',
        refused:
          'The key couldn’t be activated. Check whether it has expired, been canceled or is in use on too many devices.',
        'wrong-product': 'This key belongs to a different product or version.',
        network: 'Can’t connect to the license server. Check your internet connection and try again.',
        timeout: 'The license server took too long to respond. Try again in a moment.',
        unavailable: 'The license server is having problems right now. Try again later.',
        busy: 'Wait for the current license action to finish.'
      }
    },
    diagnostics: {
      title: 'Troubleshooting',
      description:
        'Copy details about the app, your system and recent events, and send them to support. Screen content, shield text and license keys aren’t included. Nothing is sent automatically.',
      copy: 'Copy diagnostics',
      openLogs: 'Open log folder',
      copied: 'Diagnostics copied. Paste them into an email to support.',
      copyFailed: 'Diagnostics couldn’t be copied. Open the log folder instead.',
      openFailed: 'The log folder couldn’t be opened.'
    },
    version: (version) => `Version ${version}`
  }
}
