const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

const businessEngines = [
  {
    id: "01_lead_engine",
    title: "1. B2B Cold Outreach & Pipeline Closer",
    category: "Sales / B2B",
    desc: "Scrapes ICP profile data, generates personalized cold email and LinkedIn sequences with objection handlers.",
    tags: ["Lead Nurturing", "Email Sequences", "CRM"],
    systemPrompt: "You are an elite B2B sales copywriter. Generate a 4-touch high-converting cold email sequence tailored to the specified ICP, focusing on acute pain points, value props, and low-friction CTAs."
  },
  {
    id: "02_reels_factory",
    title: "2. Short-Form Video & Viral Reels Factory",
    category: "Media / Content",
    desc: "Autonomous creation of 30-day reel scripts, hooks, B-roll framing cues, and auto-caption layouts.",
    tags: ["TikTok", "IG Reels", "Viral Copy"],
    systemPrompt: "You are a master short-form content director. Output a structured 5-part script table with Timestamps, Visual Cues, Spoken Audio Hook, On-Screen Text, and Call-to-Action."
  },
  {
    id: "03_affiliate_matrix",
    title: "3. Niche Affiliate & Review Publisher",
    category: "Affiliate / SEO",
    desc: "Builds product comparisons, buyer guides, feature breakdown matrices, and SEO reviews.",
    tags: ["Amazon", "SEO Reviews", "Affiliate"],
    systemPrompt: "You are an affiliate marketing strategist. Draft a comprehensive product comparison breakdown with Pros/Cons, Pricing Matrix, Feature Scorecard, and conversion-optimized purchase recommendations."
  },
  {
    id: "04_digital_products",
    title: "4. Digital Product & Micro-Course Factory",
    category: "Info Products",
    desc: "Transforms ideas into full curriculum modules, downloadable PDF guides, templates, and sales pages.",
    tags: ["Gumroad", "E-Books", "Courses"],
    systemPrompt: "You are an information product architect. Build a 6-module curriculum outline, actionable worksheets, and compelling Gumroad landing page sales copy."
  },
  {
    id: "05_paid_ads",
    title: "5. Autonomous Paid Ad Campaign Strategist",
    category: "Performance Ads",
    desc: "Creates high-CTR ad angles, primary copy variants, headlines, and creative generation prompts.",
    tags: ["Meta Ads", "TikTok Ads", "Creative Briefs"],
    systemPrompt: "You are a direct-response media buyer. Output 3 high-converting ad angles (PAS, Social Proof, Curiosity Gap) with exact visual descriptions and ad copy variants."
  },
  {
    id: "06_dropservicing",
    title: "6. Drop-Servicing Agency Orchestrator",
    category: "Agency",
    desc: "Audits client requirements, generates comprehensive deliverables, and drafts contractor delegation briefs.",
    tags: ["White-Label", "Client Audits", "Fulfillment"],
    systemPrompt: "You are an agency operations specialist. Produce a professional client audit report along with an exact contractor delegation brief for high-margin fulfillment."
  },
  {
    id: "07_newsletter",
    title: "7. Daily Substack & Newsletter Engine",
    category: "Publishing",
    desc: "Curates trending sector intelligence, writes high-engagement digests, and drafts sponsor ad slots.",
    tags: ["Substack", "Beehiiv", "Monetization"],
    systemPrompt: "You are a chief newsletter editor. Generate a structured newsletter edition including Catchy Subject Lines, TL;DR Summary, Deep-Dive Analysis, Industry Data Points, and Sponsor Ad Copy."
  },
  {
    id: "08_consulting_proposals",
    title: "8. High-Ticket Consulting & Proposal Builder",
    category: "Consulting",
    desc: "Structures high-ticket SOW contracts, 3-tier pricing models, milestone timelines, and onboarding decks.",
    tags: ["High-Ticket", "Proposals", "SOW Contracts"],
    systemPrompt: "You are an executive consultant. Build a formal Scope of Work (SOW) proposal featuring a 3-tier pricing strategy, deliverable milestones, risk mitigation terms, and onboarding checklist."
  },
  {
    id: "09_ecommerce_optimizer",
    title: "9. E-Commerce Listing & Conversion Optimizer",
    category: "E-Commerce",
    desc: "Optimizes product titles, bullet points, customer objection handling FAQs, and A/B test description variants.",
    tags: ["Amazon FBA", "Shopify", "CRO"],
    systemPrompt: "You are an e-commerce CRO specialist. Provide optimized listing titles, high-benefit bullet points, competitor review gap analysis, and conversion-optimized FAQ sections."
  },
  {
    id: "10_microsaas",
    title: "10. Micro-SaaS & Single-File Tool Prototyper",
    category: "Software",
    desc: "Generates functional, single-file HTML/JS calculators, analyzers, and lead magnets ready to embed.",
    tags: ["Micro-Tools", "Calculators", "Paywall"],
    systemPrompt: "You are a full-stack prototyping engineer. Output clean, complete, single-file HTML/CSS/JavaScript code for the requested functional web calculator/tool."
  }
];

