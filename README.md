# ClinicCart

A medical-supplies store for clinics and pharmacies in Nigeria, Ghana and Kenya. It is a concept store: the products, brands and batches are invented, there is no sign-in or payment, and nothing ships.

What is real: before ClinicCart confirms a factory-direct order, it runs three checks through [PennyHound](https://pennyhound-mainnet.onrender.com). Each check is a one-cent data purchase. The money is held in escrow on X Layer and released or refunded by an on-chain circuit. Shoppers never see any of this. They only see "Verified" or "Could not be verified", and a stopped or confirmed order.

| Check shown to the shopper | PennyHound seller | Template |
|---|---|---|
| Today's exchange rate | FX live rate | B (within ±5 bps of the quote) |
| Quality certificate for the batch | Batch certificate | E (exactly the sealed document) |
| Import duties and taxes | Landed cost | B |

An order is placed only if every check passes. Otherwise it is stopped, and the failed checks are refunded on-chain.

## Scenarios

| Order | Result |
|---|---|
| Nitrile gloves, batch **NTR-2611-C**, deliver to the **Accra branch** | Rate verified. Certificate doesn't match: refunded. Ghana duty provider doesn't answer: refunded. **Order stopped.** |
| Nitrile gloves, batch **NTR-2611-A**, deliver to **Lagos** | All three verified and paid. **Order confirmed.** |

Both faults are scripted in PennyHound's demo sellers.

## How it fits together

- `src/`: the store (Vite + React, hash routing).
- `api/check.ts`: one serverless function (`POST /api/check`) that runs a single check with the store's PennyHound key. The key stays on the server. In development, Vite mounts the same function.
- `mcp/server.ts`: an MCP server, so an AI purchasing assistant can order from ClinicCart. Its tools are `search_products`, `get_product`, `check_order` and `place_order`. Orders placed through it run the same checks.
- `src/lib/checks.ts`: the shared check logic and the plain-language results.

## Run

```
npm install
cp .env.example .env.local     # set PENNYHOUND_API_KEY (and PENNYHOUND_GATEWAY for testnet or a local gateway)
npm run dev                    # http://localhost:5180
npm run build
```

| Variable | Meaning |
|---|---|
| `PENNYHOUND_API_KEY` | The store's PennyHound account key (`ck_…`). Without it, factory-direct orders can't be checked. |
| `PENNYHOUND_GATEWAY` | Defaults to mainnet, `https://pennyhound-mainnet.onrender.com`. Testnet: `https://penny-hound.onrender.com`. |

On Vercel, import the repo as a Vite project and set both variables in the project settings.

**Any host that runs Node (Pxxl, Render, a VPS):** `npm run build && npm start` runs `server.ts`, which serves the site and `POST /api/check` on `$PORT` (default 3000), with a health check at `/health`. Static hosting alone is not enough: the checks need the server. On Pxxl, `pxxl.toml` already sets the build and start commands; add both variables under **Secrets** and redeploy.

## Use it from an AI assistant (MCP)

```json
{
  "mcpServers": {
    "cliniccart": {
      "command": "npx",
      "args": ["tsx", "mcp/server.ts"],
      "cwd": "/path/to/cliniccart",
      "env": { "PENNYHOUND_API_KEY": "ck_…", "PENNYHOUND_GATEWAY": "https://penny-hound.onrender.com" }
    }
  }
}
```

## Order protection fee

Shown at checkout: 0.15% of the order (minimum $0.25, maximum $25), so $2.85 on a $1,900 order. It is illustrative, and no payment is taken.
