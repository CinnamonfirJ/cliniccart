import { useState } from 'react';

const CONFIG = `{
  "mcpServers": {
    "cliniccart": {
      "command": "npx",
      "args": ["tsx", "mcp/server.ts"],
      "cwd": "/path/to/cliniccart",
      "env": { "PENNYHOUND_API_KEY": "ck_…" }
    }
  }
}`;

const TOOLS = [
  ['search_products', 'Find products by name or category'],
  ['get_product', 'Specifications, price and available batches'],
  ['check_order', 'Run the safety checks without ordering'],
  ['place_order', 'Check, then place the order only if every check passes'],
];

export function Assistant() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="wrap section" style={{ maxWidth: 900 }}>
      <span className="eyebrow">For purchasing teams</span>
      <h1 style={{ marginTop: 8 }}>Let your AI assistant restock for you</h1>
      <p className="muted" style={{ marginTop: 10, fontSize: 16 }}>
        Connect ClinicCart to an AI assistant such as Claude, and ask it in plain words: “Order 200 boxes of medium nitrile gloves for the Lagos branch.” It searches the catalog, runs the same safety checks
        as our checkout, and places the order only if they all pass.
      </p>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 28 }}>
        <div className="card pad stack" style={{ gap: 10 }}>
          <h3>What the assistant can do</h3>
          {TOOLS.map(([n, d]) => (
            <div key={n} className="row" style={{ alignItems: 'flex-start' }}>
              <code className="mono" style={{ background: 'var(--bg)', padding: '2px 6px', borderRadius: 6 }}>
                {n}
              </code>
              <span className="small">{d}</span>
            </div>
          ))}
        </div>
        <div className="card pad stack" style={{ gap: 10 }}>
          <h3>What it can't do</h3>
          <p className="small">It can't skip the safety checks, and it can't place an order whose batch certificate, exchange rate or import duties didn't check out.</p>
          <p className="small muted">Each check costs a cent and is refunded automatically if the answer was wrong or late.</p>
        </div>
      </div>

      <div className="card pad stack" style={{ gap: 12, marginTop: 20 }}>
        <div className="row between">
          <h3>Connect it (MCP)</h3>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              void navigator.clipboard.writeText(CONFIG);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <p className="small muted">Add this to your assistant's MCP settings (for Claude Desktop: Settings → Developer → Edit config). Your IT team supplies the key.</p>
        <pre className="mono" style={{ background: 'var(--ink)', color: '#dfe8ee', padding: 16, borderRadius: 10, overflowX: 'auto', margin: 0 }}>
          {CONFIG}
        </pre>
      </div>
    </div>
  );
}
