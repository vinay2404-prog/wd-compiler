export interface CodeTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  cdns: string[];
  code: {
    html: string;
    css: string;
    javascript: string;
  };
}

export const CODE_TEMPLATES: CodeTemplate[] = [
  {
    id: "todo-card",
    name: "Interactive To-Do Card",
    category: "Starter",
    description: "Clean dark task card with live DOM updates & console logs.",
    cdns: [],
    code: {
      html: `<div class="card">
  <span class="badge">VSCode + CodePen</span>
  <h1>Web Dev Compiler</h1>
  <p>Edit HTML, CSS, and JavaScript live with console output.</p>
  <div class="input-row">
    <input type="text" id="taskInput" placeholder="Add a quick task..." />
    <button onclick="addTask()">Add</button>
  </div>
  <ul id="taskList"></ul>
</div>`,
      css: `* { box-sizing: border-box; }
body {
  font-family: system-ui, -apple-system, sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  margin: 0;
  background: linear-gradient(135deg, #0f172a, #1e293b);
  color: #f8fafc;
}
.card {
  width: min(420px, 92vw);
  padding: 24px;
  border-radius: 14px;
  background: rgba(30, 41, 59, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.2);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
}
.badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  background: #007acc33;
  color: #38bdf8;
}
h1 { margin: 10px 0 6px; font-size: 22px; }
p { margin: 0 0 16px; color: #94a3b8; font-size: 13px; }
.input-row { display: flex; gap: 8px; }
input {
  flex: 1;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #334155;
  background: #0f172a;
  color: #f8fafc;
}
button {
  padding: 8px 14px;
  border: none;
  border-radius: 8px;
  background: #0284c7;
  color: white;
  font-weight: 600;
  cursor: pointer;
}
ul { list-style: none; padding: 0; margin: 14px 0 0; display: grid; gap: 6px; }
li {
  padding: 8px 10px;
  border-radius: 6px;
  background: #0f172a;
  font-size: 13px;
  cursor: pointer;
}`,
      javascript: `console.log("Workbench ready!");

function addTask() {
  const input = document.getElementById("taskInput");
  const list = document.getElementById("taskList");
  const value = input.value.trim();
  if (!value) return;

  const item = document.createElement("li");
  item.textContent = value;
  item.title = "Click to remove";
  item.addEventListener("click", () => {
    list.removeChild(item);
    console.log("Removed task:", value);
  });

  list.appendChild(item);
  input.value = "";
  console.log("Added task:", value);
}`,
    },
  },
  {
    id: "tailwind-hero",
    name: "SaaS Hero (Tailwind CDN)",
    category: "Tailwind",
    description: "Responsive landing hero with Tailwind Play CDN pre-loaded.",
    cdns: ["https://cdn.tailwindcss.com"],
    code: {
      html: `<div class="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
  <div class="max-w-2xl text-center space-y-6">
    <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20">
      Now in Public Beta
    </span>
    <h1 class="text-4xl sm:text-5xl font-bold tracking-tight">
      Ship web experiments faster in one workspace.
    </h1>
    <p class="text-slate-400 text-base sm:text-lg">
      Combine VSCode editing ergonomics with instant CodePen previews and live console debugging.
    </p>
    <div class="flex flex-wrap justify-center gap-3 pt-2">
      <button id="ctaBtn" class="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 font-medium text-sm transition">
        Launch Playground
      </button>
      <button class="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 font-medium text-sm border border-slate-700 transition">
        View Templates
      </button>
    </div>
  </div>
</div>`,
      css: `/* Tailwind Play CDN is loaded automatically */`,
      javascript: `document.getElementById("ctaBtn")?.addEventListener("click", () => {
  console.info("Clicked Launch Playground!");
});`,
    },
  },
  {
    id: "pricing-grid",
    name: "Pricing Cards + Toggle",
    category: "UI Pattern",
    description: "Monthly / Yearly billing toggle with interactive JS state.",
    cdns: ["https://cdn.tailwindcss.com"],
    code: {
      html: `<div class="min-h-screen bg-zinc-950 text-zinc-100 py-12 px-4">
  <div class="max-w-4xl mx-auto text-center space-y-4">
    <h1 class="text-3xl font-bold">Simple Pricing</h1>
    <div class="inline-flex items-center gap-2 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
      <button id="monthlyBtn" class="px-3 py-1.5 rounded-md text-xs font-medium bg-sky-600 text-white">Monthly</button>
      <button id="yearlyBtn" class="px-3 py-1.5 rounded-md text-xs font-medium text-zinc-400">Yearly (-20%)</button>
    </div>
    <div class="grid sm:grid-cols-2 gap-6 pt-6 text-left">
      <div class="p-6 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
        <h2 class="font-semibold text-lg">Starter</h2>
        <div class="text-3xl font-bold"><span data-price="0">$0</span><span class="text-sm text-zinc-400 font-normal">/mo</span></div>
        <p class="text-xs text-zinc-400">Unlimited public pens & live preview.</p>
      </div>
      <div class="p-6 rounded-xl bg-zinc-900 border border-sky-500/50 space-y-3">
        <h2 class="font-semibold text-lg text-sky-400">Pro</h2>
        <div class="text-3xl font-bold"><span id="proPrice">$15</span><span class="text-sm text-zinc-400 font-normal">/mo</span></div>
        <p class="text-xs text-zinc-400">Private snippets, custom CDNs & cloud sync.</p>
      </div>
    </div>
  </div>
</div>`,
      css: ``,
      javascript: `const monthlyBtn = document.getElementById("monthlyBtn");
const yearlyBtn = document.getElementById("yearlyBtn");
const proPrice = document.getElementById("proPrice");

monthlyBtn.onclick = () => {
  proPrice.textContent = "$15";
  monthlyBtn.className = "px-3 py-1.5 rounded-md text-xs font-medium bg-sky-600 text-white";
  yearlyBtn.className = "px-3 py-1.5 rounded-md text-xs font-medium text-zinc-400";
  console.log("Switched to Monthly billing");
};

yearlyBtn.onclick = () => {
  proPrice.textContent = "$12";
  yearlyBtn.className = "px-3 py-1.5 rounded-md text-xs font-medium bg-sky-600 text-white";
  monthlyBtn.className = "px-3 py-1.5 rounded-md text-xs font-medium text-zinc-400";
  console.log("Switched to Yearly billing");
};`,
    },
  },
  {
    id: "animated-buttons",
    name: "Glass & Glow UI Kit",
    category: "Pure CSS",
    description: "Zero-dependency CSS hover effects & interactive counter.",
    cdns: [],
    code: {
      html: `<div class="stage">
  <h2>CSS Component Kit</h2>
  <div class="row">
    <button class="btn glow" onclick="bump()">Glow Action</button>
    <button class="btn glass" onclick="bump()">Glass Pill</button>
  </div>
  <p id="counter">Clicks: 0</p>
</div>`,
      css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #09090b;
  color: #fafafa;
  font-family: system-ui, sans-serif;
}
.stage { text-align: center; }
.row { display: flex; gap: 12px; justify-content: center; margin: 16px 0; }
.btn {
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: transform .15s ease, box-shadow .2s ease;
}
.btn:active { transform: scale(0.96); }
.glow {
  border: none;
  background: linear-gradient(90deg, #0ea5e9, #6366f1);
  color: white;
  box-shadow: 0 0 20px rgba(14, 165, 233, 0.4);
}
.glow:hover { box-shadow: 0 0 30px rgba(99, 102, 241, 0.7); }
.glass {
  background: rgba(255, 255, 255, 0.06);
  color: #e4e4e7;
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(8px);
}
.glass:hover { background: rgba(255, 255, 255, 0.12); }
#counter { color: #a1a1aa; font-size: 13px; }`,
      javascript: `let count = 0;
function bump() {
  count += 1;
  document.getElementById("counter").textContent = "Clicks: " + count;
  console.log("Button clicked:", count);
}`,
    },
  },
];
