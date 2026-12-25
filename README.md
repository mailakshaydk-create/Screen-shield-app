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

Appen åbner intet vindue. Se efter ikonet i menulinjen (macOS) eller systembakken (Windows).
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
| `npm run icons` | Tegner placeholder-ikonerne igen |

Installationsfiler havner i `release/`.

## Struktur

```
src/main/        Tray, genvejstast, vinduer, IPC, indstillinger, licens
  controller.ts  Ejer appens tilstand og binder modulerne sammen
  platform/      OS-specifikke kald (macOS, Windows, øvrige)
  license/       Lemon Squeezy, offline-periode, udvikler-flag
  windows/       Overlay pr. skærm, systemsløring, indstillingsvindue
src/preload/     Typet bro (contextIsolation og sandbox, ingen nodeIntegration)
src/renderer/    Visningerne overlay og indstillinger
src/shared/      Typer, IPC-kontrakt, geometri og tekster (i18n/)
```

**Lokale data** ligger som JSON i `~/Library/Application Support/ScreenShield` og `%APPDATA%\ScreenShield`:
`settings.json` og `license.json`. Mappen kan have et andet navn i udvikling. Skjoldenes placering gemmes ikke,
så appen starter altid uden skjolde.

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

## Tjekliste til rigtig hardware

Kør listen på både Mac og Windows, hvor ikke andet står. Brug en ekstra enhed som mødedeltager.

**Opstart og menu**
- [ ] `npm ci && npm run verify` går igennem
- [ ] Appen starter uden vindue og uden ikon i Dock eller proceslinje
- [ ] Ikonet er læseligt i lys og mørk menulinje, og alle fem menupunkter virker
- [ ] Afslut lukker appen helt uden fejlbesked

**Genvejstast**
- [ ] Cmd+Shift+H / Ctrl+Shift+H åbner og lukker redigering fra en anden app
- [ ] En ny genvej virker med det samme og efter genstart, og den gamle er frigivet
- [ ] En genvej, som en anden app bruger, giver en fejlbesked, og den gamle virker stadig. macOS melder ikke
      altid konflikter, så test også, at genvejen faktisk reagerer

**Redigering**
- [ ] Ramme og hjælpetekst vises på alle skærme, også hen over menulinje og proceslinje
- [ ] Tegn, flyt, ændr størrelse i alle fire hjørner og slet
- [ ] Esc afslutter uden først at klikke, også når musen er på en anden skærm
- [ ] Free: skjold nummer to afvises med en forklaring. `npm run dev:pro`: flere skjolde og egen tekst virker
- [ ] Cmd+W / Alt+F4 afslutter kun redigering

**Passiv tilstand**
- [ ] Klik, rulning og skrivning går igennem både på og ved siden af skjoldene
- [ ] Den app, du arbejdede i, får fokus igen efter redigering
- [ ] Skjolde ligger over fuldskærmsapps, præsentationer, Spaces og virtuelle skriveborde
- [ ] Skjolde bliver korrekt placeret ved skalering (fx 150 %) og blandede skærme
- [ ] Til- og frakobling af en ekstra skærm og dvale giver ingen fejl. Skjoldene kommer igen med skærmen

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
- [ ] macOS: status for Fokus skifter til "Forbundet", når de to genveje er oprettet, og kontakten styrer Fokus
- [ ] Windows 11: systemsløring vises. Windows 10: fallback-beskeden vises
- [ ] Windows: tjek, om Windows selv slår Forstyr ikke til, mens overlayet dækker en hel skærm

**Pakkede apps**
- [ ] `npm run dist:mac`: dmg'en installerer og åbner på både Apple Silicon og Intel
- [ ] `npm run dist:win`: installer, åbn og afinstaller
- [ ] `--dev-pro` giver ikke Pro i den pakkede app

## Forstyr ikke

Kontakten stopper altid ScreenShields egne notifikationer. Andre apps påvirkes kun, hvis OS-hooken er sat op:

- **macOS:** Der er ingen offentlig API til Fokus. Opret to genveje i appen Genveje med navnene
  `ScreenShield Fokus til` og `ScreenShield Fokus fra`. Så kører kontakten dem.
- **Windows:** Der er ingen offentlig API. Appen siger det og linker til systemindstillingen.

## Free, Pro og Lemon Squeezy

Free giver ét skjold på de tilsluttede skærme. Pro giver ubegrænsede skjolde og egen tekst. Et planskifte fjerner
aldrig skjolde, der allerede er fremme, fordi det kunne afsløre indhold midt i et møde.

1. Opret produktet i Lemon Squeezy, slå licensnøgler til, og vælg en aktiveringsgrænse.
2. Kopiér `.env.example` til `.env`, og udfyld butikkens og produktets ID. Det er offentlige ID'er.
3. Byg appen igen. Uden ID'erne er aktivering slået fra, og feltet siger det.
4. Test aktivering, forkert nøgle, nøgle til et andet produkt, opbrugt grænse og fjernelse.

Læg aldrig en Lemon Squeezy API-nøgle i projektet. License API'et kræver den ikke, og alt i `.env` med præfikset
`MAIN_VITE_` kan læses i den færdige app. Licensen tjekkes ved opstart og dagligt. Uden forbindelse virker Pro i
14 dage. `license.json` er almindelig JSON, som en teknisk bruger kan ændre. Det bremser almindelig deling af
nøgler, men er ikke kopibeskyttelse.

**Udvikler-flag:** `npm run dev:pro` virker aldrig i en pakket app. Sæt `ALLOW_DEV_PRO` til `false` i
`src/main/license/dev-flags.ts` for at fjerne muligheden helt.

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

**Før lancering:** Udskift placeholder-ikonerne i `build/` og `resources/`, og tjek, at `appId`
(`com.screenshield.app`) er den, du vil beholde. Den bør ikke ændres efter første udgivelse.
