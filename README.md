# ScreenShield

Menulinje-app til macOS og Windows, der dækker fortroligt indhold med skjolde, mens du deler skærm.
Bygget med Electron, TypeScript, React og Tailwind CSS.

> **Status:** Koden er typetjekket, testet på logikniveau og bygget i et miljø uden skærm. Vinduer, tray,
> genveje og skærmdeling er **ikke** afprøvet på rigtig hardware endnu. Gennemfør tjeklisten før lancering.

## Vigtigste begrænsning

**Skjoldene virker kun, når hele skærmen deles.** De er selvstændige vinduer oven på dine apps. Deler du ét
vindue eller én browserfane, kommer skjoldene ikke med, og modtagerne ser alt i vinduet. Advarslen står også
i indstillingerne og bør stå i markedsføringen.

## Kom i gang

Kræver Node.js 22.12 eller nyere.

```bash
npm ci
npm run dev        # Free-plan
npm run dev:pro    # Pro slået til uden licens (kun i udvikling)
```

Første gang åbner en kort guide. Ellers åbner appen intet vindue. Se efter ikonet i menulinjen (macOS) eller systembakken (Windows).
Første `npm run dev` henter selve Electron, så det kræver internet.

| Kommando | Gør |
| --- | --- |
| `npm run typecheck` | Typetjekker main, preload, renderer og test |
| `npm test` | Test af logik og visninger, uden Electron |
| `npm run build` | Typetjek og produktions-build til `out/` |
| `npm run verify` | Build, test og statisk kontrol af outputtet |
| `npm run dist:mac` | Lokal test-dmg (arm64 og x64), ad hoc-signeret. Køres på en Mac |
| `npm run dist:mac:signed` | Signeret og notariseret dmg. Kræver certifikat, se nedenfor |
| `npm run dist:win` | Windows-installer (x64). Køres helst på Windows |
| `npm run icons` | Laver alle ikoner ud fra `build/icon.svg` og kontrollerer dem |
| `npm run icons:check` | Kontrollerer kun de ikoner, der ligger i repoet |

Installationsfiler havner i `release/`.

## Struktur

```
src/main/        Tray, genvejstast, vinduer, IPC, indstillinger, licens
  controller.ts  Ejer appens tilstand og binder modulerne sammen
  platform/      OS-specifikke kald (macOS, Windows, øvrige)
  license/       Licensservice, udbyder (Polar.sh), offline-periode, udvikler-flag
  updates/       Opdateringer med electron-updater
  windows/       Overlay pr. skærm, systemsløring, indstillingsvindue
src/preload/     Typet bro (contextIsolation og sandbox, ingen nodeIntegration)
src/renderer/    Visningerne overlay, indstillinger og guide
src/shared/      Typer, IPC-kontrakt, geometri og tekster (i18n/)
```

**Lokale data** ligger som JSON i `~/Library/Application Support/ScreenShield` og `%APPDATA%\ScreenShield`:
`settings.json`, `license.json` og `profiles.json`. Mappen kan have et andet navn i udvikling. Skjoldenes placering
gemmes kun i profiler, så appen starter altid uden skjolde. Er en fil ødelagt, gemmes den som `.corrupt`, og appen bruger standardværdier.
**Start ved login** gemmes ikke i appen, men læses fra systemet. Kontakten virker kun i en pakket app.

## Guiden ved første start

Tre korte trin om genvejstasten, skjoldene og skærmdeling. Den styres af `hasCompletedOnboarding` i `settings.json`
og regnes som set, når brugeren trykker *Kom i gang* eller lukker vinduet. Afsluttes appen undervejs, kommer guiden
igen ved næste start. Den kan altid åbnes med **Indstillinger, Vis guide igen**. Slet feltet for at teste første start.

## Profiler (Pro)

En profil gemmer skjoldene på de tilsluttede skærme (placering, størrelse og skærm) sammen med stil, farve og tekst
under et navn. Den aktiveres fra menuen eller i indstillingerne og **erstatter** de nuværende skjolde og udseendet.

