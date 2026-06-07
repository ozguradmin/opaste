# OPaste — Minimalist, Ultra-Fast Code Sharing & Pastebin Service for AI Agents & Developers

[![Platform Canlı](https://img.shields.io/badge/Live-paste.ozgurguler.tech-d4af37?style=for-the-badge&logo=cloudflare&logoColor=white)](https://paste.ozgurguler.tech)
[![Database](https://img.shields.io/badge/Database-Cloudflare%20KV-orange?style=for-the-badge&logo=cloudflare)](https://www.cloudflare.com/products/workers-kv/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

**OPaste** is an ultra-minimalistic, high-performance, developer-first pastebin and code sharing platform built on Cloudflare Workers and Workers KV. It is engineered with a strict "anti-slop" philosophy: no trackers, no bloated javascript, no cookies, and no unnecessary UI elements. It is designed to be fully compatible with both modern developer browser workflows and otonom/autonomous AI agents (like Cursor, Claude Code, and custom LLM scripts).

---

## ⚡ Key Features

- 🏎️ **Lightning-Fast Edge Execution:** Hosted 100% on Cloudflare Workers, serving requests at the absolute closest edge nodes to the user with sub-10ms response times.
- 🤖 **Agent-First API & CLI Support:** Direct plain-text pipe upload, auto-detection of terminal clients (like `curl`, `wget`, or `PowerShell`), and clean raw content endpoints (`/raw/<id>`).
- 🎨 **Bespoke Premium UI (Taste-Skill v2):** Designed with a high-contrast dark aesthetic (Zinc-950), subtle gold neon accents (`#d4af37`), and physical click interactions (`scale-985`).
- 🔒 **Zero Trackers & Max Privacy:** No database bloat, no IP logging, and automatic secure data purging after exactly 30 days.
- 📄 **No Bloat Philosophy:** Explicitly stripped of useless language dropdowns or formatting widgets. One paste. One click. Clean code.

---

## 🚀 Terminal & API Integration

OPaste detects terminal clients automatically and returns pure CLI-friendly instructions and URLs.

### 1. Upload a file directly from Terminal
```bash
curl --data-binary @myfile.py -H "X-Paste-Title: MyScript" https://paste.ozgurguler.tech/
```

### 2. Pipe standard output (stdin) directly
```bash
echo "Hello World" | curl --data-binary @- https://paste.ozgurguler.tech/
```

### 3. Quick raw snippet upload
```bash
curl --data-binary "Your raw text here" https://paste.ozgurguler.tech/
```

### 4. Fetch raw content directly (perfect for AI Agents & scripts)
```bash
curl https://paste.ozgurguler.tech/raw/<paste_id>
# Or use the .txt extension
curl https://paste.ozgurguler.tech/<paste_id>.txt
```

---

## 🛠️ Deploying to your Cloudflare Account

To host your own instance of OPaste:

1. Clone this repository:
   ```bash
   git clone https://github.com/ozguradmin/opaste.git
   cd opaste
   ```

2. Initialize wrangler and create a Workers KV namespace:
   ```bash
   npx wrangler kv:namespace create PASTE_KV
   ```

3. Update your `wrangler.toml` file with your unique KV Namespace binding ID:
   ```toml
   name = "ozgurpaste"
   main = "src/index.js"
   compatibility_date = "2026-06-05"

   [[kv_namespaces]]
   binding = "PASTE_KV"
   id = "YOUR_KV_NAMESPACE_ID_HERE"
   ```

4. Deploy directly to Cloudflare Workers:
   ```bash
   npx wrangler deploy
   ```

---

## 🌟 SEO & Search Discovery

OPaste is optimized for search engines to ensure that developers looking for a fast, clean pastebin can discover this solution easily:
- **Index Friendly Architecture:** Clean server-side HTML generation with precise semantic tags.
- **Fast First Contentful Paint (FCP):** Server-side rendered in less than 5ms at the Cloudflare Edge, ensuring perfect Google Lighthouse performance scores.
- **Modern Metadata:** Built-in OpenGraph support for beautiful cards when shared on Twitter/X, Discord, or LinkedIn.

---

## ⚖️ License

Distributed under the MIT License. See `LICENSE` for more information.

*Designed with ❤️ by [Özgür Güler](https://ozgurguler.tech).*
