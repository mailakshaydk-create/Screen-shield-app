export const da = {
  appName: 'ScreenShield',
  tray: {
    tooltip: 'ScreenShield',
    edit: 'Rediger skjolde',
    toggle: 'Vis eller skjul alle skjolde',
    clear: 'Ryd alle skjolde',
    profiles: 'Profiler',
    noProfiles: 'Ingen gemte profiler',
    updateAvailable: (version: string) => `Version ${version} er klar til at blive hentet …`,
    updateReady: (version: string) => `Version ${version} er klar til installation …`,
    manageProfiles: 'Administrer profiler …',
    profilesPro: 'Kræver Pro. Læs mere …',
    settings: 'Indstillinger',
    quit: 'Afslut'
  },
  menu: {
    edit: 'Rediger',
    undo: 'Fortryd',
    redo: 'Gentag',
    cut: 'Klip',
    copy: 'Kopiér',
    paste: 'Sæt ind',
    selectAll: 'Vælg alt',
    closeWindow: 'Luk vindue'
  },
  notifications: {
    hotkeyConflictTitle: 'Genvejstasten er optaget',
    hotkeyConflictBody: (hotkey: string) =>
      `${hotkey} bruges af en anden app. Vælg en ny genvej under Indstillinger.`,
    profileMovedTitle: 'Tjek dine skjolde',
    profileMovedBody: 'En af profilens skærme er ikke tilsluttet. Dens skjolde vises på en anden skærm.'
  },
  shield: {
    defaultLabel: 'Skjult af ScreenShield'
  },
  overlay: {
    windowTitle: 'ScreenShield',
    help: 'Træk for at tegne et skjold. Esc afslutter.',
    helpHotkey: (hotkey: string) => `${hotkey} skifter redigering til og fra`,
    freeLimit: 'Free-planen har ét skjold. Flyt det, du har, eller skift til Pro under Indstillinger.',
    nativeFallback: 'Systemsløring er ikke tilgængelig her. Skjoldene vises som solide.',
    removeShield: 'Fjern skjold',
    resizeShield: 'Ændr størrelse'
  },
  onboarding: {
    windowTitle: 'Velkommen til ScreenShield',
    progress: (step: number, total: number) => `Trin ${step} af ${total}`,
    next: 'Næste',
    back: 'Tilbage',
    finish: 'Kom i gang',
    start: {
      title: 'Velkommen til ScreenShield',
      hotkey: 'Tryk på genvejen for at åbne og lukke redigering, uanset hvilken app du er i.',
      hotkeyTaken:
        'En anden app bruger genvejen, så den virker ikke lige nu. Vælg en ny under Indstillinger, eller åbn redigering fra ikonet.',
      trayMac: 'Appen har intet hovedvindue. Den ligger stille i menulinjen øverst på skærmen, og alt findes under ikonet.',
      trayWindows:
        'Appen har intet hovedvindue. Den ligger stille ved uret på proceslinjen, og alt findes under ikonet. Ser du det ikke, så klik på den lille pil.'
    },
    draw: {
      title: 'Dæk det, andre ikke skal se',
      dragTitle: 'Klik og træk',
      dragBody: 'Tegn et skjold hen over det fortrolige. Flyt det, eller træk i et hjørne. Esc afslutter redigering.',
      clickTitle: 'Arbejd videre bagved',
      clickBody: 'Uden for redigering går dine klik lige igennem skjoldene til appen under dem.',
      profilesTitle: 'Gem hele opsætningen',
      profilesBody: 'Gem dine skjolde som en profil, fx til Teams-møder, og hent dem med ét klik.'
    },
    share: {
      title: 'Del altid hele skærmen',
      warning: 'Skjoldene kommer kun med, når du deler hele skærmen i Teams, Zoom eller Google Meet.',
      screenTitle: 'Hele skærmen',
      screenBody: 'Deltagerne ser skjoldene.',
      windowTitle: 'Ét vindue eller én fane',
      windowBody: 'Skjoldene mangler, og deltagerne ser alt i vinduet.',
      tip: 'Prøv det med en kollega før et vigtigt møde, så du ved, hvad de andre ser.'
    }
  },
  settings: {
    showGuide: 'Vis guide igen',
    windowTitle: 'Indstillinger til ScreenShield',
    heading: 'Indstillinger',
    language: {
      title: 'Sprog',
      label: 'Appens sprog',
      options: {
        auto: 'Følg systemets sprog',
        da: 'Dansk',
        en: 'English'
      }
    },
    hotkey: {
      title: 'Genvejstast',
      description: 'Åbner og lukker redigering fra alle apps.',
      change: 'Skift genvej',
      recording: 'Tryk på den nye genvej …',
      recordingHelp: 'Brug mindst Cmd, Ctrl eller Alt sammen med en tast. Esc annullerer.',
      cancel: 'Annuller',
      reset: 'Brug standard',
      saved: 'Genvejen er gemt.',
      invalid: 'Den kombination kan ikke bruges. Prøv en anden.',
      conflict: 'Genvejen er optaget af en anden app. Den gamle genvej gælder stadig.',
      notRegistered:
        'Genvejen virker ikke lige nu, fordi en anden app bruger den. Vælg en ny, eller åbn redigering fra menulinjen.'
    },
    appearance: {
      title: 'Skjoldets udseende',
      preview: 'Eksempel',
      styleLegend: 'Stil',
      styles: {
        solid: {
          name: 'Solid',
          description: 'Frostet, mat og helt dækkende. Anbefales til skærmdeling.'
        },
        native: {
          name: 'Systemsløring',
          description: 'Slører det bagved. Omrids og farver kan stadig anes.'
        },
        pattern: {
          name: 'Mønster',
          description: 'Helt dækkende med diagonale striber.'
        }
      },
      stylesPro: 'Systemsløring og Mønster kræver Pro.',
      nativeWarning:
        'Systemsløring kan se anderledes ud eller mangle i Teams, Zoom og Google Meet. Brug Solid eller Mønster til fortroligt indhold.',
      nativeUnsupported: {
        'unsupported-platform': 'Systemsløring findes ikke på dette system. Skjoldene vises som solide.',
        'windows-too-old': 'Systemsløring kræver Windows 11 22H2 eller nyere. Skjoldene vises som solide.',
        'reduced-transparency':
          'Gennemsigtighed er slået fra i systemets indstillinger. Skjoldene vises som solide.'
      },
      tintColor: 'Farve',
      tintStrength: 'Toning',
      tintValue: (percent: number) => `${percent} %`,
      tintNative: 'Farve og toning gælder kun Solid og Mønster.',
      showLabel: 'Vis tekst på skjoldet',
      customLabel: 'Egen tekst',
      customLabelPro: 'Egen tekst kræver Pro.',
      shareWarning:
        'Del hele skærmen, når du bruger skjolde. Deler du kun ét vindue, kommer skjoldene ikke med, og modtagerne ser alt i vinduet.'
    },
    profiles: {
      title: 'Profiler',
      description:
        'Gem dine skjolde med placering og udseende, fx til Teams-møder, og hent dem igen med ét klik i menuen.',
      proRequired: 'Profiler er en del af Pro. Du kan opgradere under Licens længere nede.',
      kept: (count: number) =>
        count === 1
          ? 'Din gemte profil er bevaret og kan bruges igen med Pro.'
          : `Dine ${count} gemte profiler er bevaret og kan bruges igen med Pro.`,
      nameLabel: 'Gem de nuværende skjolde som',
      namePlaceholder: 'Fx Teams-møde',
      save: 'Gem',
      cancel: 'Annuller',
      willSave: (count: number) =>
        count === 1 ? '1 skjold gemmes i profilen.' : `${count} skjolde gemmes i profilen.`,
      empty: 'Du har ingen gemte profiler endnu.',
      shields: (count: number) => (count === 1 ? '1 skjold' : `${count} skjolde`),
      activate: 'Aktivér',
      rename: 'Omdøb',
      newName: (name: string) => `Nyt navn til ${name}`,
      delete: 'Slet',
      confirmDelete: 'Vil du slette profilen? Det kan ikke fortrydes.',
      results: {
        saved: 'Profilen er gemt.',
        activated: 'Profilen er aktiv og har erstattet de tidligere skjolde.',
        moved:
          'Profilen er aktiv, men en af dens skærme er ikke tilsluttet. Tjek, at skjoldene dækker det rigtige.',
        'pro-required': 'Profiler kræver Pro.',
        'no-shields': 'Tegn mindst ét skjold, før du gemmer en profil.',
        'invalid-name': 'Skriv et navn på højst 40 tegn.',
        'duplicate-name': 'Der findes allerede en profil med det navn.',
        limit: 'Du har nået det højeste antal profiler. Slet en for at gemme en ny.',
        'not-found': 'Profilen findes ikke længere.',
        failed: 'Det lykkedes ikke. Prøv igen.'
      }
    },
    silent: {
      title: 'Forstyr ikke',
      toggle: 'Lydløs tilstand i ScreenShield',
      description: 'Stopper ScreenShields egne notifikationer. Andre apps påvirkes ikke.',
      osTitle: 'Systemets Forstyr ikke',
      osStatus: {
        ready: 'Forbundet. Kontakten kører også dine to genveje i appen Genveje.',
        'needs-setup': 'Ikke sat op. Kontakten ændrer ikke macOS Fokus.',
        unsupported: 'Kan ikke styres herfra. Slå det til i systemets egne indstillinger.'
      },
      setupMac: (on: string, off: string) =>
        `Opret to genveje i appen Genveje, der slår Fokus til og fra. Kald dem “${on}” og “${off}”, og åbn så dette vindue igen.`,
      openOs: 'Åbn systemindstillinger',
      osFailed: 'Lydløs tilstand er ændret i ScreenShield, men systemets Fokus kunne ikke ændres.'
    },
    startup: {
      title: 'Opstart',
      toggle: 'Start ved login',
      description: 'Åbner ScreenShield i baggrunden, når du logger ind på computeren.',
      unsupported: 'Kan kun ændres i den installerede app på macOS og Windows.',
      needsApproval:
        'macOS venter på din godkendelse. Slå ScreenShield til under Systemindstillinger, Generelt, Log ind-emner.',
      failed: 'Indstillingen kunne ikke ændres. Prøv i systemets egne indstillinger.'
    },
    updates: {
      title: 'Opdateringer',
      auto: 'Tjek for opdateringer ved opstart',
      autoDescription: 'Appen fortæller kun, at der er en ny version. Den henter og installerer intet af sig selv.',
      check: 'Tjek for opdateringer',
      checking: 'Tjekker …',
      download: 'Hent opdatering',
      install: 'Installer og genstart',
      confirmInstall: 'Genstart nu',
      later: 'Senere',
      restartWarning: 'Alle skjolde forsvinder, når appen genstarter. Stop skærmdelingen først.',
      upToDate: 'Du har den nyeste version.',
      available: (version: string) => `Version ${version} er klar til at blive hentet.`,
      downloading: (version: string, percent: number) => `Henter version ${version}: ${percent} %`,
      ready: (version: string) => `Version ${version} er hentet. Installer den, når du ikke deler skærm.`,
      installing: (version: string) => `Installerer version ${version}. Appen genstarter om lidt.`,
      unsupported: 'Opdateringer virker kun i den installerede app på macOS og Windows.',
      notConfigured: 'Opdateringer er ikke sat op i denne version endnu.',
      errors: {
        network: 'Der er ingen forbindelse til opdateringsserveren. Tjek internettet, og prøv igen.',
        failed: 'Opdateringen lykkedes ikke. Prøv igen, eller hent den nyeste version manuelt.'
      }
    },
    license: {
      title: 'Licens',
      free: 'Free: ét aktivt skjold i standardstilen med standardtekst.',
      pro: (devices: string) =>
        `Pro: ubegrænsede skjolde, alle skjoldstile, egen tekst, profiler og op til ${devices} enheder.`,
      upgradeTitle: 'Skift til Pro',
      prices: {
        monthly: (price: string) => `Pro Monthly: ${price} USD pr. måned`,
        yearly: (price: string) => `Pro Yearly: ${price} USD pr. år`,
        lifetime: (price: string) => `Pro Lifetime til version 1.x: ${price} USD, betales én gang`
      },
      devOverride: 'Udviklertilstand: Pro er slået til uden licens.',
      keyLabel: 'Pro-licensnøgle',
      activate: 'Aktivér',
      activating: 'Aktiverer …',
      deactivate: 'Fjern licens fra denne computer',
      deactivating: 'Fjerner …',
      activeKey: (key: string) => `Aktiv nøgle: ${key}`,
      deviceName: (name: string) => `Enhedens navn: ${name}`,
      notConfigured: 'Licensaktivering er ikke sat op i denne version endnu.',
      problems: {
        expired: 'Licensen er udløbet. Forny den for at bruge Pro igen.',
        revoked: 'Licensen er annulleret eller spærret. Forny den for at bruge Pro igen.',
        invalid: 'Licensen gælder ikke længere for denne computer eller denne version af appen.',
        'needs-online-check': 'Licensen skal bekræftes. Opret forbindelse til internettet, og genstart appen.'
      },
      errors: {
        'not-configured': 'Licensaktivering er ikke sat op i denne version endnu.',
        'empty-key': 'Indtast en licensnøgle.',
        'invalid-key': 'Nøglen blev ikke genkendt. Tjek, at hele nøglen er med.',
        'activation-limit': 'Nøglen er allerede i brug på det højeste antal enheder. Fjern den fra en anden enhed først.',
        expired: 'Licensen er udløbet.',
        revoked: 'Licensen er annulleret eller spærret.',
        refused:
          'Nøglen kunne ikke aktiveres. Tjek, om den er udløbet, annulleret eller i brug på for mange enheder.',
        'wrong-product': 'Nøglen hører til et andet produkt eller en anden version.',
        network: 'Der er ingen forbindelse til licensserveren. Tjek internettet, og prøv igen.',
        timeout: 'Licensserveren svarede ikke i tide. Prøv igen om lidt.',
        unavailable: 'Licensserveren har problemer lige nu. Prøv igen senere.',
        busy: 'Vent, til den igangværende licenshandling er færdig.'
      }
    },
    diagnostics: {
      title: 'Hjælp til fejlfinding',
      description:
        'Kopiér oplysninger om appen, systemet og de seneste hændelser, og send dem til support. Skærmindhold, skjoldtekster og licensnøgler er ikke med. Intet sendes automatisk.',
      copy: 'Kopiér diagnostik',
      openLogs: 'Åbn logmappen',
      copied: 'Diagnostikken er kopieret. Sæt den ind i en mail til support.',
      copyFailed: 'Diagnostikken kunne ikke kopieres. Åbn logmappen i stedet.',
      openFailed: 'Logmappen kunne ikke åbnes.'
    },
    version: (version: string) => `Version ${version}`
  }
}

/** Alle sprog skal opfylde denne type, så manglende eller overflødige nøgler giver en typefejl. */
export type Texts = typeof da
