# Korrelate

**Do markets move together?** Korrelate is a free, educational website that shows how stocks, gold, bonds, currencies and crypto relate to each other, and explains what correlation means to someone who has never heard of it.

**Live site: [korrelate.vercel.app](https://korrelate.vercel.app)**

*[Version française](README.fr.md)*

![The correlations page: a grid of correlations and the reading of one pair](docs/correlations.png)

## What it does

- **Learn**: what correlation is, with a slider from −1 to +1 to play with, six traps to avoid and three questions to test yourself.
- **Correlations**: up to 8 assets among 52, over 1 month to 3 years. Click a number to read it in plain words, see every day as a point, and see how the link changed over time.
- English and French, light and dark, computer and phone.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or later. There is no API key and no database.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm test` | Tests the calculations and the list of assets |
| `npm run typecheck` | Checks the types |
| `npm run build`, then `npm start` | Builds and runs the production version |

## How the numbers are computed

- **Daily changes, not prices.** Two prices that both rise for years look linked even when their days have nothing in common.
- **Matched by date.** Bitcoin trades on Sundays, stocks do not. Only the days on which both assets have a price are compared.
- **Pearson's correlation** on logarithmic changes. The chart of the past uses the 30 sessions before each point.
- **Nothing is invented.** If a price cannot be read, the site says so. The only invented data is in the lesson, and it is labelled.

Known limits: markets do not close at the same time, which can change the correlation measured between Tokyo or Paris and New York, and often lowers it; dividends are not counted. The words "loose", "clear" and "very strong" follow a convention chosen for this site (0.2, 0.5 and 0.8).

## How it is built

Next.js 16, React 19, TypeScript and Chart.js.

```
app/          pages, and api/market-data: the only server code, which reads the prices
components/   what is on the screen
lib/          catalog.ts (assets), math.ts (calculations), i18n.ts (all texts)
styles/       colours and layout
public/       logo and fonts
```

To add an asset, add an entry to `lib/catalog.ts` with its Yahoo Finance symbol and its description in both languages. The server refuses any symbol that is not in this list.

## Put it online

The project runs on [Vercel](https://vercel.com) without any setting: import the repository and deploy.

## Credits

Made by [Hugo Legrand](https://www.linkedin.com/in/hugo-legrand-njal/). The fonts Inter, Newsreader and IBM Plex Mono are under the SIL Open Font License; the licences are in `public/fonts`.

The visual style is inspired by [QuantPad](https://quantpad.ai/). Korrelate is independent and not affiliated with QuantPad, Yahoo or any company mentioned. Next.js, React and Chart.js are under the MIT licence.

The code is open source, under the [MIT licence](LICENSE): reuse it freely, keeping the credit to Hugo Legrand. This does not cover the prices, the names of the assets or the fonts.

This is an educational project, not investment advice. The full legal notice is on the `/legal` page of the site.
