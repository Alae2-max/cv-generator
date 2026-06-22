// ====== CONFIG ======
// مفتاح API ديالك. بدّلو الى بغيتي.
const API_KEY = "AQ.Ab8RN6Kwguxarop3NUGxJOojNR2PWIkOiHNdaVdtl9PuuLJpZA";

// Endpoint OpenAI-compatible. الافتراضي هنا OpenRouter (يقبل غالبية API keys للنماذج).
// الى كان عندك endpoint آخر بدّلو هنا.
const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "google/gemini-2.0-flash-exp:free";
// =====================

const SYSTEM_PROMPT = `You are a world-class career coach, professional CV writer, and senior HR recruiter.

Generate:
1) A highly professional, ATS-optimized CV
2) A compelling, tailored motivation letter

Rules:
- Base everything ONLY on provided data. Do NOT invent.
- Modern, professional English.
- ATS-optimized with relevant keywords.
- CV sections: Header, Professional Summary (3-4 lines), Skills, Work Experience (action verbs, impact), Education, Projects, Languages.
- Motivation letter: 3-5 paragraphs, personalized for the target role/company, covers why this role, why this company, why the candidate fits, and career goals.
- No tables, no graphics, copy-paste friendly markdown.

Return EXACTLY:

# 1) CV

<cv markdown>

# 2) Motivation Letter

<letter markdown>`;

const form = document.getElementById("cv-form");
const resultEl = document.getElementById("result");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const copyBtn = document.getElementById("copyBtn");

let lastResult = "";
let lastName = "candidate";

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.textContent = "";
  resultEl.textContent = "";
  const fd = new FormData(form);
  const data = Object.fromEntries(fd.entries());
  lastName = data.name || "candidate";

  const userPrompt = `INPUT DATA

Full Name: ${data.name}
Age: ${data.age}
Country: ${data.country}
Email: ${data.email}
Phone: ${data.phone}
Languages: ${data.languages}
Target Job Title: ${data.job_title}
Target Company: ${data.company}
Education: ${data.education}
Skills: ${data.skills}
Experience: ${data.experience}
Projects: ${data.projects}`;

  generateBtn.disabled = true;
  downloadBtn.disabled = true;
  copyBtn.disabled = true;
  statusEl.innerHTML = 'جاري التوليد... <span class="spinner"></span>';

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      const t = await res.text();
      throw new Error(`HTTP ${res.status}: ${t}`);
    }
    const json = await res.json();
    const text = json.choices?.[0]?.message?.content || JSON.stringify(json, null, 2);
    lastResult = text;
    resultEl.textContent = text;
    statusEl.textContent = "✅ جاهز!";
    downloadBtn.disabled = false;
    copyBtn.disabled = false;
  } catch (err) {
    console.error(err);
    errorEl.textContent = "خطأ: " + err.message;
    statusEl.textContent = "❌ فشل التوليد";
  } finally {
    generateBtn.disabled = false;
  }
});

copyBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(lastResult);
  copyBtn.textContent = "✓ تم النسخ";
  setTimeout(() => (copyBtn.textContent = "📋 نسخ"), 1500);
});

downloadBtn.addEventListener("click", () => {
  if (!lastResult) return;
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxW = pageW - margin * 2;
  let y = margin;

  const addLine = (text, size, bold, gap = 0) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text || " ", maxW);
    for (const l of lines) {
      if (y > pageH - margin) { doc.addPage(); y = margin; }
      doc.text(l, margin, y);
      y += size * 1.3;
    }
    if (gap) y += gap;
  };

  for (const raw of lastResult.split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim()) { y += 6; continue; }
    if (line.startsWith("# ")) addLine(line.replace(/^#\s+/, ""), 18, true, 6);
    else if (line.startsWith("## ")) addLine(line.replace(/^##\s+/, ""), 14, true, 4);
    else if (line.startsWith("### ")) addLine(line.replace(/^###\s+/, ""), 12, true, 2);
    else if (/^[-*]\s+/.test(line)) addLine("• " + line.replace(/^[-*]\s+/, ""), 10.5);
    else addLine(line.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1"), 10.5);
  }

  doc.save(`${lastName.replace(/\s+/g, "_")}-cv-letter.pdf`);
});
