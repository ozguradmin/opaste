export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, X-Paste-Title, X-Paste-Lang"
        }
      });
    }

    if (path === "/help" || path === "/help/") {
      return new Response(getHelpText(url.origin), {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    if (path.startsWith("/raw/") || path.endsWith(".txt") || path.endsWith("/raw")) {
      let id = "";
      if (path.startsWith("/raw/")) {
        id = path.substring(5);
      } else if (path.endsWith(".txt")) {
        id = path.substring(1, path.length - 4);
      } else {
        id = path.substring(1, path.length - 4);
      }

      const dataStr = await env.PASTE_KV.get(id);
      if (!dataStr) {
        return new Response("Error: Paste not found\n", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }

      try {
        const pasteObj = JSON.parse(dataStr);
        return new Response(pasteObj.content, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Access-Control-Allow-Origin": "*"
          }
        });
      } catch (e) {
        return new Response(dataStr, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }
    }

    if (request.method === "POST" && (path === "/api/create" || path === "/create" || path === "/")) {
      try {
        let content = "";
        let title = "Untitled";
        let lang = "text";

        const contentType = request.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const body = await request.json();
          content = body.content || "";
          title = body.title || "Untitled";
          lang = body.lang || "text";
        } else {
          content = await request.text();
          title = request.headers.get("X-Paste-Title") || "CLI Paste";
          lang = request.headers.get("X-Paste-Lang") || "text";
        }

        if (!content.trim()) {
          return new Response("Error: Paste content cannot be empty\n", { status: 400 });
        }

        const id = Math.random().toString(36).substring(2, 8);
        const pasteData = {
          id,
          title,
          content,
          lang,
          createdAt: new Date().toISOString()
        };

        const expirationTtl = 30 * 24 * 60 * 60;
        await env.PASTE_KV.put(id, JSON.stringify(pasteData), { expirationTtl });

        const returnUrl = `${url.origin}/${id}`;
        const rawUrl = `${url.origin}/raw/${id}`;

        const userAgent = request.headers.get("user-agent") || "";
        const isCli = userAgent.includes("curl") || userAgent.includes("Wget") || userAgent.includes("PowerShell") || path === "/";

        if (isCli) {
          return new Response(`OPaste -> Upload Successful!\n\nView URL: ${returnUrl}\nRaw URL:  ${rawUrl}\n\nOverwriting target file directly:\nInvoke-WebRequest -Uri "${rawUrl}" -OutFile "your_file.py"\n`, {
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Access-Control-Allow-Origin": "*"
            }
          });
        }

        return new Response(JSON.stringify({ success: true, id, url: returnUrl, raw: rawUrl }), {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        });
      } catch (err) {
        return new Response(`Error: ${err.message}\n`, { status: 500 });
      }
    }

    const pasteId = path.substring(1);
    if (pasteId && pasteId.length === 6 && !pasteId.includes("/")) {
      const dataStr = await env.PASTE_KV.get(pasteId);
      if (dataStr) {
        const pasteObj = JSON.parse(dataStr);
        return new Response(getWebHTML(pasteObj, url.origin), {
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
      }
    }

    const userAgent = request.headers.get("user-agent") || "";
    const isCli = userAgent.includes("curl") || userAgent.includes("Wget") || userAgent.includes("PowerShell");
    if (isCli && path === "/") {
      return new Response(getHelpText(url.origin), {
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }

    if (path === "/" || path === "") {
      return new Response(getIndexHTML(url.origin), {
        headers: { "Content-Type": "text/html; charset=utf-8" }
      });
    }

    return new Response("Error: Page not found\n", { status: 404 });
  }
};

function getHelpText(origin) {
  return `OPaste | Terminal & Agent API Usage Guide
===============================================

1. Upload a file directly:
   $ curl --data-binary @myfile.py -H "X-Paste-Title: MyScript" ${origin}/

2. Upload raw text from terminal input (no file needed):
   $ echo "Hello World" | curl --data-binary @- ${origin}/
   OR
   $ curl --data-binary "Your text content here" ${origin}/

3. Download / fetch RAW content directly (for Agents & scripts):
   $ curl ${origin}/raw/<paste_id>
   $ curl ${origin}/<paste_id>.txt

4. Expiration policy:
   All pastes are automatically stored and kept for exactly 30 days.

5. Dynamic file replacing:
   $ Invoke-WebRequest -Uri "${origin}/raw/<paste_id>" -OutFile "your_file.py"
`;
}

// Ultra-premium Taste-Skill v2 layout (Zinc-950, Gold neon, bespoke layout, absolutely NO em-dash, NO language selection)
function getIndexHTML(origin) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OPaste | Minimal Code Sharing & Pastebin for Developers and AI Agents</title>
    <meta name="description" content="OPaste is an ultra-fast, zero-bloat, secure code sharing and pastebin service. Built on Cloudflare Workers for instant edge execution. Perfect for terminal pipelines and AI agents.">
    <meta name="keywords" content="pastebin, paste, code share, share code, developer tools, cloudflare workers, secure paste, no tracking pastebin, minimal pastebin, ai agent pastebin">
    <!-- OpenGraph Metadata -->
    <meta property="og:title" content="OPaste | Minimal Code Sharing & Pastebin">
    <meta property="og:description" content="The ultra-fast, developer-first pastebin with zero trackers. Perfect for terminal pipelines, custom scripts, and autonomous AI agents.">
    <meta property="og:url" content="https://paste.ozgurguler.tech">
    <meta property="og:type" content="website">
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { 
            background-color: #09090b; 
            color: #f4f4f5; 
            font-family: 'Plus Jakarta Sans', sans-serif;
            letter-spacing: -0.01em;
        }
        .mono { font-family: 'JetBrains Mono', monospace; }
        .border-gold { border-color: #d4af37; }
        .text-gold { color: #d4af37; }
        .bg-gold { background-color: #d4af37; }
        .bg-zinc-deep { background-color: #0c0c0e; }
        
        /* Premium custom inputs with smooth glow */
        .premium-input {
            background-color: #030303;
            border: 1px solid #1f1f23;
            border-radius: 6px;
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .premium-input:focus {
            outline: none;
            border-color: #d4af37;
            box-shadow: 0 0 12px rgba(212, 175, 55, 0.12);
        }
        
        /* Interactive click effect (btn-push) */
        .btn-push {
            transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .btn-push:active {
            transform: scale(0.985);
            opacity: 0.95;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #09090b; }
        ::-webkit-scrollbar-thumb { background: #1f1f23; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #d4af37; }
    </style>
</head>
<body class="min-h-screen flex flex-col justify-between selection:bg-gold/20 selection:text-gold">
    
    <!-- Top Nav with refined spacing and thin bottom gold accent -->
    <header class="max-w-6xl w-full mx-auto flex justify-between items-center px-6 py-5 border-b border-zinc-900">
        <div class="flex items-center space-x-3.5">
            <span class="text-xl font-extrabold tracking-tight text-gold mono">OPASTE</span>
            <span class="text-[10px] uppercase font-bold tracking-widest bg-zinc-850 text-zinc-400 px-2 py-0.5 rounded border border-zinc-700/50">V1.1.0</span>
        </div>
        <div class="hidden sm:block text-[10px] text-zinc-500 tracking-widest uppercase font-semibold">
            Secure | Fast | Designed for Agents
        </div>
    </header>

    <!-- Bespoke, tight asymmetrical Grid (3/5 layout to remove large gap and center everything) -->
    <main class="max-w-6xl w-full mx-auto my-10 px-6 flex-grow grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        <!-- Left Bento Sidebar (4 cols) -->
        <div class="lg:col-span-4 flex flex-col gap-6">
            <!-- Overview Bento Card with golden gradient border -->
            <div class="bg-zinc-deep p-6 rounded-lg border border-zinc-800/80 flex flex-col justify-between h-auto min-h-[160px] relative overflow-hidden group">
                <div class="absolute -right-16 -top-16 w-32 h-32 bg-gold/5 rounded-full blur-2xl transition duration-500 group-hover:bg-gold/10"></div>
                <div>
                    <h2 class="text-xs font-bold text-gold uppercase tracking-widest mb-2.5">01 | Overview</h2>
                    <p class="text-xs text-zinc-400 leading-relaxed font-light">
                        OPaste is an ultra-minimalistic, zero-tracker paste tool specifically engineered for high-performance terminal pipelines, custom shell scripts, and autonomous AI agents.
                    </p>
                </div>
                <div class="text-[10px] text-zinc-600 font-mono mt-4">Storage Policy: Auto-expires in 30 days</div>
            </div>

            <!-- CLI Commands Bento Card with enhanced line height and distinct monospace styling -->
            <div class="bg-zinc-deep p-6 rounded-lg border border-zinc-800/80 flex flex-col justify-between flex-grow">
                <div>
                    <h2 class="text-xs font-bold text-gold uppercase tracking-widest mb-4">02 | Terminal Upload</h2>
                    <p class="text-[11px] text-zinc-500 mb-4 leading-relaxed font-light">Piping text or pushing files directly into the service is fully supported via standard HTTP protocols:</p>
                    
                    <div class="space-y-4">
                        <div>
                            <span class="text-[10px] text-zinc-600 font-mono block mb-1">Direct Raw Input (Piped)</span>
                            <div class="bg-black p-3 rounded font-mono text-[11px] text-zinc-400 border border-zinc-900/60 overflow-x-auto select-all">
                                curl --data-binary "Your text content here" ${origin}/
                            </div>
                        </div>
                        <div>
                            <span class="text-[10px] text-zinc-600 font-mono block mb-1">Pipe / Echo directly</span>
                            <div class="bg-black p-3 rounded font-mono text-[11px] text-zinc-400 border border-zinc-900/60 overflow-x-auto select-all">
                                echo "quick snippet" | curl --data-binary @- ${origin}/
                            </div>
                        </div>
                        <div>
                            <span class="text-[10px] text-zinc-600 font-mono block mb-1">Upload Local File</span>
                            <div class="bg-black p-3 rounded font-mono text-[11px] text-zinc-400 border border-zinc-900/60 overflow-x-auto select-all">
                                curl --data-binary @file.py -H "X-Paste-Title: CustomTitle" ${origin}/
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Right Core Editor (8 cols) -->
        <div class="lg:col-span-8 bg-zinc-deep p-6 rounded-lg border border-zinc-800/80 flex flex-col justify-between h-full">
            <form id="pasteForm" class="flex flex-col h-full space-y-5">
                <div>
                    <label class="block text-[10px] text-zinc-600 font-semibold uppercase tracking-wider mb-1.5">Title</label>
                    <input type="text" id="title" class="w-full premium-input px-3 py-2 text-xs text-zinc-200" placeholder="Untitled">
                </div>

                <div class="flex-grow flex flex-col">
                    <label class="block text-[10px] text-zinc-600 font-semibold uppercase tracking-wider mb-1.5">Content</label>
                    <textarea id="content" required class="w-full flex-grow h-[390px] premium-input p-4 text-xs font-mono text-zinc-300 leading-relaxed resize-none" placeholder="Paste or type your content here..."></textarea>
                </div>

                <button type="submit" class="w-full bg-gold text-black py-3 rounded font-bold uppercase tracking-widest text-xs btn-push transition duration-150 hover:bg-yellow-600">
                    Create Paste
                </button>
            </form>
        </div>
    </main>

    <!-- Footer with customized, clean vertical spacing and exact link targets -->
    <footer class="max-w-6xl w-full mx-auto text-center py-6 border-t border-zinc-900 text-xs text-zinc-600">
        &copy; 2026 OPaste | Custom crafted by <a href="https://ozgurguler.tech" target="_blank" class="text-zinc-500 hover:text-gold border-b border-dashed border-zinc-700/50 transition">Özgür Güler</a>. All uploads auto-expire in 30 days.
    </footer>

    <script>
        document.getElementById('pasteForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = e.target.querySelector('button');
            btn.disabled = true;
            btn.innerText = 'UPLOADING...';

            const payload = {
                title: document.getElementById('title').value || 'Untitled',
                lang: 'text',
                content: document.getElementById('content').value
            };

            try {
                const res = await fetch('/api/create', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success) {
                    window.location.href = '/' + data.id;
                } else {
                    alert('Error: ' + data.error);
                }
            } catch (err) {
                alert('API Connection Failure.');
            } finally {
                btn.disabled = false;
                btn.innerText = 'CREATE PASTE';
            }
        });
    </script>
</body>
</html>`;
}

// Belirli bir Paste Görüntüleme HTML (English)
function getWebHTML(paste, origin) {
  const rawUrl = `${origin}/raw/${paste.id}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${paste.title} | OPaste — Secure Code Sharing</title>
    <meta name="description" content="View shared snippet '${paste.title}' on OPaste. High-performance, zero-tracker, secure code hosting at the Cloudflare Edge.">
    <!-- OpenGraph Metadata -->
    <meta property="og:title" content="${paste.title} | OPaste">
    <meta property="og:description" content="View this secure code snippet shared via OPaste. Sub-10ms response times at the edge.">
    <meta property="og:type" content="article">
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { 
            background-color: #09090b; 
            color: #f4f4f5; 
            font-family: 'Plus Jakarta Sans', sans-serif;
            letter-spacing: -0.01em;
        }
        .mono { font-family: 'JetBrains Mono', monospace; }
        .text-gold { color: #d4af37; }
        .bg-gold { background-color: #d4af37; }
        .border-gold { border-color: #d4af37; }
        .bg-zinc-deep { background-color: #0c0c0e; }
        .btn-push { transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1); }
        .btn-push:active { transform: scale(0.985); }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #09090b; }
        ::-webkit-scrollbar-thumb { background: #1f1f23; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #d4af37; }
    </style>
</head>
<body class="min-h-screen flex flex-col justify-between selection:bg-gold/20 selection:text-gold">
    
    <header class="max-w-6xl w-full mx-auto flex justify-between items-center px-6 py-5 border-b border-zinc-900">
        <div class="flex items-center space-x-3.5">
            <a href="/" class="text-xl font-extrabold tracking-tight text-gold mono hover:opacity-85">OPASTE</a>
            <span class="text-[10px] uppercase font-bold tracking-widest bg-zinc-850 text-zinc-400 px-2 py-0.5 rounded border border-zinc-700/50">V1.1.0</span>
        </div>
        <a href="/" class="text-xs text-gold border border-gold/40 rounded px-4 py-1.5 hover:bg-gold hover:text-black transition uppercase tracking-wider font-semibold btn-push">New Paste</a>
    </header>

    <main class="max-w-6xl w-full mx-auto my-8 px-6 flex-grow flex flex-col gap-6">
        <!-- Paste Info Bar -->
        <div class="bg-zinc-deep p-6 rounded-lg border border-zinc-800/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h1 class="text-lg font-bold text-zinc-100 tracking-tight">${paste.title}</h1>
                <p class="text-xs text-zinc-500 mt-1 font-light">Created: ${new Date(paste.createdAt).toLocaleString('en-US')}</p>
            </div>
            <div class="flex flex-wrap gap-2">
                <button onclick="copyContent()" class="bg-gold text-black px-4 py-2 rounded text-xs font-bold uppercase tracking-wider btn-push hover:bg-yellow-600 transition">Copy</button>
                <button onclick="copyLink()" class="bg-zinc-800 text-zinc-300 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider btn-push hover:bg-zinc-700 transition">Copy Link</button>
                <a href="${rawUrl}" target="_blank" class="border border-zinc-700 text-zinc-400 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider hover:bg-zinc-800 transition btn-push">Show Raw</a>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <!-- Left Panel: Agent Guide -->
            <div class="lg:col-span-4 bg-zinc-deep p-6 rounded-lg border border-zinc-800/80 flex flex-col justify-between h-auto">
                <div>
                    <h2 class="text-xs font-bold text-gold uppercase tracking-widest mb-4">03 | Agent & Script Integration</h2>
                    <p class="text-xs text-zinc-400 leading-relaxed mb-4">You can easily download, fetch, or dynamically replace target scripts using these direct endpoints:</p>
                    
                    <div class="space-y-4">
                        <div>
                            <span class="text-[10px] text-zinc-500 font-mono block mb-1">Direct Raw Endpoint (Agent Input)</span>
                            <div class="bg-black p-3 rounded font-mono text-[11px] text-zinc-400 border border-zinc-900/60 break-all select-all">
                                ${rawUrl}
                            </div>
                        </div>
                        <div>
                            <span class="text-[10px] text-zinc-500 font-mono block mb-1">Windows PowerShell Overwrite</span>
                            <div class="bg-black p-3 rounded font-mono text-[11px] text-zinc-400 border border-zinc-900/60 break-all select-all">
                                Invoke-WebRequest -Uri "${rawUrl}" -OutFile "generate_voice.py"
                            </div>
                        </div>
                        <div>
                            <span class="text-[10px] text-zinc-500 font-mono block mb-1">Linux / macOS Curl Overwrite</span>
                            <div class="bg-black p-3 rounded font-mono text-[11px] text-zinc-400 border border-zinc-900/60 break-all select-all">
                                curl -o "generate_voice.py" "${rawUrl}"
                            </div>
                        </div>
                    </div>
                </div>
                <div class="text-[10px] text-zinc-600 mt-6 leading-relaxed">This paste will expire and be deleted from the server database in 30 days automatically.</div>
            </div>

            <!-- Right Panel: Refined Editor Block with Dedicated Header & Copy Button -->
            <div class="lg:col-span-8 bg-zinc-deep p-6 rounded-lg border border-zinc-800/80 flex flex-col h-full min-h-[380px]">
                <div class="flex justify-between items-center mb-3 px-1">
                    <span class="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">Paste Contents</span>
                    <button onclick="copyContent()" class="text-[9px] text-gold border border-gold/30 rounded-full px-3 py-1 uppercase font-mono tracking-wider hover:bg-gold hover:text-black transition btn-push">Copy</button>
                </div>
                <pre class="bg-black p-4 rounded border border-zinc-900/80 overflow-x-auto text-xs font-mono text-zinc-300 leading-relaxed flex-grow max-h-[550px]"><code id="codeBlock">${escapeHTML(paste.content)}</code></pre>
            </div>
        </div>
    </main>

    <footer class="max-w-6xl w-full mx-auto text-center py-6 border-t border-zinc-900 text-xs text-zinc-600">
        &copy; 2026 OPaste | Custom crafted by <a href="https://ozgurguler.tech" target="_blank" class="text-zinc-500 hover:text-gold border-b border-dashed border-zinc-700/50 transition">Özgür Güler</a>. All uploads auto-expire in 30 days.
    </footer>

    <script>
        function copyContent() {
            const code = document.getElementById('codeBlock').innerText;
            navigator.clipboard.writeText(code);
            alert('Copied successfully!');
        }
        function copyLink() {
            navigator.clipboard.writeText(window.location.href);
            alert('Link copied!');
        }
    </script>
</body>
</html>`;
}

function escapeHTML(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