- Mangler en af profilens skærme, bruges en ledig skærm med samme størrelse og ellers hovedskærmen. Skjolde udelades
  aldrig, holdes altid inden for skærmen, og brugeren får besked om at tjekke dem
- `Controller` kontrollerer planen ved hvert kald. Uden Pro er profilerne låst, men de bliver liggende i filen
- Der kan gemmes 30 profiler med navne på op til 40 tegn. Navnene skrives aldrig i loggen

## Diagnostik og log

Appen skriver hændelser og fejl til `logs/screenshield.log` i datamappen ovenfor. Ved 1 MB omdøbes filen til
`screenshield.old.log`, så der højst er to filer. Alt bliver på computeren, og intet sendes automatisk.

En kunde kan hjælpe med fejlfinding under **Indstillinger, Hjælp til fejlfinding**: *Kopiér diagnostik* lægger
version, system, antal skærme, sprog, plan og de seneste 100 loglinjer i udklipsholderen. *Åbn logmappen* viser filerne.

Loggen må aldrig indeholde skærmindhold, skjoldtekster, licensnøgler eller persondata. Regler for ny kode:

- Brug `log.info`, `log.warn` og `log.error` fra `src/main/diagnostics/logger.ts`, ikke `console`
- Skriv en fast sætning og kun tekniske felter. Log aldrig noget, brugeren har skrevet
- `sanitize.ts` er et ekstra værn. Det fjerner nøgler, mails, IP-adresser, brugernavne i stier og den aktuelle
  licensnøgle og skjoldtekst, men kan ikke genkende al fritekst

Efter en uventet fejl logger appen fejlen, gemmer ventende ændringer og kører videre, så skjoldene ikke forsvinder
midt i en skærmdeling.

## Sprog

Appen findes på dansk og engelsk. Sproget vælges i indstillingerne og skifter med det samme uden genstart.
Standarden er at følge systemet: dansk på et dansk system og ellers engelsk. Egne skjoldtekster oversættes ikke.

Teksterne ligger i `src/shared/i18n/da.ts` og `en.ts`. Typen `Texts` giver en typefejl, hvis en nøgle mangler
eller er overflødig. Et nyt sprog kræver en ny fil, en ny værdi i `Locale` (`src/shared/types.ts`), registrering i
`src/shared/i18n/index.ts` og et navn under `settings.language.options`.

Navnene på de to Fokus-genveje til macOS er ens på begge sprog, så opsætningen overlever et sprogskift.

## Skjoldstile

| Stil | Dækker helt | Bemærk |
| --- | --- | --- |
| Solid (standard) | Ja | Tegnes kun med dækkende farver. Toningen ændrer farven, aldrig dækningen |
| Mønster | Ja | Dækkende diagonale striber |
| Systemsløring | **Nej** | macOS vibrancy og Windows acrylic. Omrids og farver kan anes |

CSS `backdrop-filter` bruges ikke, fordi det ikke slører andre apps' vinduer. Systemsløring gælder altid et helt
vindue, så hvert skjold får sit eget lille sløringsvindue under overlayet. Kan systemet ikke sløre (Windows før
11 22H2, eller gennemsigtighed slået fra), vises skjoldene som solide med en besked om hvorfor.

**Alle tre stile skal testes visuelt på rigtig macOS- og Windows-hardware i Teams, Zoom og Google Meet før
lancering.** Mødeapps optager skærmen forskelligt. "Dækker helt" beskriver, hvad appen tegner. Kun en test med en
modtager viser, hvad der bliver sendt.

## Ikoner

Masteren er `build/icon.svg`. Ret den, kør `npm run icons`, og commit de nye filer. CI og pakning bruger de færdige
filer og tegner dem ikke selv.

