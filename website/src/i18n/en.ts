export const en = {
  meta: {
    home: {
      title: 'ScreenShield – Hide what is private when you share your screen',
      description:
        'Cover private messages, bank details and sensitive numbers while you share your screen in Teams, Zoom and Google Meet. For macOS and Windows.'
    },
    privacy: {
      title: 'Privacy policy – ScreenShield',
      description:
        'ScreenShield doesn’t record your screen or send its content anywhere. See what is stored locally and how license checks work.'
    },
    terms: {
      title: 'Terms of service – ScreenShield',
      description: 'The terms for ScreenShield Free and Pro: plans, devices, acceptable use and why you must share your entire screen.'
    },
    refunds: {
      title: 'Refund policy – ScreenShield',
      description: 'How to get a full refund for ScreenShield Pro, and how to cancel a subscription through Polar.sh.'
    },
    imageAlt: 'ScreenShield. Share your screen. Hide what is private.'
  },
  nav: {
    skip: 'Skip to content',
    home: 'ScreenShield, to the top',
    main: 'Main menu',
    features: 'Features',
    pricing: 'Pricing',
    faq: 'FAQ',
    language: 'Language',
    menu: 'Menu',
    download: 'Download'
  },
  hero: {
    pill: 'Privacy shield for macOS and Windows',
    titleShare: 'Share your screen.',
    titleHide: 'Hide what is private.',
    lead: 'Cover private messages, online banking, payslips and sensitive numbers while you present in Teams, Zoom and Google Meet.',
    downloadMac: 'Download for macOS',
    downloadWindows: 'Download for Windows',
    intel: 'Have an Intel Mac? Get the Intel version',
    comingSoon: 'The final downloads will be added here at launch.',
    reassurance: 'Free plan available. No account required. Everything stays on your computer.'
  },
  demo: {
    toggle: 'ScreenShield',
    on: 'On',
    off: 'Off',
    styleLegend: 'Shield style',
    styles: { frosted: 'Frosted', pattern: 'Patterned mask', solid: 'Solid' },
    styleHints: {
      frosted: 'Blur can look different in some meeting apps. For confidential content, use Patterned mask or Solid.',
      pattern: 'Diagonal stripes that cover everything underneath.',
      solid: 'A calm, matte surface that covers everything underneath.'
    },
    captionOn: 'This is what your meeting sees with shields on.',
    captionOff: 'This is what your meeting sees without shields.',
    describeOn:
      'Illustration of a shared screen. Shields cover private messages, a bank account and a column of salaries.',
    describeOff:
      'Illustration of a shared screen. Private messages, a bank account and a column of salaries are visible.',
    sharing: 'You’re sharing your entire screen',
    shieldLabel: 'Hidden by ScreenShield',
    chatTitle: 'Messages',
    chatName: 'Emma',
    chatPublic: 'Are you ready for the 10:00 meeting?',
    chatPrivate: 'The test results are back. Can you call me tonight?',
    chatReply: 'Yes, starting now!',
    chatStatus: 'Active now',
    chatToday: 'Today 09:52',
    chatPrivateMore: 'The doctor said it can’t wait until Monday.',
    chatInput: 'Write a message',
    bankTitle: 'Online banking',
    bankAccount: 'Salary account',
    bankBalance: '$12,480.55',
    bankAvailable: 'Available balance',
    bankEntries: {
      salary: { label: 'Monthly salary', amount: '+$5,240.00' },
      rent: { label: 'Rent', amount: '−$1,850.00' },
      pharmacy: { label: 'Pharmacy', amount: '−$64.20' }
    },
    sheetTitle: 'Team plan.xlsx',
    sheetName: 'Name',
    sheetRole: 'Role',
    sheetSalary: 'Salary',
    roles: { design: 'Design', sales: 'Sales', support: 'Support', finance: 'Finance' },
    salaries: { a: '$84,000', b: '$71,500', c: '$58,200', d: '$92,300' }
  },
  how: {
    title: 'Ready before the meeting starts',
    steps: {
      open: {
        title: 'Open the overlay',
        body: 'Press Cmd+Shift+H on Mac or Ctrl+Shift+H on Windows. The overlay opens on all connected displays.'
      },
      draw: {
        title: 'Draw your shields',
        body: 'Drag boxes over anything sensitive. Then keep working right through them: clicks and scrolling reach the app underneath.'
      },
      share: {
        title: 'Share your entire screen',
        body: 'The shields stay in place on top of your apps while you present.'
      }
    }
  },
  limitation: {
    title: 'Shields only work when you share your entire screen',
    body: 'If you share a single window or a browser tab, the shields aren’t included, and everyone can see what’s in it. Always choose your entire screen in the meeting app.'
  },
  pricing: {
    title: 'Start free. Upgrade when one shield isn’t enough.',
    popular: 'Most popular',
    saving: (percent: number) => `Save about ${percent}% compared with monthly`,
    comingSoon: 'Available at launch',
    plans: {
      free: {
        name: 'Free',
        period: 'forever',
        cta: 'Download free',
        features: {
          shields: '1 active shield',
          style: 'Standard frosted style',
          tools: 'Global shortcut and Do Not Disturb',
          devices: '1 device'
        }
      },
      monthly: {
        name: 'Pro Monthly',
        period: 'per month',
        cta: 'Get Pro Monthly',
        features: {
          shields: 'Unlimited shields',
          styles: 'All shield styles',
          labels: 'Custom labels',
          devices: (count: number) => `Up to ${count} devices`,
          cancel: 'Cancel anytime'
        }
      },
      yearly: {
        name: 'Pro Yearly',
        period: 'per year',
        cta: 'Get Pro Yearly',
        features: { all: 'Everything in Pro', cancel: 'Cancel anytime' }
      },
      lifetime: {
        name: 'Pro Lifetime',
        period: 'one-time payment',
        cta: 'Get Pro Lifetime',
        features: {
          all: 'Everything in Pro',
          version: 'For ScreenShield 1.x',
          updates: '1.x updates and bug fixes included'
        }
      }
    },
    note: (days: number) =>
      `Payments, taxes and receipts are handled securely by Polar.sh. Full refund within ${days} days.`,
    notLive: 'Checkout isn’t open yet. You can buy Pro at launch.'
  },
  privacy: {
    title: 'What’s behind the shield stays with you',
    body: 'ScreenShield places shields on top of your screen. It doesn’t need to know what’s underneath.',
    promises: {
      record: { title: 'Doesn’t record your screen', body: 'The app takes no screenshots and makes no recordings.' },
      cloud: { title: 'Sends no images to the cloud', body: 'Your screen content never leaves your computer through ScreenShield.' },
      store: { title: 'Doesn’t save what’s hidden', body: 'The app never reads or stores the content behind your shields.' }
    },
    license:
      'If you use Pro, the app contacts Polar.sh to check your license. It sends your license key and a generated device name, never anything from your screen.'
  },
  faq: {
    title: 'Frequently asked questions',
    items: {
      apps: {
        q: 'Which meeting apps does it work with?',
        a: 'ScreenShield is designed for meeting apps that can share your entire screen, such as Teams, Zoom and Google Meet. Meeting apps capture the screen in different ways, so do a quick test call before an important meeting.'
      },
      fullScreen: {
        q: 'Why do I have to share my entire screen instead of one window?',
        a: 'Shields are separate windows on top of your apps. When you share a single window or tab, the meeting app only captures that window, so the shields aren’t included.'
      },
      displays: {
        q: 'Does it work with multiple displays?',
        a: 'Yes. The overlay opens on all connected displays, and you can place shields on each one. The Free plan includes one active shield in total.'
      },
      devices: {
        q: 'Can I use the same Pro license on both Mac and Windows?',
        a: (count: number) =>
          `Yes. One Pro license covers up to ${count} devices, in any mix of Mac and Windows. You can remove a device in the app’s settings to free up its place.`
      },
      lifetime: {
        q: 'What does the one-time payment include?',
        a: 'Pro Lifetime gives you all Pro features in every ScreenShield 1.x version, including updates and bug fixes. A future version 2 isn’t included.'
      },
      payment: {
        q: 'How do payments, taxes and refunds work?',
        a: (days: number) =>
          `Polar.sh sells the license, handles the payment, calculates any tax and sends your receipt. If ScreenShield isn’t right for you, contact support within ${days} days of purchase for a full refund.`
      }
    }
  },
  legal: {
    back: 'Back to home',
    updated: 'Last updated:',
    contact: 'Contact',
    company: 'Company',
    address: 'Address',
    cvr: 'Company reg. no. (CVR)',
    email: 'Support',
    draftTitle: 'Draft: not ready for launch',
    draftBody:
      'Fill in every REPLACE_ME field in src/config.ts and read the whole text before launch. Have it checked by a lawyer if you’re in doubt. This note disappears when all fields are filled in.'
  },
  footer: {
    tagline: 'Privacy shields for screen sharing on macOS and Windows.',
    links: 'Support and terms',
    support: 'Support',
    privacy: 'Privacy policy',
    terms: 'Terms',
    refunds: 'Refund policy',
    placeholderLink: 'Added at launch',
    draft: 'Draft: update links and the support email in src/config.ts before launch.'
  }
}

/** Alle sprog skal opfylde denne type, så manglende eller overflødige nøgler giver en typefejl. */
export type Texts = typeof en
