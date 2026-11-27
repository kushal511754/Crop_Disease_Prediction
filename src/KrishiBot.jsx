import { useState, useRef, useEffect } from "react";
import { diagnoseLocally } from "./api/diagnosis";

// ─── Translations ────────────────────────────────────────────────────────────
const T = {
  en: {
    nav_title: "KrishiBot",
    nav_subtitle: "Crop Disease Predictor",
    hero_title: "Know Your Crop's Health",
    hero_sub: "Check a leaf photo against the local PlantVillage model or get basic crop-care guidance.",
    start_btn: "Start Diagnosis",
    how_title: "How It Works",
    step1_title: "Upload Photo",
    step1_desc: "Take a photo of the diseased leaf or plant from your phone or gallery.",
    step2_title: "AI Analyzes",
    step2_desc: "KrishiBot uses advanced AI to identify the disease from the image.",
    step3_title: "Get Report",
    step3_desc: "Receive disease name, severity, and treatment advice instantly.",
    crops_title: "Supported Crops",
    chat_placeholder: "Describe your crop problem or upload a photo...",
    send: "Send",
    upload_img: "Upload Leaf Photo",
    analyzing: "KrishiBot is analyzing your crop...",
    welcome_msg: "Namaste! 🌿 I am KrishiBot. I can compare leaf photos with local PlantVillage classes and answer a few common crop-care questions. Photo matches are only a first check.",
    severity: "Severity",
    treatment: "Treatment",
    prevention: "Prevention",
    footer_disc: "KrishiBot provides AI-based advisory. For critical crop issues, consult your local agricultural officer.",
    lang_label: "Language:",
    camera: "Camera",
    type_msg: "Type a message...",
  },
  hi: {
    nav_title: "कृषिबॉट",
    nav_subtitle: "फसल रोग पहचान",
    hero_title: "अपनी फसल का स्वास्थ्य जानें",
    hero_sub: "पत्ती की तस्वीर को स्थानीय PlantVillage मॉडल से जांचें या फसल देखभाल की सामान्य सलाह लें।",
    start_btn: "जांच शुरू करें",
    how_title: "यह कैसे काम करता है",
    step1_title: "फोटो अपलोड करें",
    step1_desc: "अपने फोन या गैलरी से रोगग्रस्त पत्ती या पौधे की फोटो लें।",
    step2_title: "AI विश्लेषण",
    step2_desc: "कृषिबॉट छवि से रोग की पहचान के लिए उन्नत AI का उपयोग करता है।",
    step3_title: "रिपोर्ट पाएं",
    step3_desc: "रोग का नाम, गंभीरता और उपचार सलाह तुरंत प्राप्त करें।",
    crops_title: "समर्थित फसलें",
    chat_placeholder: "अपनी फसल की समस्या बताएं या फोटो अपलोड करें...",
    send: "भेजें",
    upload_img: "पत्ती की फोटो अपलोड करें",
    analyzing: "कृषिबॉट आपकी फसल का विश्लेषण कर रहा है...",
    welcome_msg: "नमस्ते! 🌿 मैं कृषिबॉट हूँ। मैं पत्ती की तस्वीर को स्थानीय PlantVillage श्रेणियों से मिलाता हूँ और कुछ आम सवालों का जवाब देता हूँ। तस्वीर का मिलान शुरुआती जांच है।",
    severity: "गंभीरता",
    treatment: "उपचार",
    prevention: "बचाव",
    footer_disc: "कृषिबॉट AI-आधारित सलाह प्रदान करता है। गंभीर फसल समस्याओं के लिए अपने स्थानीय कृषि अधिकारी से संपर्क करें।",
    lang_label: "भाषा:",
    camera: "कैमरा",
    type_msg: "संदेश टाइप करें...",
  },
  mr: {
    nav_title: "कृषीबॉट",
    nav_subtitle: "पीक रोग ओळख",
    hero_title: "तुमच्या पिकाचे आरोग्य जाणा",
    hero_sub: "पानाचा फोटो स्थानिक PlantVillage मॉडेलने तपासा किंवा पीक-देखभालीची प्राथमिक माहिती मिळवा.",
    start_btn: "तपासणी सुरू करा",
    how_title: "हे कसे कार्य करते",
    step1_title: "फोटो अपलोड करा",
    step1_desc: "तुमच्या फोन किंवा गॅलरीतून रोगग्रस्त पान किंवा झाडाचा फोटो घ्या।",
    step2_title: "AI विश्लेषण",
    step2_desc: "कृषीबॉट छायाचित्रातून रोग ओळखण्यासाठी प्रगत AI वापरतो।",
    step3_title: "अहवाल मिळवा",
    step3_desc: "रोगाचे नाव, तीव्रता आणि उपचाराचा सल्ला लगेच मिळवा।",
    crops_title: "समर्थित पिके",
    chat_placeholder: "तुमच्या पिकाची समस्या सांगा किंवा फोटो अपलोड करा...",
    send: "पाठवा",
    upload_img: "पानाचा फोटो अपलोड करा",
    analyzing: "कृषीबॉट तुमच्या पिकाचे विश्लेषण करत आहे...",
    welcome_msg: "नमस्कार! 🌿 मी कृषीबॉट आहे. पानाचा फोटो स्थानिक PlantVillage वर्गांशी तपासतो आणि काही सामान्य प्रश्नांची उत्तरे देतो. फोटोचा अंदाज ही प्राथमिक तपासणी आहे.",
    severity: "तीव्रता",
    treatment: "उपचार",
    prevention: "प्रतिबंध",
    footer_disc: "कृषीबॉट AI-आधारित सल्ला देतो. गंभीर पीक समस्यांसाठी तुमच्या स्थानिक कृषी अधिकाऱ्याशी संपर्क साधा.",
    lang_label: "भाषा:",
    camera: "कॅमेरा",
    type_msg: "संदेश टाइप करा...",
  },
};