| Fil | Størrelse | Bruges til |
| --- | --- | --- |
| `build/icon.png` | 1024 | App-ikon på macOS |
| `build/icon.ico` | 16, 32, 48, 64, 128 og 256 | App og installer på Windows |
| `resources/tray.png` og `tray@2x.png` | 16 og 32 | Systembakken på Windows |
| `resources/trayTemplate.png` og `trayTemplate@2x.png` | 16 og 32 | Menulinjen på macOS |

Der ligger med vilje ingen `icon.icns` i repoet: electron-builder laver den ud fra `icon.png`, når appen pakkes.
Template-ikonerne skal være sorte med gennemsigtig baggrund og beholde `Template` i navnet. Så skifter macOS selv
farve efter menulinjen.

## Tjekliste til rigtig hardware

Kør listen på både Mac og Windows, hvor ikke andet står. Brug en ekstra enhed som mødedeltager.

**Opstart og menu**
- [ ] `npm ci && npm run verify` går igennem
- [ ] Guiden åbner første gang og ikke efter en genstart. Vinduet er mørkt hele vejen op, luk-knappen ses, vinduet kan
      flyttes i toppen, og alt kan læses uden at rulle
- [ ] Tryk på genvejen, mens guiden er åben: redigering virker, og guiden er der stadig bagefter
- [ ] Derefter starter appen uden vindue og uden ikon i Dock eller proceslinje
- [ ] Ikonet er læseligt i lys og mørk menulinje, og alle seks menupunkter virker
- [ ] Afslut lukker appen helt uden fejlbesked, også midt i redigering og med indstillingerne åbne
- [ ] Start appen to gange (Mac: åbn den igen fra Finder): der er stadig ét ikon, og indstillingerne kommer frem
- [ ] Indstillingerne åbner **ikke** af sig selv, når appen startes første gang

**Genvejstast**
- [ ] Cmd+Shift+H / Ctrl+Shift+H åbner og lukker redigering fra en anden app
- [ ] En ny genvej virker med det samme og efter genstart, og den gamle er frigivet
- [ ] En genvej, som en anden app bruger, giver en fejlbesked, og den gamle virker stadig. macOS melder ikke
      altid konflikter, så test også, at genvejen faktisk reagerer

**Redigering**
- [ ] Ramme og hjælpetekst vises på alle skærme, også hen over menulinje og proceslinje
- [ ] Tegn, flyt, ændr størrelse i alle fire hjørner og slet
- [ ] Esc afslutter uden først at klikke, også når musen er på en anden skærm
- [ ] Free: skjold nummer to afvises med en forklaring. `npm run dev:pro`: flere skjolde, alle stile og egen tekst virker
- [ ] Cmd+W / Alt+F4 afslutter kun redigering

**Passiv tilstand**
- [ ] Klik, rulning og skrivning går igennem både på og ved siden af skjoldene
- [ ] Den app, du arbejdede i, får fokus igen efter redigering
- [ ] Skjolde ligger over fuldskærmsapps, præsentationer, Spaces og virtuelle skriveborde
- [ ] Skjolde bliver korrekt placeret ved skalering (fx 150 %) og blandede skærme
- [ ] Til- og frakobling af en ekstra skærm og dvale giver ingen fejl. Skjoldene kommer igen med skærmen
- [ ] Rotér en skærm, og skift opløsning og skalering, mens skjolde er fremme: overlayet dækker hele skærmen, og
      alle skjolde kan ses. Skift tilbage: skjoldene ligger, hvor de lå før
- [ ] Gentag midt i redigering, og tjek bagefter, at klik går igennem på alle skærme

**Skærmdeling: Teams, Zoom og Google Meet (Chrome, Edge, Safari)**
- [ ] Solid: modtageren kan ikke se noget af indholdet, heller ikke ved kanterne
- [ ] Mønster: samme krav
- [ ] Systemsløring: notér for hver app, om den vises, mangler eller kan læses
- [ ] Gentag, mens skjoldet flyttes, og mens du går ind og ud af redigering
- [ ] Bekræft, at deling af ét vindue **ikke** viser skjoldene, så begrænsningen er beskrevet rigtigt
- [ ] Optagelse af mødet viser det samme som den direkte deling