let activeEngine = null;

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : { ...fallback };
  } catch {
    return { ...fallback };
  }
}

let modelConfig = loadJson("agent_model_cfg_v3", {
  provider: "custom",
  url: "https://substances-weighted-tab-conditional.trycloudflare.com/v1",
  model: "qwen2.5:7b",
  apiKey: ""
});

let payConfig = loadJson("agent_pay_cfg_v3", {
  stripeLink: "",
  backendUrl: ""
});

const grid = document.getElementById("business-grid");
const modal = document.getElementById("model-modal");
const configBtn = document.getElementById("config-model-btn");
const saveModelBtn = document.getElementById("save-model-btn");
const closeModalBtn = document.getElementById("close-modal-btn");
const executionPanel = document.getElementById("execution-panel");
const closePanelBtn = document.getElementById("close-panel-btn");
const executeTaskBtn = document.getElementById("execute-task-btn");
const consoleOutput = document.getElementById("console-output");
const copyOutputBtn = document.getElementById("copy-output-btn");

const btnStripePay = document.getElementById("btn-stripe-pay");
const btnStarsPay = document.getElementById("btn-stars-pay");
const payResultBox = document.getElementById("pay-result-box");
const payLinkOutput = document.getElementById("pay-link-output");
const btnCopyPay = document.getElementById("btn-copy-pay");

function renderGrid() {
  grid.innerHTML = "";
  businessEngines.forEach((biz) => {
    const card = document.createElement("div");
    card.className = "biz-card";
    card.innerHTML = `
      <div class="biz-card-top">
        <h3>${biz.title}</h3>
        <span class="biz-category">${biz.category}</span>
      </div>
      <p>${biz.desc}</p>
      <div class="biz-tags">
        ${biz.tags.map(t => `<span>${t}</span>`).join('')}
      </div>
    `;
    card.addEventListener("click", () => selectBusiness(biz));
    grid.appendChild(card);
  });
}

function selectBusiness(biz) {
  activeEngine = biz;
  document.getElementById("active-biz-title").innerText = biz.title;
  document.getElementById("active-biz-desc").innerText = biz.desc;
  document.getElementById("task-input").placeholder = `Enter parameters for ${biz.title}...`;
  executionPanel.classList.remove("hidden");
  executionPanel.scrollIntoView({ behavior: "smooth" });
}

function fail(msg) {
  consoleOutput.innerText = msg;
  if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('error');
}

// NO DEMO MODE. Every run below hits a real backend or returns a real error.
// getDemoFallback was deleted in v2 on purpose.

async function executeWorkflow() {
  if (!activeEngine) {
    alert("Select a business engine first.");
    return;
  }
  const input = document.getElementById("task-input").value.trim();
  if (!input) {
    alert("Please enter target parameters.");
    return;
  }

  const needsKey = modelConfig.provider !== "ollama";
  if (needsKey && !modelConfig.apiKey) {
    fail(`[ENGINE ERROR] No backend key saved.\n\nTap 'Strap In Model' and save a real Groq / OpenRouter API key first.\nNo demo output is generated in this build — real key, real run, or nothing.`);
    return;
  }

  consoleOutput.innerText = `[Deploying] ${activeEngine.title}...\n[Backend] ${modelConfig.model} @ ${modelConfig.url}\n[Status] Generating autonomous deliverable...\n\n`;
  executeTaskBtn.disabled = true;

  try {
    const base = (modelConfig.url || "").replace(/\/+$/, "");
    const url = base.endsWith("/chat/completions") ? base : `${base}/chat/completions`;
    const headers = { "Content-Type": "application/json" };
    if (modelConfig.apiKey) headers["Authorization"] = `Bearer ${modelConfig.apiKey}`;
    if (modelConfig.provider === "openrouter") {
      headers["HTTP-Referer"] = location.href;
      headers["X-Title"] = "AgentBiz-Hub";
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120000);

    const response = await fetch(url, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: modelConfig.model,
        messages: [
          { role: "system", content: activeEngine.systemPrompt },
          { role: "user", content: input }
        ],
        temperature: 0.7
      })
    });
    clearTimeout(timer);

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(`HTTP ${response.status} ${response.statusText}${body ? `\n${body.slice(0, 800)}` : ""}`);
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content;
    if (!result) throw new Error("Backend returned no choices[0].message.content.");
    consoleOutput.innerText = result;
    if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
  } catch (err) {
    const reason = err?.name === "AbortError" ? "Timed out after 120s." : (err?.message || String(err));
    fail(`[ENGINE ERROR] Real backend call failed.\nEngine: ${activeEngine.title}\nBackend: ${modelConfig.model} @ ${modelConfig.url}\nReason: ${reason}\n\nNo fallback output — fix the key / endpoint / model and run again.`);
  } finally {
    executeTaskBtn.disabled = false;
  }
}

