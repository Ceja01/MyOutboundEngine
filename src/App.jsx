import { useState, useRef } from "react";

const SYSTEM_PROMPT = `You are an expert at analyzing product/service descriptions and extracting the key elements needed for personalized outbound sales emails.

Given a product or service description, extract and return ONLY a JSON object with this exact structure:
{
  "productName": "short name for the product/service",
  "oneLiner": "one crisp sentence describing what it does",
  "targetAudience": ["persona 1", "persona 2", "persona 3"],
  "valueProps": ["value prop 1", "value prop 2", "value prop 3", "value prop 4"],
  "painsSolved": ["pain point 1", "pain point 2", "pain point 3"],
  "differentiators": ["differentiator 1", "differentiator 2"],
  "proofPoints": ["proof point or social proof 1", "proof point 2"]
}

Be specific and punchy. No fluff. Return only valid JSON, no markdown, no explanation.`;

const COLORS = {
  purple: { bg: "#EEEDFE", text: "#3C3489", border: "#AFA9EC" },
  teal:   { bg: "#E1F5EE", text: "#085041", border: "#5DCAA5" },
  coral:  { bg: "#FAECE7", text: "#712B13", border: "#F0997B" },
  blue:   { bg: "#E6F1FB", text: "#0C447C", border: "#85B7EB" },
  amber:  { bg: "#FAEEDA", text: "#633806", border: "#EF9F27" },
};

function Tag({ children, color = "purple" }) {
  const c = COLORS[color];
  return (
    <span style={{
      display: "inline-block",
      padding: "3px 10px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: 500,
      backgroundColor: c.bg,
      color: c.text,
      border: `1px solid ${c.border}`,
      margin: "3px",
    }}>
      {children}
    </span>
  );
}

function Section({ label, items = [], color }) {
  if (!items?.length) return null;
  return (
    <div style={{ marginBottom: "18px" }}>
      <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "#888", marginBottom: "7px" }}>
        {label}
      </div>
      <div>{items.map((item, i) => <Tag key={i} color={color}>{item}</Tag>)}</div>
    </div>
  );
}

