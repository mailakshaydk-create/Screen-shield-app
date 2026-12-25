# ScreenShields hjemmeside

Statisk landingsside på engelsk og dansk. Bygget med Vite, React, TypeScript og Tailwind CSS. Den har ingen backend
og er uafhængig af appen i resten af repoet.

## Lokal udvikling

Kræver Node.js 22.12 eller nyere. Kør kommandoerne i `website/`:

```bash
npm ci
npm run dev        # Lokal server med live-opdatering
npm run build      # TypeScript-tjek og færdig side i dist/
npm run preview    # Viser den færdige side lokalt
```

## Før lancering

Alt, der skal udfyldes, står i `src/config.ts`. Søg efter `REPLACE_ME`.

- [ ] Download-links til macOS (Apple Silicon og Intel) og Windows
- [ ] Checkout Links til de tre Pro-planer fra Polar.sh i produktion, ikke sandbox
- [ ] `siteUrl`: sidens rigtige domæne. Bruges i delings-tags, `robots.txt` og `sitemap.xml`
- [ ] Support-email og adressen på kundeportalen hos Polar (`customerPortal`)
- [ ] Virksomhedsnavn, adresse, CVR-nummer og dato under `legal`
- [ ] De tre juridiske sider er læst igennem, gerne af en jurist. Teksterne er et udkast
- [ ] Priserne svarer til Polar.sh og appens `src/shared/plans.ts`
- [ ] Mærkatet "Mest populær" (`pricing.popular`) passer med de faktiske salg. Ret det ellers, fx til "Bedste værdi"
- [ ] Løfterne om møde-apps er testet på rigtig hardware, se tjeklisten i appens README

Så længe et link er en pladsholder, viser siden "klar ved lancering" og sender ingen videre. Noterne forsvinder
selv, når alt er udfyldt. Filen ender i browseren, så læg aldrig hemmelige nøgler i den.

## Sider

| Adresse | Side |
| --- | --- |
| `/` | Forside |
| `/privacy`, `/terms`, `/refunds` | Privatlivspolitik, vilkår og refusionspolitik |

Buildet laver en HTML-fil til hver side samt `robots.txt`, `sitemap.xml` og `404.html`. Direkte links virker derfor uden
ekstra regler på Cloudflare Pages og Netlify. Vercel læser `vercel.json`. En ny side tilføjes i `src/pages.ts`.

Skjoldet i `public/favicon.svg` og `src/components/logo.tsx` er det samme som i appens `build/icon.svg`. Kør
`npm run images` efter en ændring, så `apple-touch-icon.png` og delingsbilledet `og.png` følger med.

## Tekster

Teksterne ligger i `src/i18n/en.ts` og `da.ts`, og de juridiske tekster i `src/i18n/legal/`. Mangler en nøgle på det ene sprog, fejler buildet. Engelsk vises ved
første besøg, og den besøgendes valg gemmes kun i browseren.

## Udgivelse

Forbind repoet, og brug disse indstillinger på Cloudflare Pages, Vercel eller Netlify:

| Indstilling | Værdi |
| --- | --- |
| Root directory (Netlify: Base directory) | `website` |
| Build command | `npm run build` |
| Output directory (Netlify: Publish directory) | `dist` |
| Node-version | 22.12 eller nyere |

Netlify kan vise publish-mappen som `website/dist`. Det er den samme mappe. Du kan også uploade indholdet af `dist/`
til et andet webhotel. Siden skal ligge i roden af et domæne eller subdomæne, og
webhotellet skal kunne vise `privacy.html` på adressen `/privacy`.