**Indstillinger**
- [ ] Stil, farve, toning og tekst slår igennem med det samme og huskes efter genstart
- [ ] Sprogskift slår igennem i vinduet, menuen og et åbent skjold med det samme og huskes efter genstart
- [ ] Cmd+V / Ctrl+V virker i licensfeltet
- [ ] Farve, toning og forhåndsvisning ser rigtige ud i den pakkede app (streng CSP)
- [ ] macOS: status for Fokus skifter til "Forbundet", når de to genveje er oprettet, og kontakten styrer Fokus
- [ ] Windows 11: systemsløring vises. Windows 10: fallback-beskeden vises
- [ ] Windows: tjek, om Windows selv slår Forstyr ikke til, mens overlayet dækker en hel skærm

**Pakkede apps**
- [ ] `npm run dist:mac`: dmg'en installerer og åbner på både Apple Silicon og Intel
- [ ] `npm run dist:win`: installer, åbn og afinstaller
- [ ] Profiler: gem skjolde på to skærme, genstart appen, og aktivér profilen fra menuen. Skjoldene ligger præcis som før
- [ ] Aktivér den samme profil uden den ekstra skærm: alle skjolde kan ses på hovedskærmen, og der kommer en besked
- [ ] Skift mellem to profiler under en skærmdeling, også med Systemsløring. Se hos modtageren, om indhold når at blive
      vist i selve skiftet
- [ ] Undermenuen Profiler skifter sprog med det samme, og et navn med `&` vises rigtigt
- [ ] Opdateringer uden opsætning: indstillingerne siger, at de ikke er sat op, og knappen er slået fra
- [ ] Opdateringer med signerede builds: 1.0.0 finder 1.0.1, menuen viser den, og den hentes først efter et klik. Luk og
      åbn appen: den er stadig 1.0.0. Hent igen og bekræft: 1.0.1 starter med indstillinger, profiler og licens
- [ ] Slå internettet fra, og tjek for opdateringer: der kommer en forståelig fejl, og appen kører videre
- [ ] `--dev-pro` giver ikke Pro i den pakkede app
- [ ] Start ved login er slået fra fra start. Slå det til, log ud og ind: appen kører uden vindue. Slå det fra igen.
      Prøv også at ændre det i systemets egne indstillinger, og se, at kontakten følger med
- [ ] Kopiér diagnostik, og sæt den ind i en teksteditor: version, system og antal skærme passer, og hverken egen
      skjoldtekst, licensnøgle eller dit brugernavn er med
- [ ] Åbn logmappen viser mappen i Finder og Stifinder
- [ ] Windows: en opdatering beholder Start ved login, og en afinstallation fjerner det fra Jobliste

## Forstyr ikke

Kontakten stopper altid ScreenShields egne notifikationer. Andre apps påvirkes kun, hvis OS-hooken er sat op:

- **macOS:** Der er ingen offentlig API til Fokus. Opret to genveje i appen Genveje med navnene
  `ScreenShield Fokus til` og `ScreenShield Fokus fra`. Så kører kontakten dem.
- **Windows:** Der er ingen offentlig API. Appen siger det og linker til systemindstillingen.

## Planer og priser

| Plan | Pris | Indhold |
| --- | --- | --- |
| Free | 0 USD | Ét aktivt skjold, standardstilen Solid (frostet) og standardtekst |
| Pro Monthly | 4.99 USD pr. måned | Alt i Pro |
| Pro Yearly | 30 USD pr. år | Alt i Pro |
| Pro Lifetime til version 1.x | 60 USD, betales én gang | Alt i Pro i alle 1.x-versioner |

**Pro** giver ubegrænsede skjolde, alle skjoldstile, egne tekster, profiler og op til 3 enheder. Regler og viste priser står i
`src/shared/plans.ts`. Priser og enhedsgrænse skal rettes samme sted og hos Polar.