export default function App() {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState(null);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = (ev) => setText(ev.target.result);
    reader.readAsText(f);
  };

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: text }],
        }),
      });
      const data = await res.json();
      const raw = data.content?.[0]?.text || "";
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      setContext(parsed);
    } catch {
      setError("Something went wrong. Check your content and try again.");
    }
    setLoading(false);
  };

  const reset = () => { setContext(null); setFile(null); setError(null); setText(""); };

  const inputBorder = dragOver ? "1.5px dashed #534AB7" : "1.5px dashed #ccc";

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: "660px", margin: "0 auto", padding: "36px 24px", color: "#1a1a1a" }}>

      {/* Step indicator */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "28px", alignItems: "center" }}>
        {["Context", "Prospects", "Sequences", "Export"].map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{
              width: "22px", height: "22px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "11px", fontWeight: 600,
              background: i === 0 ? "#534AB7" : "#eee",
              color: i === 0 ? "#fff" : "#999",
            }}>{i + 1}</div>
            <span style={{ fontSize: "12px", color: i === 0 ? "#534AB7" : "#aaa", fontWeight: i === 0 ? 500 : 400 }}>{s}</span>
            {i < 3 && <span style={{ color: "#ddd", fontSize: "12px" }}>›</span>}
          </div>
        ))}
      </div>

      <h1 style={{ fontSize: "22px", fontWeight: 500, margin: "0 0 8px 0" }}>Tell me about your product</h1>
      <p style={{ fontSize: "14px", color: "#666", margin: "0 0 28px 0", lineHeight: 1.6 }}>
        Paste a description, upload a file, or just type freely. I'll extract the key ingredients for great outbound emails.
      </p>

      {!context ? (
        <>
          <div
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            style={{ border: inputBorder, borderRadius: "12px", marginBottom: "14px", background: dragOver ? "#f7f5ff" : "transparent", transition: "all 0.15s" }}
          >
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What does your product do? Who is it for? What problem does it solve?&#10;&#10;Paste your pitch deck, website copy, one-pager, or just type a few sentences..."
              style={{
                width: "100%", minHeight: "190px", border: "none", outline: "none",
                resize: "vertical", fontSize: "14px", lineHeight: 1.7,
                color: "#1a1a1a", background: "transparent",
                padding: "16px", fontFamily: "inherit", boxSizing: "border-box",
              }}
            />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 14px 12px", borderTop: "1px solid #eee" }}>
              <button
                onClick={() => fileRef.current.click()}
                style={{ fontSize: "12px", color: "#888", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px", padding: 0 }}
              >
                <i className="ti ti-upload" style={{ fontSize: "14px" }} />
                {file ? file.name : "Upload .txt or .md"}
              </button>
              <span style={{ fontSize: "11px", color: "#bbb" }}>{text.length > 0 ? `${text.length} chars` : "drag a file here"}</span>
              <input ref={fileRef} type="file" accept=".txt,.md" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
            </div>
          </div>

          {error && (
            <div style={{ fontSize: "13px", color: "#A32D2D", marginBottom: "12px", padding: "10px 14px", background: "#FCEBEB", borderRadius: "8px", border: "1px solid #F09595" }}>
              {error}
            </div>
          )}

          <button
            onClick={analyze}
            disabled={!text.trim() || loading}
            style={{
              width: "100%", padding: "13px", borderRadius: "10px", border: "none",
              background: text.trim() && !loading ? "#534AB7" : "#e8e8e8",
              color: text.trim() && !loading ? "#fff" : "#aaa",
              fontSize: "14px", fontWeight: 500,
              cursor: text.trim() && !loading ? "pointer" : "not-allowed",
              transition: "background 0.2s",
            }}
          >
            {loading ? "Analyzing your product..." : "Analyze my product →"}
          </button>

          {/* Example hint */}
          <div style={{ marginTop: "20px", padding: "14px 16px", background: "#f9f9f9", borderRadius: "10px", border: "1px solid #eee" }}>
            <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "#bbb", marginBottom: "6px" }}>Example</div>
            <p style={{ fontSize: "13px", color: "#888", margin: 0, lineHeight: 1.6 }}>
              "We help B2B sales teams automate their outbound sequences using AI. Our tool integrates with Salesforce and HubSpot, 
              writes personalized emails based on LinkedIn data, and runs A/B tests automatically. 
              Customers see 3x more replies in the first month."
            </p>
            <button
              onClick={() => setText("We help B2B sales teams automate their outbound sequences using AI. Our tool integrates with Salesforce and HubSpot, writes personalized emails based on LinkedIn data, and runs A/B tests automatically. Customers see 3x more replies in the first month. We work with teams at Notion, Linear, and Vercel.")}
              style={{ marginTop: "8px", fontSize: "12px", color: "#534AB7", background: "none", border: "none", cursor: "pointer", padding: 0, fontWeight: 500 }}
            >
              Use this example →
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Results */}
          <div style={{ border: "1px solid #e5e5e5", borderRadius: "14px", overflow: "hidden", marginBottom: "20px" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #eee", background: "#fafafa", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: "16px", color: "#1a1a1a" }}>{context.productName}</div>
                <div style={{ fontSize: "13px", color: "#666", marginTop: "3px", lineHeight: 1.5 }}>{context.oneLiner}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginLeft: "12px", flexShrink: 0 }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#1D9E75" }} />
                <span style={{ fontSize: "12px", color: "#1D9E75", fontWeight: 500 }}>Ready</span>
              </div>
            </div>
            <div style={{ padding: "20px" }}>
              <Section label="Who it's for" items={context.targetAudience} color="purple" />
              <Section label="Value props" items={context.valueProps} color="teal" />
              <Section label="Pains it solves" items={context.painsSolved} color="coral" />
              <Section label="Differentiators" items={context.differentiators} color="blue" />
              <Section label="Proof points" items={context.proofPoints} color="amber" />
            </div>
          </div>

          <div style={{ padding: "12px 16px", background: "#f0edff", borderRadius: "10px", marginBottom: "20px", fontSize: "13px", color: "#534AB7", border: "1px solid #AFA9EC" }}>
            This context will be used to write every email. The more specific it is, the better the sequences.
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={reset}
              style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "1px solid #e0e0e0", background: "transparent", color: "#666", fontSize: "14px", cursor: "pointer" }}
            >
              Start over
            </button>
            <button
              onClick={() => alert("Screen 2 coming next — add your prospects!")}
              style={{ flex: 2, padding: "12px", borderRadius: "10px", border: "none", background: "#534AB7", color: "#fff", fontSize: "14px", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
            >
              Looks good — add prospects
              <i className="ti ti-arrow-right" style={{ fontSize: "14px" }} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