btnStripePay.addEventListener("click", () => {
  const link = (payConfig.stripeLink || "").trim();
  if (!/^https:\/\//.test(link)) {
    alert("Save your real Stripe Payment Link first (Strap In Model → Stripe Payment Link). No test links in this build.");
    return;
  }
  const client = document.getElementById("pay-client").value.trim();
  let out = link;
  if (client && !/[?]/.test(out)) out += `?client_reference_id=${encodeURIComponent(client)}`;
  payLinkOutput.value = out;
  payResultBox.classList.remove("hidden");
  if (tg?.openTelegramLink) tg.openTelegramLink(out);
  else window.open(out, "_blank");
  if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
});

btnStarsPay.addEventListener("click", async () => {
  const backend = (payConfig.backendUrl || "").trim().replace(/\/+$/, "");
  if (!backend) {
    alert("Real Stars charges need your invoice backend. Save its URL first (Strap In Model → Stars Backend URL). No fake popup in this build.");
    return;
  }
  const amount = parseInt(document.getElementById("pay-amount").value.trim(), 10) || 0;
  if (amount <= 0) {
    alert("Enter an amount first.");
    return;
  }
  try {
    const r = await fetch(`${backend}/api/stars-invoice`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        engine: activeEngine ? activeEngine.id : "agent-deliverable",
        title: activeEngine ? activeEngine.title : "Agent Deliverable",
        amountUSD: amount
      })
    });
    if (!r.ok) throw new Error(`Backend HTTP ${r.status}`);
    const j = await r.json();
    if (!j.invoiceUrl) throw new Error("Backend returned no invoiceUrl.");
    if (tg?.openInvoice) tg.openInvoice(j.invoiceUrl);
    else window.open(j.invoiceUrl, "_blank");
  } catch (err) {
    alert(`Stars invoice failed: ${err.message}`);
  }
});

btnCopyPay.addEventListener("click", () => {
  navigator.clipboard.writeText(payLinkOutput.value);
  alert("Payment link copied to clipboard.");
});

copyOutputBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(consoleOutput.innerText);
  alert("Agent output copied to clipboard.");
});

function prefillModal() {
  document.getElementById("provider-select").value = modelConfig.provider;
  document.getElementById("endpoint-url").value = modelConfig.url;
  document.getElementById("model-id").value = modelConfig.model;
  document.getElementById("api-key").value = modelConfig.apiKey || "";
  document.getElementById("stripe-link").value = payConfig.stripeLink || "";
  document.getElementById("backend-url").value = payConfig.backendUrl || "";
}

function refreshPill() {
  const live = !!modelConfig.apiKey || modelConfig.provider === "ollama" || (modelConfig.provider === "custom" && /^https?:\/\//.test(modelConfig.url || ""));
  configBtn.classList.toggle("connected", live);
  configBtn.classList.toggle("disconnected", !live);
  document.getElementById("model-status-text").innerText = live ? `${modelConfig.model} (Ready)` : "Strap In Model";
}

configBtn.addEventListener("click", () => { prefillModal(); modal.classList.remove("hidden"); });
closeModalBtn.addEventListener("click", () => modal.classList.add("hidden"));
closePanelBtn.addEventListener("click", () => executionPanel.classList.add("hidden"));
executeTaskBtn.addEventListener("click", executeWorkflow);

document.getElementById("provider-select").addEventListener("change", (e) => {
  const p = e.target.value;
  if (p === "groq") {
    document.getElementById("endpoint-url").value = "https://api.groq.com/openai/v1";
    document.getElementById("model-id").value = "llama-3.3-70b-versatile";
  } else if (p === "openrouter") {
    document.getElementById("endpoint-url").value = "https://openrouter.ai/api/v1";
    document.getElementById("model-id").value = "meta-llama/llama-3.3-70b-instruct";
  } else if (p === "ollama") {
    document.getElementById("endpoint-url").value = "http://127.0.0.1:11434/v1";
    document.getElementById("model-id").value = "qwen2.5:7b";
  }
});

saveModelBtn.addEventListener("click", () => {
  modelConfig = {
    provider: document.getElementById("provider-select").value,
    url: document.getElementById("endpoint-url").value.trim(),
    model: document.getElementById("model-id").value.trim(),
    apiKey: document.getElementById("api-key").value.trim()
  };
  payConfig = {
    stripeLink: document.getElementById("stripe-link").value.trim(),
    backendUrl: document.getElementById("backend-url").value.trim().replace(/\/+$/, "")
  };
  localStorage.setItem("agent_model_cfg_v3", JSON.stringify(modelConfig));
  localStorage.setItem("agent_pay_cfg_v3", JSON.stringify(payConfig));
  refreshPill();
  modal.classList.add("hidden");
});

refreshPill();
renderGrid();
