import type { LegalFacts, LegalTexts } from './en'

export const daLegal = (f: LegalFacts): LegalTexts => ({
  privacy: {
    title: 'Privatlivspolitik',
    intro:
      'ScreenShield er lavet til at holde private ting private. Appen optager ikke din skærm, og det, der står på den, forlader aldrig computeren gennem appen. Her kan du læse om de få data, der indgår.',
    sections: {
      controller: {
        title: 'Hvem har ansvaret',
        body: [
          `${f.company} står bag ScreenShield og er dataansvarlig for de data, der er beskrevet her. Du finder vores oplysninger nederst på siden. Skriv til ${f.email}, hvis du har spørgsmål om dine data.`
        ]
      },
      screen: {
        title: 'Det, der er på din skærm',
        body: [
          'ScreenShield tegner skjolde oven på dine andre vinduer. Appen behøver ikke at vide, hvad der ligger nedenunder.',
          '- Appen tager ingen skærmbilleder og laver ingen optagelser.',
          '- Den læser og gemmer ikke indholdet bag dine skjolde.',
          '- Den sender intet skærmindhold til os eller andre.',
          'Din møde-app optager derimod skærmen, når du deler den. Det er møde-appens egen privatlivspolitik, der gælder for det.'
        ]
      },
      local: {
        title: 'Det, der gemmes på din computer',
        body: [
          'Appen gemmer sine indstillinger i lokale filer på din computer. Vi kan ikke se dem.',
          '- Indstillinger: sprog, genvejstast, skjoldets stil, farve og tekst samt dit valg for Forstyr ikke.',
          '- Hvis du bruger Pro: licensnøgle, aktiverings-ID, et genereret enhedsnavn, licensens status, og hvornår den sidst blev tjekket.',
          'Skjoldenes placering gemmes ikke. Appen indeholder ingen statistik, reklamer eller sporing.'
        ]
      },
      license: {
        title: 'Licenstjek',
        body: [
          'Free-planen kontakter ingen licensserver. Bruger du Pro, kontakter appen Polar.sh, når du aktiverer eller fjerner en enhed, og derefter cirka én gang i døgnet for at tjekke, at licensen er gyldig.',
          'Den sender din licensnøgle, aktiverings-ID’et, vores organisations-ID hos Polar og ved aktivering et genereret navn som fx “ScreenShield macos 1a2b3c4d”. Computerens eget navn sendes ikke. Som ved al anden internettrafik kan Polar også se din IP-adresse.'
        ]
      },
      purchase: {
        title: 'Når du køber Pro',
        body: [
          'Polar.sh (Polar Software, Inc.) sælger licensen som Merchant of Record, altså som den formelle sælger. Polar tager imod betalingen, håndterer moms og sender din kvittering, og er selv dataansvarlig for det, du oplyser ved købet. Læs mere på https://polar.sh/legal/privacy-policy.',
          'Vi kan se din ordre hos Polar, herunder navn, email, land, hvad du har købt, og licensens status. Det bruger vi til at levere licensen, give support og håndtere refusioner. Vi får aldrig dit fulde kortnummer.',
          'Polar kan behandle data uden for EU/EØS, blandt andet i USA og Canada. I Polars privatlivspolitik står der, hvordan de bliver beskyttet.'
        ]
      },
      website: {
        title: 'Hjemmesiden og support',
        body: [
          'Hjemmesiden sætter ingen cookies og bruger ingen statistik. Skifter du sprog, gemmes dit valg i din egen browser. Skrifttyper og billeder hentes fra siden selv.',
          'Den virksomhed, der hoster siden, kan kortvarigt logge tekniske data som IP-adresse, browser og tidspunkt for at drive den sikkert.',
          'Skriver du til os, får vi din email-adresse og det, du vælger at fortælle. Send os ikke følsomme oplysninger eller skærmbilleder med privat indhold.'
        ]
      },
      basis: {
        title: 'Hvorfor vi må bruge data, og hvor længe',
        body: [
          '- Ordrer og licenser: for at opfylde aftalen med dig og overholde lovkrav som bogføring. Vi beholder data, så længe licensen er i brug, og derefter så længe loven kræver det.',
          '- Supportmails: vores legitime interesse i at hjælpe dig. Vi sletter dem, når de ikke længere er nødvendige for din henvendelse eller et retskrav.',
          '- Tekniske logs: vores legitime interesse i at holde siden sikker.',
          'Vi sælger ikke dine data og bruger dem ikke til automatiske afgørelser om dig.'
        ]
      },
      rights: {
        title: 'Dine rettigheder',
        body: [
          `Du kan bede om at se, rette, slette eller få en kopi af dine data, og du kan gøre indsigelse mod vores brug eller bede os begrænse den. Skriv til ${f.email}. Når det gælder data, som Polar har ansvaret for, kan du også skrive til privacy@polar.sh.`,
          'Du kan klage til datatilsynet i det land, hvor du bor. I Danmark er det Datatilsynet: https://www.datatilsynet.dk.'
        ]
      },
      changes: {
        title: 'Ændringer',
        body: [
          'Ændrer vi den måde, vi behandler data på, opdaterer vi siden og datoen øverst, før ændringen træder i kraft.'
        ]
      }
    }
  },
  terms: {
    title: 'Vilkår og betingelser',
    intro:
      'Vilkårene gælder, når du henter og bruger ScreenShield. Læs især afsnittet om at dele hele skærmen. Det har betydning for, om dit indhold bliver skjult.',
    sections: {
      agreement: {
        title: 'Aftalen',
        body: [
          `ScreenShield er lavet af ${f.company}. Når du installerer eller bruger appen, accepterer du vilkårene. Er du ikke enig i dem, skal du ikke bruge appen.`,
          'Køber du Pro, er Polar.sh sælger og Merchant of Record. Selve købet er også omfattet af Polars købsvilkår: https://polar.sh/legal/checkout-buyer-terms.'
        ]
      },
      fullScreen: {
        title: 'Vigtigt: Del hele skærmen',
        body: [
          'Skjoldene er selvstændige vinduer oven på dine apps. De kommer kun med i mødet, når du deler hele skærmen. Deler du et enkelt vindue eller en browserfane, kommer skjoldene ikke med, og alle kan se indholdet.',
          '- Møde-apps optager skærmen forskelligt. Tag et testopkald, før du stoler på ScreenShield.',
          '- Systemsløring dækker ikke helt. Omrids og farver kan anes, og den kan se anderledes ud eller mangle i mødet. Brug Solid eller Mønster til fortroligt indhold.',
          '- Tjek, at skjoldene ligger rigtigt, når du flytter vinduer, ruller eller tilslutter en skærm. Et skjold bliver, hvor du har lagt det, og følger ikke med indholdet.',
          'Du bestemmer selv, hvad du deler. ScreenShield er et hjælpemiddel og ikke en garanti for, at oplysninger ikke kan ses.'
        ]
      },
      plans: {
        title: 'Free og Pro',
        body: [
          'Free er gratis og giver ét aktivt skjold i standardstilen på én enhed. Pro giver ubegrænsede skjolde, alle skjoldstile og egne etiketter.',
          `- Pro Monthly: ${f.monthly} pr. måned. Fornyes hver måned, indtil du opsiger.`,
          `- Pro Yearly: ${f.yearly} pr. år. Fornyes hvert år, indtil du opsiger.`,
          `- Pro Lifetime: ${f.lifetime}, som betales én gang. Gælder alle 1.x-versioner, inklusive opdateringer og fejlrettelser. En fremtidig version 2 er ikke inkluderet.`,
          'Den endelige pris, inklusive eventuel moms, vises ved betalingen, før du betaler.'
        ]
      },
      license: {
        title: 'Din licens',
        body: [
          `Du får en personlig, ikke-eksklusiv ret til at bruge appen, både privat og på arbejde. Én Pro-licens kan være aktiv på op til ${f.devices} af dine enheder ad gangen, og du kan frit blande Mac og Windows. Fjern en enhed i appens indstillinger for at frigive pladsen.`,
          'Appen tjekker en Pro-licens over internettet. Uden internet virker Pro i op til 14 dage efter det sidste godkendte tjek.'
        ]
      },
      cancel: {
        title: 'Opsigelse og refusion',
        body: [
          `Du kan når som helst opsige et abonnement i Polars kundeportal: ${f.portal}. Pro virker så til udgangen af den periode, du har betalt for. Derefter går appen tilbage til Free-planen.`,
          `Du kan få alle pengene tilbage inden for ${f.refundDays} dage efter købet. I vores refusionspolitik står der, hvordan du gør.`
        ]
      },
      misuse: {
        title: 'Det må du ikke',
        body: [
          '- Dele, videresælge, udleje eller offentliggøre din licensnøgle.',
          '- Omgå licenstjekket eller grænserne i din plan.',
          '- Kopiere, ændre eller videredistribuere appen, medmindre loven giver dig ret til det.',
          '- Bruge appen til noget ulovligt, fx svindel, eller til at skjule oplysninger, du efter loven har pligt til at vise.',
          'Vi kan lukke en licens, der bliver misbrugt groft. Når det er rimeligt, skriver vi til dig først, så du kan rette op på det.'
        ]
      },
      liability: {
        title: 'Ændringer, fejl og ansvar',
        body: [
          'Vi arbejder for, at appen er stabil, men kan ikke love, at den er fejlfri eller virker med alle møde-apps, styresystemer og fremtidige opdateringer. Skriv til os, hvis noget ikke virker.',
          'I det omfang loven tillader det, er vi ikke ansvarlige for indirekte tab, eller for at indhold bliver synligt i et møde eller en optagelse. Intet i vilkårene begrænser et ansvar, der ikke kan begrænses efter loven, eller dine rettigheder som forbruger.'
        ]
      },
      law: {
        title: 'Opdatering af vilkår og lovvalg',
        body: [
          'Vi kan opdatere vilkårene. Datoen øverst viser den seneste version. Ændringer, der gør en betalt licens væsentligt ringere, gælder ikke for en periode, du allerede har betalt for.',
          'Dansk ret gælder. Er du forbruger, beholder du den beskyttelse, som ufravigelige regler giver dig i det land, hvor du bor.',
          `Har du spørgsmål, så skriv til ${f.email}.`
        ]
      }
    }
  },
  refunds: {
    title: 'Refusionspolitik',
    intro: `Er ScreenShield ikke noget for dig, kan du få alle pengene tilbage inden for ${f.refundDays} dage efter købet. Du behøver ikke at give en grund.`,
    sections: {
      covered: {
        title: 'Det dækker returretten',
        body: [
          `De ${f.refundDays} dage regnes fra den dag, du køber Pro Monthly, Pro Yearly eller Pro Lifetime. Det er ligegyldigt, om du har aktiveret eller brugt licensen.`,
          'Automatiske fornyelser er ikke omfattet. Er der trukket penge for en fornyelse, du ikke ville have, så skriv alligevel, så ser vi på det.',
          'Free-planen er gratis, så du kan prøve appen med din egen møde-app, før du køber.'
        ]
      },
      how: {
        title: 'Sådan får du pengene tilbage',
        body: [
          `Skriv til ${f.email} senest ${f.refundDays} dage efter købet. Oplys:`,
          '- Den email-adresse, du brugte ved købet.',
          '- Ordrenummeret fra kvitteringen, hvis du har det.',
          'Send aldrig kortoplysninger. Dem har vi ikke brug for.'
        ]
      },
      next: {
        title: 'Det sker der bagefter',
        body: [
          'Pengene sendes gennem Polar.sh til den betalingsmetode, du brugte, inklusive den moms, du har betalt. Vi sætter refusionen i gang senest 14 dage efter, at vi har fået din besked. Din bank afgør, hvor hurtigt du kan se pengene.',
          'Når du har fået pengene tilbage, lukkes Pro-licensen. Appen går tilbage til Free-planen, som du gerne må blive ved med at bruge. Har du et abonnement, stoppes det også.'
        ]
      },
      cancel: {
        title: 'Sådan opsiger du et abonnement',
        body: [
          'Du kan selv opsige Pro Monthly og Pro Yearly når som helst:',
          `- Åbn Polars kundeportal: ${f.portal}. Du finder også et link i de mails, Polar har sendt om dit køb.`,
          '- Log ind med den email-adresse, du brugte ved købet.',
          '- Vælg dit abonnement, og opsig det.',
          'Du beholder Pro til udgangen af den periode, du har betalt for, og der trækkes ikke flere penge. En opsigelse udløser ikke i sig selv en refusion. Abonnementet bliver ikke opsagt af, at du sletter appen.',
          'Pro Lifetime er en engangsbetaling, så der er ikke noget at opsige.'
        ]
      },
      rights: {
        title: 'Dine rettigheder efter loven',
        body: [
          'Politikken kommer oven i de rettigheder, loven giver dig som forbruger, fx hvis der er fejl i appen. Den begrænser dem ikke.'
        ]
      }
    }
  }
})
