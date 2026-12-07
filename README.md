# ClinicCart

A demo medical-supplies storefront built to demonstrate [PennyHound](https://pennyhound-mainnet.onrender.com). **Not a real shop:** the products, brands, lots and companies are fictional. There is no sign-in and no payment, and nothing ships.

What is real: before a direct-import order is placed, ClinicCart's procurement agent buys three facts through PennyHound. Each one-cent payment is held in escrow on X Layer and settled by an on-chain circuit.

| Check | PennyHound seller | Template |
|---|---|---|
| Exchange rate, USD → destination currency | FX live rate | B (within ±5 bps of the quote) |
| Certificate of analysis for each imported lot | Batch certificate | E (exactly the sealed document) |
| Landed cost (duty, VAT, levies) | Landed cost | B |

The agent places the order only if every check returned 1. Otherwise it blocks the order, and the failed checks are refunded on-chain.

## Demo scenarios

| Order | Result |
|---|---|
| Lot **NTR-2611-C**, ship to the **Accra** branch | Rate paid. The certificate differs from the sealed one: refunded. The Ghana tariff engine drops the call: refunded. **Order blocked.** |
| Lot **NTR-2611-A**, ship to **Lagos** | All three paid. **Order placed.** |

Both faults are scripted in PennyHound's demo sellers and labelled in their responses.

## Run

```
npm install
npm run dev        # http://localhost:5180
npm run build      # static site in dist/ (hash routing; deploys to Vercel as a Vite project)
```

Open **Procurement agent** and pick a network:

- **X Layer testnet** (`https://penny-hound.onrender.com`): "Create a test account" gives the agent a key with free test credit.
- **X Layer mainnet** (`https://pennyhound-mainnet.onrender.com`): spends real USDC. Create and fund an account in the PennyHound dashboard, then paste its API key.
- **Custom gateway**: e.g. a local PennyHound on `http://localhost:8787`.

The API key is kept in this browser's localStorage. ClinicCart never holds a private key: PennyHound's account wallet pays the sellers.

## Pricing shown

PennyHound Protected Checkout: 15 bps of the order value (min $0.25, max $25), so $2.85 on a $1,900 order. It is shown for illustration; the demo charges nothing.
