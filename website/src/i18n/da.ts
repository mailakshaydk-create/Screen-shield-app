import type { Texts } from './en'

export const da: Texts = {
  meta: {
    home: {
      title: 'ScreenShield – Skjul det private, når du deler skærm',
      description:
        'Dæk private beskeder, netbank og følsomme tal, mens du deler skærm i Teams, Zoom og Google Meet. Til macOS og Windows.'
    },
    privacy: {
      title: 'Privatlivspolitik – ScreenShield',
      description:
        'ScreenShield optager ikke din skærm og sender ikke indholdet nogen steder. Se, hvad der gemmes lokalt, og hvordan licenstjek fungerer.'
    },
    terms: {
      title: 'Vilkår og betingelser – ScreenShield',
      description: 'Vilkår for ScreenShield Free og Pro: planer, enheder, tilladt brug, og hvorfor du skal dele hele skærmen.'
    },
    refunds: {
      title: 'Refusionspolitik – ScreenShield',
      description: 'Sådan får du alle pengene tilbage for ScreenShield Pro, og sådan opsiger du et abonnement via Polar.sh.'
    },
    imageAlt: 'ScreenShield. Del din skærm. Skjul det private.'
  },
  nav: {
    skip: 'Gå til indholdet',
    home: 'ScreenShield, til toppen',
    main: 'Hovedmenu',
    features: 'Funktioner',
    pricing: 'Priser',
    faq: 'FAQ',
    language: 'Sprog',
    menu: 'Menu',
    download: 'Download'
  },
  hero: {
    pill: 'Privatlivsskjold til macOS og Windows',
    titleShare: 'Del din skærm.',
    titleHide: 'Skjul det private.',
    lead: 'Dæk private beskeder, netbank, lønsedler og følsomme tal, mens du præsenterer i Teams, Zoom og Google Meet.',
    downloadMac: 'Download til macOS',
    downloadWindows: 'Download til Windows',
    intel: 'Har du en Intel-Mac? Hent Intel-versionen',
    comingSoon: 'De endelige downloads bliver lagt her ved lanceringen.',
    reassurance: 'Gratis plan tilgængelig. Ingen konto kræves. Alt bliver på din computer.'
  },
  demo: {
    toggle: 'ScreenShield',
    on: 'Til',
    off: 'Fra',
    styleLegend: 'Skjoldstil',
    styles: { frosted: 'Frosted', pattern: 'Mønstret maske', solid: 'Solid' },
    styleHints: {
      frosted: 'Sløring kan se anderledes ud i nogle møde-apps. Brug Mønstret maske eller Solid til fortroligt indhold.',
      pattern: 'Diagonale striber, der dækker alt nedenunder.',
      solid: 'En rolig, mat flade, der dækker alt nedenunder.'
    },
    captionOn: 'Det her ser mødet, når skjoldene er slået til.',
    captionOff: 'Det her ser mødet uden skjolde.',
    describeOn:
      'Illustration af en delt skærm. Skjolde dækker private beskeder, en bankkonto og en kolonne med lønninger.',
    describeOff:
      'Illustration af en delt skærm. Private beskeder, en bankkonto og en kolonne med lønninger er synlige.',
    sharing: 'Du deler hele skærmen',
    shieldLabel: 'Skjult af ScreenShield',
    chatTitle: 'Beskeder',
    chatName: 'Emma',
    chatPublic: 'Er du klar til mødet kl. 10?',
    chatPrivate: 'Prøvesvarene er kommet. Kan du ringe i aften?',
    chatReply: 'Ja, jeg starter nu!',
    chatStatus: 'Aktiv nu',
    chatToday: 'I dag 09.52',
    chatPrivateMore: 'Lægen siger, at det ikke kan vente til mandag.',
    chatInput: 'Skriv en besked',
    bankTitle: 'Netbank',
    bankAccount: 'Lønkonto',
    bankBalance: '48.250,75 kr.',
    bankAvailable: 'Til rådighed',
    bankEntries: {
      salary: { label: 'Månedsløn', amount: '+31.400,00 kr.' },
      rent: { label: 'Husleje', amount: '−9.200,00 kr.' },
      pharmacy: { label: 'Apotek', amount: '−248,50 kr.' }
    },
    sheetTitle: 'Teamplan.xlsx',
    sheetName: 'Navn',
    sheetRole: 'Rolle',
    sheetSalary: 'Løn',
    roles: { design: 'Design', sales: 'Salg', support: 'Support', finance: 'Økonomi' },
    salaries: { a: '46.500 kr.', b: '41.200 kr.', c: '36.800 kr.', d: '52.400 kr.' }
  },
  how: {
    title: 'Klar, før mødet går i gang',
    steps: {
      open: {
        title: 'Åbn overlayet',
        body: 'Tryk Cmd+Shift+H på Mac eller Ctrl+Shift+H på Windows. Overlayet åbner på alle tilsluttede skærme.'
      },
      draw: {
        title: 'Tegn dine skjolde',
        body: 'Træk bokse hen over det følsomme. Arbejd så videre lige igennem dem: Klik og rul rammer appen nedenunder.'
      },
      share: {
        title: 'Del hele skærmen',
        body: 'Skjoldene bliver liggende oven på dine apps, mens du præsenterer.'
      }
    }
  },
  limitation: {
    title: 'Skjoldene virker kun, når du deler hele skærmen',
    body: 'Deler du kun et enkelt vindue eller en browserfane, kommer skjoldene ikke med, og alle kan se indholdet. Vælg altid hele skærmen i møde-appen.'
  },
  pricing: {
    title: 'Start gratis. Opgrader, når ét skjold ikke er nok.',
    popular: 'Mest populær',
    saving: (percent) => `Spar cirka ${percent} % i forhold til månedlig`,
    comingSoon: 'Klar ved lancering',
    plans: {
      free: {
        name: 'Free',
        period: 'for altid',
        cta: 'Download gratis',
        features: {
          shields: '1 aktivt skjold',
          style: 'Standard frosted stil',
          tools: 'Global genvejstast og Forstyr ikke',
          devices: '1 enhed'
        }
      },
      monthly: {
        name: 'Pro Monthly',
        period: 'pr. måned',
        cta: 'Køb Pro Monthly',
        features: {
          shields: 'Ubegrænsede skjolde',
          styles: 'Alle skjoldstile',
          labels: 'Egne etiketter',
          devices: (count) => `Op til ${count} enheder`,
          cancel: 'Opsig når som helst'
        }
      },
      yearly: {
        name: 'Pro Yearly',
        period: 'pr. år',
        cta: 'Køb Pro Yearly',
        features: { all: 'Alt i Pro', cancel: 'Opsig når som helst' }
      },
      lifetime: {
        name: 'Pro Lifetime',
        period: 'betales én gang',
        cta: 'Køb Pro Lifetime',
        features: {
          all: 'Alt i Pro',
          version: 'Til ScreenShield 1.x',
          updates: 'Inkl. opdateringer og fejlrettelser til 1.x'
        }
      }
    },
    note: (days) =>
      `Betaling, moms og kvittering håndteres sikkert af Polar.sh. Fuld returret i ${days} dage.`,
    notLive: 'Betalingen er ikke åben endnu. Du kan købe Pro ved lanceringen.'
  },
  privacy: {
    title: 'Det bag skjoldet bliver hos dig',
    body: 'ScreenShield lægger skjolde oven på din skærm. Appen behøver ikke at vide, hvad der ligger nedenunder.',
    promises: {
      record: { title: 'Optager ikke skærmen', body: 'Appen tager ingen skærmbilleder og laver ingen optagelser.' },
      cloud: { title: 'Sender ingen billeder til skyen', body: 'Dit skærmindhold forlader aldrig computeren gennem ScreenShield.' },
      store: { title: 'Gemmer ikke det skjulte', body: 'Appen læser og gemmer aldrig indholdet bag skjoldene.' }
    },
    license:
      'Bruger du Pro, kontakter appen Polar.sh for at tjekke licensen. Den sender din licensnøgle og et genereret enhedsnavn, aldrig noget fra skærmen.'
  },
  faq: {
    title: 'Ofte stillede spørgsmål',
    items: {
      apps: {
        q: 'Hvilke møde-apps virker den med?',
        a: 'ScreenShield er lavet til møde-apps, der kan dele hele skærmen, fx Teams, Zoom og Google Meet. Møde-apps optager skærmen forskelligt, så tag et kort testopkald før et vigtigt møde.'
      },
      fullScreen: {
        q: 'Hvorfor skal jeg dele hele skærmen i stedet for et enkelt vindue?',
        a: 'Skjoldene er selvstændige vinduer oven på dine apps. Deler du kun et enkelt vindue eller en fane, optager møde-appen kun det vindue, og så kommer skjoldene ikke med.'
      },
      displays: {
        q: 'Virker den på flere skærme?',
        a: 'Ja. Overlayet åbner på alle tilsluttede skærme, og du kan placere skjolde på dem alle. Free-planen har ét aktivt skjold i alt.'
      },
      devices: {
        q: 'Kan jeg bruge samme Pro-licens på både Mac og Windows?',
        a: (count) =>
          `Ja. Én Pro-licens dækker op til ${count} enheder, og du kan frit blande Mac og Windows. Fjern en enhed i appens indstillinger for at frigive pladsen.`
      },
      lifetime: {
        q: 'Hvad er inkluderet i engangsbetalingen?',
        a: 'Pro Lifetime giver alle Pro-funktioner i alle ScreenShield 1.x-versioner, inklusive opdateringer og fejlrettelser. En fremtidig version 2 er ikke inkluderet.'
      },
      payment: {
        q: 'Hvordan fungerer betaling, moms og returret?',
        a: (days) =>
          `Polar.sh sælger licensen, håndterer betalingen, beregner eventuel moms og sender din kvittering. Er ScreenShield ikke noget for dig, så kontakt support senest ${days} dage efter købet og få alle pengene tilbage.`
      }
    }
  },
  legal: {
    back: 'Tilbage til forsiden',
    updated: 'Senest opdateret:',
    contact: 'Kontakt',
    company: 'Virksomhed',
    address: 'Adresse',
    cvr: 'CVR-nummer',
    email: 'Support',
    draftTitle: 'Kladde: ikke klar til lancering',
    draftBody:
      'Udfyld alle REPLACE_ME-felter i src/config.ts, og læs hele teksten igennem før lancering. Få den tjekket af en jurist, hvis du er i tvivl. Noten forsvinder, når alle felter er udfyldt.'
  },
  footer: {
    tagline: 'Privatlivsskjolde til skærmdeling på macOS og Windows.',
    links: 'Support og vilkår',
    support: 'Support',
    privacy: 'Privatlivspolitik',
    terms: 'Vilkår',
    refunds: 'Refusionspolitik',
    placeholderLink: 'Tilføjes ved lancering',
    draft: 'Kladde: Opdater links og support-email i src/config.ts før lancering.'
  }
}
