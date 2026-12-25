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
- [ ] Support-email samt links til privatlivspolitik, vilkår og refusionspolitik
- [ ] Priserne svarer til Polar.sh og appens `src/shared/plans.ts`
- [ ] Mærkatet "Mest populær" (`pricing.popular`) passer med de faktiske salg. Ret det ellers, fx til "Bedste værdi"
- [ ] Løfterne om møde-apps er testet på rigtig hardware, se tjeklisten i appens README

Så længe et link er en pladsholder, viser siden "klar ved lancering" og sender ingen videre. Noterne forsvinder
selv, når alt er udfyldt. Filen ender i browseren, så læg aldrig hemmelige nøgler i den.

## Tekster

Teksterne ligger i `src/i18n/en.ts` og `da.ts`. Mangler en nøgle på det ene sprog, fejler buildet. Engelsk vises ved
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
til et hvilket som helst andet webhotel.