Et planskifte fjerner aldrig skjolde, der allerede er fremme, fordi det kunne afsløre indhold midt i et møde.
Mister brugeren Pro, vises skjoldene i standardstilen. De gemte Pro-valg kommer igen, hvis licensen fornyes.

## Licenser med Polar.sh

Appen taler kun med `LicenseService`. Udbyderen ligger bag grænsefladen i `src/main/license/provider.ts` og vælges i
`create-provider.ts`. Alt om Polars API står i `src/main/license/polar/api-contract.ts`.

**Læg aldrig en Polar access token i projektet.** Appen bruger kun de offentlige endepunkter under
`/v1/customer-portal/license-keys/`, som ikke kræver en. Alt i `.env` med præfikset `MAIN_VITE_` kan læses i den
færdige app. `npm run verify` stopper, hvis der ligger en token i buildet.

### Tjekliste for live opsætning

- [ ] Opret en organisation i [sandbox](https://sandbox.polar.sh/start), og gennemfør hele listen dér først
- [ ] Opret to benefits af typen **License Keys**: ét til abonnementer og ét til Lifetime 1.x. Sæt **Limit
      Activations** til 3 på begge, og slå kundens egen deaktivering til. Uden grænse afviser Polar aktivering
- [ ] Lad **Expires** være slået fra på Lifetime. Abonnementsnøgler følger selv abonnementet
- [ ] Opret produkterne Pro Monthly, Pro Yearly og Pro Lifetime med priserne ovenfor, og tilknyt den rette benefit
- [ ] Kopiér `.env.example` til `.env`, og udfyld API-adresse, organisations-ID og begge benefit-ID'er
- [ ] Tjek `api-contract.ts` mod [Polars guide](https://polar.sh/docs/features/benefits/validate-license-keys.md):
      adresser, felter, `error`-koder og ordlyden i `detail`
- [ ] Test i sandbox: køb, aktivering, enhed nummer 4, forkert nøgle, opsagt abonnement, fjernelse og uden internet
- [ ] Skift til produktionens ID'er, lad `MAIN_VITE_POLAR_API_URL` være tom, byg igen, og test med et rigtigt køb

### Værd at vide

- **Kontrolleret:** Adresser og felter er tjekket mod Polars dokumentation 25.12.2026 (API-version 2026-10). Et
  gennemført køb og en rigtig nøgle er **ikke** testet endnu.
- **Ordlyden i `detail`** er ikke en del af dokumentationen. Den skelner mellem udløbet, annulleret og opbrugt
  grænse. Ændres den, viser appen en generel besked, men giver aldrig Pro ved en fejl.
- **API-version:** Appen sender ikke `Polar-Version`. Polar anbefaler en fast version, men fjerner den efter højst
  ni måneder, og så ville installerede apps holde op med at virke. Hold øje med Polars
  [API-ændringer](https://polar.sh/docs/changelog/api.md) hvert kvartal.
- **Version 2:** Udelad Lifetime 1.x-benefittet fra `MAIN_VITE_POLAR_BENEFIT_IDS` i 2.x-builds. Så gælder
  abonnementer stadig, mens Lifetime-nøgler kun virker i 1.x.
- **Uden internet** virker Pro i 14 dage efter sidste godkendte tjek. Licensen tjekkes ved opstart og dagligt.
- **Beskyttelse:** `license.json` er almindelig JSON, som en teknisk bruger kan ændre. Det bremser almindelig deling
  af nøgler, men er ikke kopibeskyttelse.

**Udvikler-flag:** `npm run dev:pro` slår Pro til uden licens. Flaget fjernes helt fra produktions-builds, og
`npm run verify` kontrollerer det. Sæt `ALLOW_DEV_PRO` til `false` i `src/main/license/dev-flags.ts` for også at
fjerne det i udvikling.

## Opdateringer

Appen bruger `electron-updater`, men kun når den er pakket og kører på macOS eller Windows. I udvikling og på Linux
indlæses biblioteket slet ikke. Koden ligger i `src/main/updates/`.

Hvert skridt kræver et klik: tjek, hent og **Installer og genstart**, som også skal bekræftes, fordi en genstart
fjerner alle skjolde. Menuen viser, når en ny version er klar, men åbner kun indstillingerne. *Tjek for opdateringer ved
opstart* er slået fra som standard og henter aldrig noget selv. Status og fejl står i loggen.

### Aktivér opdateringer

Indtil trin 1 er gjort, viser appen "Opdateringer er ikke sat op", og den kontakter ingen server.

1. Erstat begge `REPLACE_ME` under `publish` i `electron-builder.yml` med ejer og navn på et **offentligt** GitHub-repo.
   Det kan være et særskilt repo kun til udgivelser, så kildekoden kan ligge privat. Læg aldrig en token i filen:
   den kopieres ind i appen som `app-update.yml`.
2. Sæt signering op, se [Codesigning](#codesigning). **macOS afviser opdateringer til en app uden gyldig signatur.**
   Windows kan opdatere usignerede apps, men så kontrolleres kun filens checksum og ikke udgiveren. Udgiv derfor kun
   signerede versioner. Skift ikke certifikat uden at teste det, for begge systemer sammenligner med den gamle udgiver.
3. Hæv `version` i `package.json`, og byg med `npm run dist:mac:signed` på en Mac og `npm run dist:win` på Windows.
4. Opret en GitHub Release med mærket `v<version>`, fx `v1.0.1`, og læg alle disse filer fra `release/` i den:

   | System | Filer |
   | --- | --- |
   | macOS | `.dmg`, `.zip`, `.blockmap` og `latest-mac.yml` |
   | Windows | `-setup.exe`, `.blockmap` og `latest.yml` |

   Byg begge Mac-arkitekturer i samme kørsel, ellers mangler den ene i `latest-mac.yml`. Omdøb ikke filerne.
5. Udgiv den. Kladder og forhåndsversioner bliver ikke tilbudt til brugerne.

Bygge-kommandoerne bruger `--publish never`, så intet udgives ved et uheld. Vil du senere uploade automatisk, hører
`GH_TOKEN` hjemme i terminalen eller som en GitHub Actions-hemmelighed, aldrig i projektet.

### Test med signerede builds

Brug et særskilt test-repo i trin 1. Installer en signeret 1.0.0, udgiv 1.0.1, og gå tjeklistens punkter om
opdateringer igennem. På Mac skal appen ligge i Programmer og ikke køre fra dmg'en.

**Før version 2.0:** Pro Lifetime gælder kun version 1.x. Beslut, hvordan de kunder skal advares eller blive på 1.x, før
2.0 udgives samme sted. Ellers kan de opdatere sig ud af deres Pro-adgang.

## Codesigning

**macOS** (kræver Apple Developer Program):
1. Installer et "Developer ID Application"-certifikat i Nøglering.
2. Fjern `com.apple.security.cs.disable-library-validation` fra `build/entitlements.mac.plist`. Den er kun til
   usignerede test-builds.
3. Sæt `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD` og `APPLE_TEAM_ID` i terminalen, ikke i projektet.
4. Kør `npm run dist:mac:signed`.

En dmg fra `npm run dist:mac` er kun til din egen test. Hentes den fra nettet, blokerer Gatekeeper den.

**Windows:** Uden certifikat viser SmartScreen en advarsel. Med en `.pfx`-fil sættes `WIN_CSC_LINK` og
`WIN_CSC_KEY_PASSWORD`. Azure Trusted Signing konfigureres under `win` i `electron-builder.yml`.

**Før lancering:** Tjek, at `appId` (`com.screenshield.app`) er den, du vil beholde. Den bør ikke ændres efter første udgivelse.
