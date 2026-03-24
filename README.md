# Receipt Split

A web app that lets you upload a photo of a receipt, automatically extracts line items using Claude's vision API, and helps you split the bill among friends.

## Features

- **Receipt scanning** — Drag and drop or click to upload a receipt photo. Claude extracts every line item, tax, and tip automatically.
- **People management** — Add the people at the table with a quick input.
- **Item assignment** — Tap a person's name on any item to assign it. Items can be split between multiple people.
- **Smart splitting** — Tax and tip are distributed proportionally based on each person's share of the subtotal.
- **Bulk actions** — Assign all items to everyone (equal split) or clear all assignments with one click.

## Getting Started

### Prerequisites

- Node.js 20+
- An [Anthropic API key](https://console.anthropic.com/)

### Setup

```bash
git clone https://github.com/NataliaMw/receipt-split.git
cd receipt-split
npm install
```

Create a `.env.local` file in the project root:

```
ANTHROPIC_API_KEY=your_key_here
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How It Works

1. Upload a receipt image (JPG, PNG, etc.)
2. The image is sent to Claude's vision API which returns structured JSON with item names and prices
3. Add the people splitting the bill
4. Click person names on each item to assign them
5. The split summary shows what each person owes, including their proportional share of tax and tip

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Anthropic Claude API](https://docs.anthropic.com/) (vision)
