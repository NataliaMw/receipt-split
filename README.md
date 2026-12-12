# receipt split

Photo of a receipt in, who owes what out.

![receipt split with five items assigned to two people and the totals worked out](./docs/screenshot.png)

The screenshot uses a sample extraction so it can be captured without an API key. With a key, Claude reads the photo.

## What it does

- Upload a receipt photo and Claude's vision API pulls out every line item, tax and tip
- Add the people at the table and tap their names on each item; an item can be shared by several people
- Tax and tip are split in proportion to what each person ordered
- Everything is counted in cents, so the shares always add up to the bill to the penny

## Run it

It needs a server for the Anthropic call, so there is no hosted demo. Your key stays on your machine.

```bash
npm install
cp .env.example .env.local
```

Put your [Anthropic API key](https://console.anthropic.com/) in `.env.local`, then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `ANTHROPIC_MODEL` in `.env.local` to use a different Claude model than the default (`claude-sonnet-5-5`).

```bash
npm test
npm run lint
npm run build
```

## How it works

`src/app/api/extract/route.ts` sends the image to Claude and checks that the reply has real line items before the page sees it. `src/lib/split.ts` does the maths in integer cents: odd cents go to the first people on an item, and the proportional tax and tip use largest-remainder rounding so nothing is lost. `src/lib/split.test.ts` covers it.

## What I would do next

Let you fix a misread price or name before splitting, since receipt photos are never perfect.
