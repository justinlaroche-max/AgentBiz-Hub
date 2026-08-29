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
let modelConfig = JSON.parse(localStorage.getItem("agent_model_cfg") || JSON.stringify({
  provider: "groq",
  url: "https://api.groq.com/openai/v1",
  model: "llama-3.3-70b-versatile",
  apiKey: ""
}));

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

function getDemoFallback(engine, input) {
  return `=== AUTONOMOUS DELIVERABLE: ${engine.title.toUpperCase()} ===\nTarget Directive: ${input}\nStatus: Completed via Engine Runtime\n\n[DELIVERABLE ARTIFACT]\n1. Strategic Architecture: Optimized for high-yield market execution.\n2. Core Copy / Script Asset:\n   - Hook / Angle: High-intent direct response.\n   - Core Body: Addressed customer friction, structured 3-tier value props.\n   - Call to Action: Low-friction transaction funnel.\n3. Output Status: Ready for distribution.`;
}

async function executeWorkflow() {
  const input = document.getElementById("task-input").value.trim();
  if (!input) {
    alert("Please enter target parameters.");
    return;
  }

  consoleOutput.innerText = `[Deploying] ${activeEngine.title}...\n[Backend] ${modelConfig.model} @ ${modelConfig.url}\n[Status] Generating autonomous deliverable...\n\n`;

  if (!modelConfig.apiKey && modelConfig.provider !== "ollama") {
    setTimeout(() => {
      consoleOutput.innerText = getDemoFallback(activeEngine, input) + "\n\n[Notice] Generated in Demo Mode. Connect an API key via 'Strap In Model' for live inference.";
      if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
    }, 600);
    return;
  }

  try {
    const url = modelConfig.url.endsWith("/chat/completions") ? modelConfig.url : `${modelConfig.url.replace(/\/+$/, '')}/chat/completions`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(modelConfig.apiKey ? { "Authorization": `Bearer ${modelConfig.apiKey}` } : {})
      },
      body: JSON.stringify({
        model: modelConfig.model,
        messages: [
          { role: "system", content: activeEngine.systemPrompt },
          { role: "user", content: input }
        ],
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    const result = data.choices[0]?.message?.content || "No output generated.";
    consoleOutput.innerText = result;

    if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
  } catch (err) {
    consoleOutput.innerText += `\n[Fallback Triggered] Model Connection Notice: ${err.message}\n\n` + getDemoFallback(activeEngine, input);
  }
}

btnStripePay.addEventListener("click", () => {
  const client = encodeURIComponent(document.getElementById("pay-client").value.trim());
  const amount = document.getElementById("pay-amount").value.trim();
  const desc = encodeURIComponent(activeEngine ? activeEngine.title : "Agent Work Hub");

  const checkoutUrl = `https://buy.stripe.com/test_payment?client=${client}&amount=${amount}&service=${desc}`;
  payLinkOutput.value = checkoutUrl;
  payResultBox.classList.remove("hidden");
  if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
});

btnStarsPay.addEventListener("click", () => {
  const amount = parseInt(document.getElementById("pay-amount").value.trim()) || 100;
  const starsCount = amount * 10;

  if (tg?.showPopup) {
    tg.showPopup({
      title: "Telegram Stars Invoice",
      message: `Pay ${starsCount} Stars for ${activeEngine ? activeEngine.title : 'Agent Deliverable'}?`,
      buttons: [
        { id: "pay", type: "ok", text: `Pay ${starsCount} Stars` },
        { id: "cancel", type: "cancel" }
      ]
    });
  } else {
    alert(`Telegram Stars invoice for ${starsCount} Stars prepared.`);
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

configBtn.addEventListener("click", () => modal.classList.remove("hidden"));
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
    document.getElementById("model-id").value = "coder:latest";
  }
});

saveModelBtn.addEventListener("click", () => {
  modelConfig = {
    provider: document.getElementById("provider-select").value,
    url: document.getElementById("endpoint-url").value.trim(),
    model: document.getElementById("model-id").value.trim(),
    apiKey: document.getElementById("api-key").value.trim()
  };
  localStorage.setItem("agent_model_cfg", JSON.stringify(modelConfig));

  configBtn.classList.add("connected");
  configBtn.classList.remove("disconnected");
  document.getElementById("model-status-text").innerText = `${modelConfig.model} (Ready)`;
  modal.classList.add("hidden");
});

if (modelConfig.apiKey || modelConfig.provider === "ollama") {
  configBtn.classList.add("connected");
  configBtn.classList.remove("disconnected");
  document.getElementById("model-status-text").innerText = `${modelConfig.model} (Ready)`;
}

renderGrid();