const CROPS = [
  { emoji: "🌾", en: "Wheat", hi: "गेहूं", mr: "गहू" },
  { emoji: "🌿", en: "Rice", hi: "धान", mr: "तांदूळ" },
  { emoji: "🍅", en: "Tomato", hi: "टमाटर", mr: "टोमॅटो" },
  { emoji: "🌽", en: "Maize", hi: "मक्का", mr: "मका" },
  { emoji: "🥔", en: "Potato", hi: "आलू", mr: "बटाटा" },
  { emoji: "🍇", en: "Grapes", hi: "अंगूर", mr: "द्राक्षे" },
  { emoji: "🥭", en: "Mango", hi: "आम", mr: "आंबा" },
  { emoji: "🌱", en: "Sugarcane", hi: "गन्ना", mr: "ऊस" },
  { emoji: "🪴", en: "Cotton", hi: "कपास", mr: "कापूस" },
  { emoji: "🥜", en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन" },
  { emoji: "🌻", en: "Sunflower", hi: "सूरजमुखी", mr: "सूर्यफूल" },
  { emoji: "🧅", en: "Onion", hi: "प्याज", mr: "कांदा" },
];

function SeverityBadge({ text }) {
  const lower = (text || "").toLowerCase();
  let color = "#4ade80";
  let bg = "#052e16";
  if (lower.includes("medium") || lower.includes("मध्यम") || lower.includes("मध्य")) { color = "#fbbf24"; bg = "#2d1b00"; }
  if (lower.includes("high") || lower.includes("उच्च") || lower.includes("जास्त") || lower.includes("अधिक")) { color = "#f87171"; bg = "#2d0000"; }
  return (
    <span style={{ background: bg, color, border: `1px solid ${color}`, borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>
      {text}
    </span>
  );
}

export default function KrishiBot() {
  const [lang, setLang] = useState("en");
  const [view, setView] = useState("home");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [previewImg, setPreviewImg] = useState(null);
  const [imgBase64, setImgBase64] = useState(null);
  const fileRef = useRef();
  const chatEndRef = useRef();
  const t = T[lang];

  useEffect(() => {
    if (view === "chat" && messages.length === 0) {
      setMessages([{ role: "bot", text: t.welcome_msg, time: now() }]);
    }
  }, [view, lang]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function now() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target.result;
      setPreviewImg(result);
      setImgBase64(result.split(",")[1]);
    };
    reader.readAsDataURL(file);
  }

  async function sendMessage() {
    if (!input.trim() && !imgBase64) return;
    const userMsg = {
      role: "user",
      text: input,
      image: previewImg,
      time: now(),
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setPreviewImg(null);
    const b64 = imgBase64;
    setImgBase64(null);
    setLoading(true);

    try {
      const data = await diagnoseLocally({
        imageBase64: b64,
        question: input,
        language: lang,
      });

      setMessages((m) => [...m, data.diagnosis
        ? { role: "bot", structured: data.diagnosis, time: now() }
        : { role: "bot", text: data.answer, time: now() }]);
    } catch (err) {
      setMessages((m) => [...m, {
        role: "bot",
        text: `⚠️ Error: ${err instanceof Error ? err.message : "An unexpected error occurred. Please try again."}`,
        time: now(),
      }]);
    }
    setLoading(false);
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  const styles = {
    root: {
      fontFamily: "'Nunito', sans-serif",
      background: "#0a1a0f",
      minHeight: "100vh",
      color: "#e8f5e9",
    },
    nav: {
      background: "linear-gradient(90deg, #0d2b14 0%, #1a4a24 100%)",
      borderBottom: "1px solid #2d5a37",
      padding: "12px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky",
      top: 0,
      zIndex: 100,
      boxShadow: "0 2px 20px rgba(0,0,0,0.5)",
    },
    navLogo: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      cursor: "pointer",
    },
    navTitle: {
      fontFamily: "'Yatra One', cursive",
      fontSize: 22,
      color: "#7dc47e",
      lineHeight: 1,
    },
    navSub: {
      fontSize: 11,
      color: "#5a8c5e",
      letterSpacing: 1,
    },
    langGroup: {
      display: "flex",
      gap: 6,
      alignItems: "center",
    },
    langBtn: (active) => ({
      padding: "5px 12px",
      borderRadius: 20,
      border: active ? "1.5px solid #7dc47e" : "1.5px solid #2d5a37",
      background: active ? "#1a4a24" : "transparent",
      color: active ? "#7dc47e" : "#5a8c5e",
      cursor: "pointer",
      fontSize: 12,
      fontWeight: 700,
      transition: "all 0.2s",
    }),
    hero: {
      background: "radial-gradient(ellipse at 50% 0%, #1a4a24 0%, #0a1a0f 70%)",
      padding: "80px 24px 60px",
      textAlign: "center",
      position: "relative",
      overflow: "hidden",
    },
    heroLeaf: {
      position: "absolute",
      fontSize: 120,
      opacity: 0.06,
      userSelect: "none",
    },
    heroTitle: {
      fontFamily: "'Yatra One', cursive",
      fontSize: "clamp(28px, 6vw, 52px)",
      color: "#a8d5a2",
      marginBottom: 16,
      lineHeight: 1.2,
    },
    heroSub: {
      fontSize: "clamp(14px, 2.5vw, 18px)",
      color: "#6aaa6e",
      maxWidth: 560,
      margin: "0 auto 32px",
      lineHeight: 1.7,
    },
    heroBtn: {
      background: "linear-gradient(135deg, #2d7a35 0%, #1a5e24 100%)",
      color: "#c8f0c8",
      border: "none",
      borderRadius: 50,
      padding: "14px 36px",
      fontSize: 16,
      fontWeight: 700,
      cursor: "pointer",
      boxShadow: "0 4px 20px rgba(45,122,53,0.4)",
      transition: "transform 0.2s, box-shadow 0.2s",
      letterSpacing: 0.5,
    },
    section: {
      padding: "60px 24px",
      maxWidth: 900,
      margin: "0 auto",
    },
    sectionTitle: {
      fontFamily: "'Yatra One', cursive",
      fontSize: "clamp(22px, 4vw, 34px)",
      color: "#7dc47e",
      textAlign: "center",
      marginBottom: 40,
    },
    stepsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: 20,
    },
    stepCard: {
      background: "linear-gradient(135deg, #0d2b14 0%, #112318 100%)",
      border: "1px solid #1e4d28",
      borderRadius: 16,
      padding: "28px 20px",
      textAlign: "center",
    },
    stepNum: {
      width: 48,
      height: 48,
      borderRadius: "50%",
      background: "linear-gradient(135deg, #2d7a35, #1a5e24)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      margin: "0 auto 16px",
      fontSize: 20,
      fontWeight: 900,
      color: "#c8f0c8",
    },
    cropsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
      gap: 12,
    },
    cropCard: {
      background: "#0d2b14",
      border: "1px solid #1e4d28",
      borderRadius: 12,
      padding: "16px 8px",
      textAlign: "center",
      cursor: "default",
    },
    cropEmoji: { fontSize: 32, display: "block", marginBottom: 6 },
    cropName: { fontSize: 12, color: "#6aaa6e", fontWeight: 600 },
    chatPage: {
      display: "flex",
      flexDirection: "column",
      height: "calc(100vh - 57px)",
      background: "#0a1a0f",
    },
    chatHeader: {
      background: "#0d2b14",
      borderBottom: "1px solid #1e4d28",
      padding: "12px 20px",
      display: "flex",
      alignItems: "center",
      gap: 12,
    },
    botAvatar: {
      width: 40, height: 40, borderRadius: "50%",
      background: "linear-gradient(135deg, #2d7a35, #1a5e24)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 20,
    },
    chatMessages: {
      flex: 1,
      overflowY: "auto",
      padding: "20px 16px",
      display: "flex",
      flexDirection: "column",
      gap: 14,
    },
    msgRow: (isBot) => ({
      display: "flex",
      justifyContent: isBot ? "flex-start" : "flex-end",
      alignItems: "flex-end",
      gap: 8,
    }),
    botBubble: {
      background: "#112318",
      border: "1px solid #1e4d28",
      borderRadius: "18px 18px 18px 4px",
      padding: "12px 16px",
      maxWidth: "80%",
      fontSize: 14,
      lineHeight: 1.6,
      color: "#d4ecd4",
    },
    userBubble: {
      background: "linear-gradient(135deg, #1a5e24, #14491c)",
      borderRadius: "18px 18px 4px 18px",
      padding: "12px 16px",
      maxWidth: "80%",
      fontSize: 14,
      lineHeight: 1.6,
      color: "#e8f5e9",
    },
    timeStamp: {
      fontSize: 10,
      color: "#3a6b3e",
      marginTop: 4,
      paddingLeft: 4,
    },
    structuredCard: {
      display: "flex",
      flexDirection: "column",
      gap: 8,
    },
    diseaseTitle: {
      fontFamily: "'Yatra One', cursive",
      fontSize: 16,
      color: "#a8d5a2",
      marginBottom: 2,
    },
    fieldRow: {
      display: "flex",
      flexDirection: "column",
      gap: 2,
    },
    fieldLabel: {
      fontSize: 10,
      color: "#4a8a4e",
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: 1,
    },
    fieldValue: {
      fontSize: 13,
      color: "#c8e6c9",
      lineHeight: 1.5,
    },
    previewArea: {
      padding: "0 16px 8px",
      display: "flex",
      alignItems: "center",
      gap: 10,
    },
    previewThumb: {
      width: 60, height: 60,
      borderRadius: 10,
      objectFit: "cover",
      border: "2px solid #2d7a35",
    },
    inputRow: {
      background: "#0d2b14",
      borderTop: "1px solid #1e4d28",
      padding: "12px 16px",
      display: "flex",
      gap: 10,
      alignItems: "flex-end",
    },
    inputBox: {
      flex: 1,
      background: "#112318",
      border: "1px solid #1e4d28",
      borderRadius: 24,
      padding: "10px 16px",
      color: "#e8f5e9",
      fontSize: 14,
      outline: "none",
      resize: "none",
      fontFamily: "'Nunito', sans-serif",
      minHeight: 42,
      maxHeight: 100,
    },
    iconBtn: {
      width: 42, height: 42,
      borderRadius: "50%",
      background: "#1a4a24",
      border: "1px solid #2d5a37",
      color: "#7dc47e",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 18,
      flexShrink: 0,
    },
    sendBtn: {
      width: 42, height: 42,
      borderRadius: "50%",
      background: "linear-gradient(135deg, #2d7a35, #1a5e24)",
      border: "none",
      color: "#c8f0c8",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 18,
      flexShrink: 0,
    },
    loader: {
      display: "flex",
      gap: 5,
      padding: "10px 14px",
      background: "#112318",
      border: "1px solid #1e4d28",
      borderRadius: "18px 18px 18px 4px",
      alignItems: "center",
      width: "fit-content",
    },
    dot: (delay) => ({
      width: 7, height: 7,
      borderRadius: "50%",
      background: "#7dc47e",
      animation: "bounce 1.2s infinite",
      animationDelay: delay,
    }),
    footer: {
      background: "#060f08",
      borderTop: "1px solid #1a3d1e",
      padding: "24px",
      textAlign: "center",
      fontSize: 12,
      color: "#3a6b3e",
    },
  };

  const StructuredMsg = ({ d }) => (
    <div style={styles.structuredCard}>
      <div style={styles.diseaseTitle}>🌿 {d.disease}</div>
      {d.crop && <div style={styles.fieldRow}><span style={styles.fieldLabel}>Crop</span><span style={styles.fieldValue}>{d.crop}</span></div>}
      <div style={styles.fieldRow}><span style={styles.fieldLabel}>{t.severity}</span><SeverityBadge text={d.severity} /></div>
      {d.symptoms && <div style={styles.fieldRow}><span style={styles.fieldLabel}>Symptoms</span><span style={styles.fieldValue}>{d.symptoms}</span></div>}
      <div style={styles.fieldRow}><span style={styles.fieldLabel}>{t.treatment}</span><span style={styles.fieldValue}>{d.treatment}</span></div>
      <div style={styles.fieldRow}><span style={styles.fieldLabel}>{t.prevention}</span><span style={styles.fieldValue}>{d.prevention}</span></div>
    </div>
  );

  if (view === "chat") return (
    <div style={styles.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Yatra+One&family=Nunito:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #0a1a0f; }
        ::-webkit-scrollbar-thumb { background: #1e4d28; border-radius: 3px; }
        @keyframes bounce { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .msg-anim { animation: fadeIn 0.3s ease; }
      `}</style>
      <nav style={styles.nav}>
        <div style={styles.navLogo} onClick={() => setView("home")}> 
          <span style={{ fontSize: 26 }}>🌿</span>
          <div><div style={styles.navTitle}>{t.nav_title}</div><div style={styles.navSub}>{t.nav_subtitle}</div></div>
        </div>
        <div style={styles.langGroup}>
          {["en","hi","mr"].map(l => (
            <button key={l} style={styles.langBtn(lang===l)} onClick={() => setLang(l)}>
              {l==="en"?"EN":l==="hi"?"हिं":"मरा"}
            </button>
          ))}
        </div>
      </nav>

      <div style={styles.chatPage}>
        <div style={styles.chatHeader}>
          <div style={styles.botAvatar}>🤖</div>
          <div>
            <div style={{ fontFamily: "'Yatra One', cursive", fontSize: 15, color: "#7dc47e" }}>{t.nav_title}</div>
            <div style={{ fontSize: 11, color: "#3a6b3e" }}>● Online</div>
          </div>
        </div>

        <div style={styles.chatMessages}>
          {messages.map((msg, i) => (
            <div key={i} className="msg-anim" style={styles.msgRow(msg.role === "bot")}>
              {msg.role === "bot" && <span style={{ fontSize: 20, flexShrink: 0 }}>🤖</span>}
              <div>
                <div style={msg.role === "bot" ? styles.botBubble : styles.userBubble}>
                  {msg.image && <img src={msg.image} alt="" style={{ width: "100%", maxWidth: 200, borderRadius: 10, marginBottom: 8, display: "block" }} />}
                  {msg.structured ? <StructuredMsg d={msg.structured} /> : msg.text}
                </div>
                <div style={{ ...styles.timeStamp, textAlign: msg.role === "bot" ? "left" : "right" }}>{msg.time}</div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="msg-anim" style={styles.msgRow(true)}>
              <span style={{ fontSize: 20 }}>🤖</span>
              <div>
                <div style={styles.loader}>
                  <div style={styles.dot("0s")} /><div style={styles.dot("0.2s")} /><div style={styles.dot("0.4s")} />
                </div>
                <div style={styles.timeStamp}>{t.analyzing}</div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {previewImg && (
          <div style={styles.previewArea}>
            <img src={previewImg} alt="preview" style={styles.previewThumb} />
            <button onClick={() => { setPreviewImg(null); setImgBase64(null); }} style={{ ...styles.iconBtn, width: 28, height: 28, fontSize: 14, background: "#2d0000", borderColor: "#6b0000", color: "#f87171" }}>✕</button>
          </div>
        )}

        <div style={styles.inputRow}>
          <button style={styles.iconBtn} onClick={() => fileRef.current.click()} title={t.upload_img}>📷</button>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={handleImageUpload} />
          <textarea
            style={styles.inputBox}
            placeholder={t.type_msg}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <button style={styles.sendBtn} onClick={sendMessage}>➤</button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={styles.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Yatra+One&family=Nunito:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #0a1a0f; }
        ::-webkit-scrollbar-thumb { background: #1e4d28; border-radius: 3px; }
        .hero-btn:hover { transform: scale(1.05); box-shadow: 0 6px 28px rgba(45,122,53,0.6) !important; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        .float-leaf { animation: float 4s ease-in-out infinite; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation: fadeUp 0.7s ease both; }
        .fade-up-2 { animation: fadeUp 0.7s 0.15s ease both; }
        .fade-up-3 { animation: fadeUp 0.7s 0.3s ease both; }
        .crop-card:hover { border-color: #2d7a35 !important; transform: translateY(-3px); transition: all 0.2s; }
        .step-card:hover { border-color: #2d7a35 !important; transform: translateY(-4px); transition: all 0.2s; }
      `}</style>

      <nav style={styles.nav}>
        <div style={styles.navLogo}>
          <span style={{ fontSize: 28 }} className="float-leaf">🌿</span>
          <div><div style={styles.navTitle}>{t.nav_title}</div><div style={styles.navSub}>{t.nav_subtitle}</div></div>
        </div>
        <div style={styles.langGroup}>
          <span style={{ fontSize: 11, color: "#3a6b3e", marginRight: 4 }}>{t.lang_label}</span>
          {[["en","EN"],["hi","हिं"],["mr","मरा"]].map(([code,label]) => (
            <button key={code} style={styles.langBtn(lang===code)} onClick={() => setLang(code)}>{label}</button>
          ))}
        </div>
      </nav>

      <section style={styles.hero}>
        <span style={{ ...styles.heroLeaf, top: -10, left: "5%" }} className="float-leaf">🌿</span>
        <span style={{ ...styles.heroLeaf, top: 30, right: "8%", fontSize: 90 }} className="float-leaf">🍃</span>
        <span style={{ ...styles.heroLeaf, bottom: 0, left: "30%", fontSize: 80 }}>🌱</span>

        <div style={{ fontSize: 70, marginBottom: 16 }} className="float-leaf fade-up">🌾</div>
        <h1 style={styles.heroTitle} className="fade-up-2">{t.hero_title}</h1>
        <p style={styles.heroSub} className="fade-up-3">{t.hero_sub}</p>
        <button
          className="hero-btn fade-up-3"
          style={styles.heroBtn}
          onClick={() => setView("chat")}
        >
          {t.start_btn} →
        </button>
      </section>

      <section style={{ ...styles.section, borderTop: "1px solid #0d2b14" }}>
        <h2 style={styles.sectionTitle}>{t.how_title}</h2>
        <div style={styles.stepsGrid}>
          {[
            { num: "1", icon: "📸", title: t.step1_title, desc: t.step1_desc },
            { num: "2", icon: "🔬", title: t.step2_title, desc: t.step2_desc },
            { num: "3", icon: "📋", title: t.step3_title, desc: t.step3_desc },
          ].map((s, i) => (
            <div key={i} className="step-card" style={styles.stepCard}>
              <div style={styles.stepNum}>{s.icon}</div>
              <h3 style={{ color: "#a8d5a2", marginBottom: 8, fontFamily: "'Yatra One', cursive", fontSize: 16 }}>{s.title}</h3>
              <p style={{ fontSize: 13, color: "#5a8c5e", lineHeight: 1.6 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ ...styles.section, background: "#060f08", maxWidth: "100%", padding: "60px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <h2 style={styles.sectionTitle}>{t.crops_title}</h2>
          <div style={styles.cropsGrid}>
            {CROPS.map((c, i) => (
              <div key={i} className="crop-card" style={styles.cropCard}>
                <span style={styles.cropEmoji}>{c.emoji}</span>
                <span style={styles.cropName}>{c[lang]}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: "linear-gradient(135deg, #0d2b14, #1a4a24)", padding: "50px 24px", textAlign: "center" }}>
        <h2 style={{ fontFamily: "'Yatra One', cursive", fontSize: "clamp(20px,4vw,32px)", color: "#a8d5a2", marginBottom: 12 }}>
          {lang === "en" ? "Ready to Protect Your Crops?" : lang === "hi" ? "क्या आप अपनी फसल बचाने के लिए तैयार हैं?" : "तुमची पिके वाचवण्यास तयार आहात का?"}
        </h2>
        <p style={{ color: "#6aaa6e", marginBottom: 24, fontSize: 14 }}>
          {lang === "en" ? "Local model check. No login required." : lang === "hi" ? "स्थानीय मॉडल से जांच। लॉगिन की ज़रूरत नहीं।" : "स्थानिक मॉडेल तपासणी. लॉगिन आवश्यक नाही."}
        </p>
        <button className="hero-btn" style={styles.heroBtn} onClick={() => setView("chat")}>
          {t.start_btn} →
        </button>
      </section>

      <footer style={styles.footer}>
        <div style={{ fontSize: 22, marginBottom: 8 }}>🌿 {t.nav_title}</div>
        <div style={{ marginBottom: 8 }}>{t.footer_disc}</div>
        <div>© 2026 KrishiBot · Made with ❤️ for Indian Farmers</div>
      </footer>
    </div>
  );
}
