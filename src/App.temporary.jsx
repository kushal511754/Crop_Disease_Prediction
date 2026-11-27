import { useState, useRef, useEffect } from "react";
import { diagnoseLocally } from "./api/diagnosis";

// ═══════════════════════════════════════════════════════════════
// TRANSLATIONS
// ═══════════════════════════════════════════════════════════════
const T = {
  en: {
    appName: "KrishiBot", tagline: "Local Crop Health Checker",
    heroTitle: "Check Your Crop Health", heroSub: "Check a leaf photo with a local PlantVillage model or get basic crop-care guidance — no cloud AI account required.",
    startBtn: "Start Free Diagnosis →", howTitle: "How It Works",
    s1t: "Upload Photo", s1d: "Take or upload a photo of the affected leaf or plant from your field.",
    s2t: "Local Model Check", s2d: "A local KNN model compares the leaf's color histogram with PlantVillage classes.",
    s3t: "Get Report", s3d: "Receive a full report: disease name, severity level, treatment & prevention.",
    cropsTitle: "Supported Crops",
    loginTitle: "Welcome Back", loginSub: "Sign in to access your diagnosis history",
    signupTitle: "Create Account", signupSub: "Save your diagnoses & track crop health",
    email: "Email Address", password: "Password", name: "Full Name",
    loginBtn: "Sign In", signupBtn: "Create Account", guestBtn: "Continue as Guest",
    noAccount: "Don't have an account?", hasAccount: "Already have an account?",
    signupLink: "Sign Up", loginLink: "Sign In",
    chatGreet: "🌿 Namaste! I'm KrishiBot, a local crop-health helper.\n\nYou can:\n📸 Check a leaf photo against the bundled PlantVillage classes\n💬 Ask a few common crop-care questions in English, Hindi or Marathi\n🌾 Get basic next-step guidance\n\nA photo match is only a first check, not a confirmed diagnosis. Upload a photo or type a question below.",
    placeholder: "Type your crop question...", send: "Send", uploadPhoto: "Upload Leaf Photo",
    analyzing: "Analyzing your crop...", historyTitle: "My Diagnoses",
    noHistory: "No diagnoses yet. Start by uploading a leaf photo!",
    logout: "Logout", profile: "Profile", history: "History", newChat: "New Chat",
    severity: "Severity", disease: "Disease", crop: "Crop", symptoms: "Symptoms",
    treatment: "Treatment", prevention: "Prevention Tips", confidence: "Confidence",
    low: "Low", medium: "Medium", high: "High", critical: "Critical",
    deleteHistory: "Clear History", confirmDelete: "All history cleared!",
    loginError: "Invalid email or password", signupError: "Please fill all fields",
    footerNote: "Photo results use a local PlantVillage model and are not confirmed diagnoses. For critical issues, consult your local agricultural officer.",
    lang: "Language",
  },
  hi: {
    appName: "कृषिबॉट", tagline: "फसल रोग पहचान",
    heroTitle: "फसल के स्वास्थ्य की जांच करें", heroSub: "पत्ती की तस्वीर को स्थानीय PlantVillage मॉडल से जांचें या फसल देखभाल की सामान्य सलाह लें — क्लाउड AI खाते की ज़रूरत नहीं।",
    startBtn: "मुफ्त जांच शुरू करें →", howTitle: "यह कैसे काम करता है",
    s1t: "फोटो अपलोड करें", s1d: "खेत से प्रभावित पत्ती या पौधे की फोटो लें या अपलोड करें।",
    s2t: "स्थानीय मॉडल जांच", s2d: "स्थानीय KNN मॉडल पत्ती के रंगों की तुलना PlantVillage की श्रेणियों से करता है।",
    s3t: "रिपोर्ट पाएं", s3d: "पूरी रिपोर्ट पाएं: रोग का नाम, गंभीरता, उपचार और बचाव।",
    cropsTitle: "समर्थित फसलें",
    loginTitle: "वापस स्वागत है", loginSub: "अपना निदान इतिहास देखने के लिए साइन इन करें",
    signupTitle: "खाता बनाएं", signupSub: "अपने निदान सहेजें और फसल स्वास्थ्य ट्रैक करें",
    email: "ईमेल पता", password: "पासवर्ड", name: "पूरा नाम",
    loginBtn: "साइन इन", signupBtn: "खाता बनाएं", guestBtn: "अतिथि के रूप में जारी रखें",
    noAccount: "खाता नहीं है?", hasAccount: "पहले से खाता है?",
    signupLink: "साइन अप", loginLink: "साइन इन",
    chatGreet: "🌿 नमस्ते! मैं कृषिबॉट, स्थानीय फसल-जांच सहायक हूँ।\n\nआप कर सकते हैं:\n📸 पत्ती की तस्वीर को PlantVillage की श्रेणियों से जांचें\n💬 हिंदी, मराठी या अंग्रेज़ी में कुछ आम फसल-देखभाल सवाल पूछें\n🌾 शुरुआती सलाह पाएं\n\nतस्वीर का मिलान केवल शुरुआती जांच है, पक्का निदान नहीं। नीचे तस्वीर अपलोड करें या सवाल लिखें।",
    placeholder: "अपना कृषि प्रश्न टाइप करें...", send: "भेजें", uploadPhoto: "पत्ती की फोटो अपलोड करें",
    analyzing: "आपकी फसल का विश्लेषण हो रहा है...", historyTitle: "मेरे निदान",
    noHistory: "अभी तक कोई निदान नहीं। पत्ती की फोटो अपलोड करके शुरू करें!",
    logout: "लॉगआउट", profile: "प्रोफाइल", history: "इतिहास", newChat: "नई बातचीत",
    severity: "गंभीरता", disease: "रोग", crop: "फसल", symptoms: "लक्षण",
    treatment: "उपचार", prevention: "बचाव के उपाय", confidence: "विश्वास",
    low: "कम", medium: "मध्यम", high: "उच्च", critical: "गंभीर",
    deleteHistory: "इतिहास साफ करें", confirmDelete: "सभी इतिहास साफ हो गया!",
    loginError: "अमान्य ईमेल या पासवर्ड", signupError: "कृपया सभी फ़ील्ड भरें",
    footerNote: "तस्वीर के परिणाम स्थानीय PlantVillage मॉडल से हैं, पक्का निदान नहीं। गंभीर समस्याओं के लिए स्थानीय कृषि अधिकारी से संपर्क करें।",
    lang: "भाषा",
  },
  mr: {
    appName: "कृषीबॉट", tagline: "पीक रोग ओळख",
    heroTitle: "पिकाच्या आरोग्याची तपासणी करा", heroSub: "पानाचा फोटो स्थानिक PlantVillage मॉडेलने तपासा किंवा पीक-देखभालीची प्राथमिक माहिती मिळवा — क्लाउड AI खात्याची गरज नाही.",
    startBtn: "मोफत तपासणी सुरू करा →", howTitle: "हे कसे कार्य करते",
    s1t: "फोटो अपलोड करा", s1d: "शेतातून प्रभावित पान किंवा झाडाचा फोटो घ्या किंवा अपलोड करा।",
    s2t: "स्थानिक मॉडेल तपासणी", s2d: "स्थानिक KNN मॉडेल पानाच्या रंगांची PlantVillage वर्गांशी तुलना करते.",
    s3t: "अहवाल मिळवा", s3d: "संपूर्ण अहवाल मिळवा: रोगाचे नाव, तीव्रता, उपचार आणि प्रतिबंध।",
    cropsTitle: "समर्थित पिके",
    loginTitle: "पुन्हा स्वागत आहे", loginSub: "तुमचा निदान इतिहास पाहण्यासाठी साइन इन करा",
    signupTitle: "खाते तयार करा", signupSub: "तुमची निदाने जतन करा आणि पीक आरोग्य ट्रॅक करा",
    email: "ईमेल पत्ता", password: "पासवर्ड", name: "पूर्ण नाव",
    loginBtn: "साइन इन", signupBtn: "खाते तयार करा", guestBtn: "पाहुणे म्हणून सुरू ठेवा",
    noAccount: "खाते नाही?", hasAccount: "आधीच खाते आहे?",
    signupLink: "साइन अप", loginLink: "साइन इन",
    chatGreet: "🌿 नमस्कार! मी कृषीबॉट, स्थानिक पीक-तपासणी सहाय्यक आहे.\n\nतुम्ही करू शकता:\n📸 पानाचा फोटो PlantVillage वर्गांशी तपासा\n💬 मराठी, हिंदी किंवा इंग्रजीत काही सामान्य पीक-देखभाल प्रश्न विचारा\n🌾 प्राथमिक मार्गदर्शन मिळवा\n\nफोटोचा अंदाज ही प्राथमिक तपासणी आहे, निश्चित निदान नाही. खाली फोटो अपलोड करा किंवा प्रश्न लिहा.",
    placeholder: "तुमचा शेती प्रश्न टाइप करा...", send: "पाठवा", uploadPhoto: "पानाचा फोटो अपलोड करा",
    analyzing: "तुमच्या पिकाचे विश्लेषण होत आहे...", historyTitle: "माझी निदाने",
    noHistory: "अद्याप कोणतेही निदान नाही. पानाचा फोटो अपलोड करून सुरुवात करा!",
    logout: "लॉगआउट", profile: "प्रोफाइल", history: "इतिहास", newChat: "नवीन संभाषण",
    severity: "तीव्रता", disease: "रोग", crop: "पीक", symptoms: "लक्षणे",
    treatment: "उपचार", prevention: "प्रतिबंधक टिप्स", confidence: "विश्वास",
    low: "कमी", medium: "मध्यम", high: "जास्त", critical: "गंभीर",
    deleteHistory: "इतिहास साफ करा", confirmDelete: "सर्व इतिहास साफ झाला!",
    loginError: "चुकीचा ईमेल किंवा पासवर्ड", signupError: "कृपया सर्व फील्ड भरा",
    footerNote: "फोटोचा अंदाज स्थानिक PlantVillage मॉडेलवर आधारित आहे; तो निश्चित निदान नाही. गंभीर समस्यांसाठी स्थानिक कृषी अधिकाऱ्यांशी संपर्क साधा.",
    lang: "भाषा",
  },
};

const CROPS = [
  { e: "🍎", en: "Apple", hi: "सेब", mr: "सफरचंद" },
  { e: "🫑", en: "Bell Pepper", hi: "शिमला मिर्च", mr: "ढोबळी मिरची" },
  { e: "🍒", en: "Cherry", hi: "चेरी", mr: "चेरी" },
  { e: "🌽", en: "Corn (Maize)", hi: "मक्का", mr: "मका" },
  { e: "🍇", en: "Grape", hi: "अंगूर", mr: "द्राक्षे" },
  { e: "🍑", en: "Peach", hi: "आड़ू", mr: "पीच" },
  { e: "🥔", en: "Potato", hi: "आलू", mr: "बटाटा" },
  { e: "🍓", en: "Strawberry", hi: "स्ट्रॉबेरी", mr: "स्ट्रॉबेरी" },
  { e: "🍅", en: "Tomato", hi: "टमाटर", mr: "टोमॅटो" },
];

function ts() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
function dateStr() { return new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }

// ═══════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════
export default function KrishiBot() {
  const [lang, setLang] = useState("en");
  const [view, setView] = useState("home"); // home | auth | chat | history
  const [authMode, setAuthMode] = useState("login");
  const [user, setUser] = useState(null); // { name, email, guest }
  const [users, setUsers] = useState(() => {
    try { return JSON.parse(localStorage.getItem("kb_users") || "{}"); } catch { return {}; }
  });
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [imgPreview, setImgPreview] = useState(null);
  const [imgB64, setImgB64] = useState(null);
  const [history, setHistory] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(null);
  const fileRef = useRef();
  const chatEndRef = useRef();
  const t = T[lang];

  const stepPrompts = [
    {
      en: "How do I take a good photo of a diseased leaf for diagnosis?",
      hi: "रोगग्रस्त पत्ती की अच्छी फोटो कैसे लें ताकि निदान हो सके?",
      mr: "रोगग्रस्त पानाची चांगली फोटो कशी घ्यावी जेणेकरून निदान होईल?",
    },
    {
      en: "How does the local model check a crop image?",
      hi: "स्थानीय मॉडल फसल की तस्वीर की जांच कैसे करता है?",
      mr: "स्थानिक मॉडेल पिकाचा फोटो कसा तपासते?",
    },
    {
      en: "What will the diagnosis report include after analysis?",
      hi: "विश्लेषण के बाद निदान रिपोर्ट में क्या शामिल होगा?",
      mr: "विश्लेषणानंतर निदान अहवालात काय असेल?",
    },
  ];

  function handleStepClick(index) {
    setActiveStep(index);
    if (!user) setUser({ name: "Guest", guest: true });
    setView("chat");
    setInput(stepPrompts[index][lang] || stepPrompts[index].en);
  }

  // Helper: crop prompt text in the selected language (used by desktop + mobile sidebars)
  function cropPrompt(c) {
    return lang === "en" ? `Diagnose common diseases in ${c.en}` : lang === "hi" ? `${c.hi} के सामान्य रोग बताएं` : `${c.mr} चे सामान्य रोग सांगा`;
  }

  // Save users to storage
  useEffect(() => {
    try { localStorage.setItem("kb_users", JSON.stringify(users)); } catch { /* Storage can be unavailable. */ }
  }, [users]);

  // Load history when user changes
  useEffect(() => {
    if (user && !user.guest) {
      try {
        const h = JSON.parse(localStorage.getItem(`kb_hist_${user.email}`) || "[]");
        setHistory(h);
      } catch { setHistory([]); }
    } else {
      setHistory([]);
    }
  }, [user]);

  // Init chat greeting
  useEffect(() => {
    if (view === "chat" && messages.length === 0) {
      setMessages([{ role: "bot", text: t.chatGreet, time: ts(), id: Date.now() }]);
    }
  }, [view]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Save history
  function saveToHistory(diagResult, imagePreview) {
    if (!user || user.guest) return;
    const entry = {
      id: Date.now(),
      date: dateStr(),
      time: ts(),
      result: diagResult,
      thumb: imagePreview,
      lang,
    };
    const updated = [entry, ...history].slice(0, 50);
    setHistory(updated);
    try { localStorage.setItem(`kb_hist_${user.email}`, JSON.stringify(updated)); } catch { /* Storage can be unavailable. */ }
  }

  // ── AUTH ──────────────────────────────────────────────────────
  function handleAuth() {
    setAuthError("");
    if (authMode === "login") {
      const u = users[authForm.email];
      if (!u || u.password !== authForm.password) { setAuthError(t.loginError); return; }
      setUser({ name: u.name, email: authForm.email });
      setView("chat");
    } else {
      if (!authForm.name || !authForm.email || !authForm.password) { setAuthError(t.signupError); return; }
      const updated = { ...users, [authForm.email]: { name: authForm.name, password: authForm.password } };
      setUsers(updated);
      setUser({ name: authForm.name, email: authForm.email });
      setView("chat");
    }
    setAuthForm({ name: "", email: "", password: "" });
  }

  function handleGuest() {
    setUser({ name: "Guest", guest: true });
    setView("chat");
  }

  function handleLogout() {
    setUser(null);
    setMessages([]);
    setView("home");
    setSidebarOpen(false);
  }

  // ── IMAGE HANDLING ─────────────────────────────────────────────
  function processFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target.result;
      const b64 = result.split(",")[1];
      setImgPreview(result);
      setImgB64(b64);
    };
    reader.readAsDataURL(file);
  }

  function handleFileInput(e) { processFile(e.target.files[0]); e.target.value = ""; }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  }

  // ── SEND MESSAGE ───────────────────────────────────────────────
  async function sendMessage() {
    const trimmed = input.trim();
    if (!trimmed && !imgB64) return;

    const userMsg = { role: "user", text: trimmed, image: imgPreview, time: ts(), id: Date.now() };
    setMessages(m => [...m, userMsg]);
    setInput("");
    const capturedB64 = imgB64;
    const capturedPreview = imgPreview;
    setImgPreview(null);
    setImgB64(null);
    setLoading(true);

    try {
      const data = await diagnoseLocally({
        imageBase64: capturedB64,
        question: trimmed,
        language: lang,
      });

      let botMsg;
      if (data.diagnosis) {
        botMsg = { role: "bot", structured: data.diagnosis, time: ts(), id: Date.now() };
        saveToHistory(data.diagnosis, capturedPreview);
      } else {
        botMsg = { role: "bot", text: data.answer, time: ts(), id: Date.now() };
      }

      setMessages(m => [...m, botMsg]);
    } catch (err) {
      setMessages(m => [...m, {
        role: "bot",
        text: `⚠️ Error: ${err instanceof Error ? err.message : "An unexpected error occurred. Please try again."}`,
        time: ts(), id: Date.now()
      }]);
    }
    setLoading(false);
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  // ── SEVERITY COLORS ────────────────────────────────────────────
  function getSeverityStyle(s) {
    const lower = (s || "").toLowerCase();
    if (lower.includes("critical") || lower.includes("गंभीर")) return { bg: "#3d0000", color: "#ff6b6b", border: "#ff6b6b" };
    if (lower.includes("high") || lower.includes("उच्च") || lower.includes("जास्त")) return { bg: "#2d0a00", color: "#ff9f43", border: "#ff9f43" };
    if (lower.includes("inspection") || lower.includes("जांच") || lower.includes("तपासणी")) return { bg: "#2d2000", color: "#feca57", border: "#feca57" };
    if (lower.includes("medium") || lower.includes("मध्यम")) return { bg: "#2d2000", color: "#feca57", border: "#feca57" };
    return { bg: "#002d0a", color: "#55efc4", border: "#55efc4" };
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER STRUCTURED DISEASE REPORT
  // ─────────────────────────────────────────────────────────────
  function StructuredReport({ d }) {
    const sev = getSeverityStyle(d.severity);
    if (d.isPlant === false) {
      return <div style={{ color: "#feca57" }}>⚠️ {d.disease || "This doesn't appear to be a crop/plant image. Please upload a clear photo of a leaf or plant."}</div>;
    }
    return (
      <div className="structured-report" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {/* Header */}
        <div style={{ borderBottom: "1px solid #1e4d28", paddingBottom: 10 }}>
          <div style={{ fontSize: 18, fontFamily: "'Yatra One', cursive", color: "#a8e6a3", marginBottom: 4 }}>
            🔬 {d.disease}
          </div>
          {d.scientificName && <div style={{ fontSize: 11, color: "#5a8c5e", fontStyle: "italic" }}>{d.scientificName}</div>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            {d.severity && (
              <span style={{ background: sev.bg, color: sev.color, border: `1px solid ${sev.border}`, borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 700 }}>
                ⚡ {t.severity}: {d.severity}
              </span>
            )}
            {d.confidence && (
              <span style={{ background: "#0d2b14", color: "#7dc47e", border: "1px solid #2d5a37", borderRadius: 20, padding: "3px 12px", fontSize: 12 }}>
                ✓ {t.confidence}: {d.confidence}
              </span>
            )}
          </div>
        </div>

        {/* Info Grid */}
        <div className="info-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {d.crop && <InfoBlock icon="🌾" label={t.crop} value={d.crop} />}
          {d.affectedPart && <InfoBlock icon="🍂" label="Affected Part" value={d.affectedPart} />}
          {d.cause && <InfoBlock icon="🦠" label="Cause" value={d.cause} />}
          {d.bestTimeToTreat && <InfoBlock icon="⏰" label="Best Time to Treat" value={d.bestTimeToTreat} />}
          {d.estimatedRecovery && <InfoBlock icon="📅" label="Recovery Time" value={d.estimatedRecovery} />}
          {d.spreadRisk && <InfoBlock icon="⚠️" label="Spread Risk" value={d.spreadRisk} />}
        </div>

        {/* Symptoms */}
        {d.symptoms && <Section icon="👁️" title={t.symptoms} text={d.symptoms} color="#feca57" />}

        {/* Economic Impact */}
        {d.economicImpact && <Section icon="💰" title="Economic Impact if Untreated" text={d.economicImpact} color="#ff9f43" />}

        {/* Treatment */}
        {d.treatment && (
          <div style={{ background: "#021a08", border: "1px solid #1e4d28", borderRadius: 10, padding: 12 }}>
            <div style={{ color: "#7dc47e", fontWeight: 700, fontSize: 13, marginBottom: 8 }}>💊 {t.treatment}</div>
            {d.treatment.immediate && <TreatRow icon="🚨" label="Immediate Action" value={d.treatment.immediate} />}
            {d.treatment.organic && <TreatRow icon="🌿" label="Organic Treatment" value={d.treatment.organic} />}
            {d.treatment.chemical && <TreatRow icon="🧪" label="Chemical Treatment" value={d.treatment.chemical} />}
            {d.treatment.homemade && <TreatRow icon="🏠" label="Home Remedy" value={d.treatment.homemade} />}
          </div>
        )}

        {/* Prevention */}
        {d.prevention && <Section icon="🛡️" title={t.prevention} text={d.prevention} color="#55efc4" />}

        {/* Additional Advice */}
        {d.additionalAdvice && <Section icon="💡" title="Additional Advice" text={d.additionalAdvice} color="#a29bfe" />}
      </div>
    );
  }

  function InfoBlock({ icon, label, value }) {
    return (
      <div style={{ background: "#0d2b14", borderRadius: 8, padding: "8px 10px" }}>
        <div style={{ fontSize: 10, color: "#4a8a4e", textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>{icon} {label}</div>
        <div style={{ fontSize: 12, color: "#c8e6c9" }}>{value}</div>
      </div>
    );
  }

  function Section({ icon, title, text, color }) {
    return (
      <div style={{ background: "#0a1f0f", border: "1px solid #1a3d22", borderRadius: 8, padding: 10 }}>
        <div style={{ color: color || "#7dc47e", fontWeight: 700, fontSize: 12, marginBottom: 6 }}>{icon} {title}</div>
        <div style={{ fontSize: 13, color: "#c8e6c9", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{text}</div>
      </div>
    );
  }

  function TreatRow({ icon, label, value }) {
    return (
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 11, color: "#5a8c5e", marginBottom: 2 }}>{icon} {label}</div>
        <div style={{ fontSize: 12, color: "#c8e6c9", lineHeight: 1.5, paddingLeft: 16 }}>{value}</div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // PAGES
  // ══════════════════════════════════════════════════════════════
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Yatra+One&family=Poppins:wght@300;400;500;600;700&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    body{background:#080f09;}
    ::-webkit-scrollbar{width:5px;}
    ::-webkit-scrollbar-track{background:#080f09;}
    ::-webkit-scrollbar-thumb{background:#1e4d28;border-radius:3px;}
    @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
    @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes dotBounce{0%,80%,100%{transform:scale(0)}40%{transform:scale(1)}}
    @keyframes slideIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}
    @keyframes glow{0%,100%{box-shadow:0 0 5px #2d7a3540}50%{box-shadow:0 0 20px #2d7a3580}}
    .fade-up{animation:fadeUp 0.6s ease both;}
    .fade-up-2{animation:fadeUp 0.6s 0.1s ease both;}
    .fade-up-3{animation:fadeUp 0.6s 0.2s ease both;}
    .float-el{animation:float 3.5s ease-in-out infinite;}
    .btn-glow:hover{box-shadow:0 0 25px #2d7a3570 !important;transform:translateY(-1px);}
    .btn-glow:active{transform:scale(0.98);}
    .nav-btn:hover{background:#1a4a24 !important;color:#7dc47e !important;}
    .nav-btn:active{transform:scale(0.98);}
    .lang-btn:hover{background:#1a4a24 !important;}
    .lang-btn:active{transform:scale(0.98);}
    button:active{opacity:0.9;}
    .crop-card:hover{border-color:#2d7a35 !important;transform:translateY(-3px);transition:all 0.2s;}
    .step-card:hover{border-color:#2d7a35 !important;transform:translateY(-3px);transition:all 0.2s;}
    .step-card:active{transform:translateY(-1px);box-shadow:0 10px 24px rgba(45,122,53,0.22);}
    .step-card.active{border-color:#7dc47e !important;box-shadow:0 12px 28px rgba(45,122,53,0.24);}
    .hist-item:hover{border-color:#2d5a37 !important;background:#0d2b14 !important;}
    .send-btn:hover{background:linear-gradient(135deg,#3d8f45,#2a7035) !important;}
    .upload-btn:hover{border-color:#7dc47e !important;background:#0d2b14 !important;}
    .msg-in{animation:fadeUp 0.3s ease both;}
    .sidebar{animation:slideIn 0.25s ease;}
    .dot1{animation:dotBounce 1.4s infinite ease-in-out;}
    .dot2{animation:dotBounce 1.4s 0.2s infinite ease-in-out;}
    .dot3{animation:dotBounce 1.4s 0.4s infinite ease-in-out;}
    .drag-active{border-color:#7dc47e !important;background:#0d2b14 !important;animation:glow 1s infinite;}
    textarea:focus,input:focus{outline:none;border-color:#2d7a35 !important;}
    .auth-input:focus{border-color:#2d7a35 !important;box-shadow:0 0 0 2px #2d7a3530;}
    .mobile-menu-toggle{display:none;width:40px;height:40px;border-radius:10px;border:1px solid #1a3d1e;background:#0a1f0d;color:#7dc47e;font-size:20px;cursor:pointer;}
    .mobile-sidebar,.mobile-sidebar-backdrop{display:none;}

    @media(max-width:768px){
      /* Navbar */
      .app-navbar{padding:0 10px !important;}
      .navbar-brand > div > div:last-child{display:none !important;}
      .navbar-brand > div > div:first-child{font-size:16px !important;}
      .nav-controls{gap:6px !important;}
      .nav-controls .nav-btn:not(.nav-sign-in){display:none !important;}
      .nav-sign-in{padding:7px 12px !important;font-size:12px !important;}
      .navbar-back{padding:7px 10px !important;}
      .lang-btn{padding:5px 8px !important;}

      /* Chat layout */
      .chat-layout{height:calc(100dvh - 58px) !important;}
      .sidebar-desktop{display:none !important;}
      .mobile-menu-toggle{display:flex;align-items:center;justify-content:center;}
      .chat-main{position:relative;min-width:0;}
      .message-content{max-width:90% !important;}
      .chat-messages{padding:12px !important;}
      .chat-composer{padding:10px 12px calc(10px + env(safe-area-inset-bottom)) !important;}
      .chat-input{font-size:16px !important;}
      .chat-helper{display:none !important;}

      /* Mobile sidebar drawer */
      .mobile-sidebar-backdrop{display:block;position:fixed;top:58px;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6);border:none;z-index:250;}
      .mobile-sidebar{display:flex;flex-direction:column;gap:10px;position:fixed;top:58px;left:0;bottom:0;width:80%;max-width:300px;background:#050d07;border-right:1px solid #0d2b14;padding:16px 12px;z-index:300;overflow-y:auto;}
      .mobile-sidebar-heading{display:flex;justify-content:space-between;align-items:center;color:#7dc47e;font-weight:600;font-size:14px;}
      .mobile-sidebar-heading button{background:none;border:none;color:#7dc47e;font-size:26px;cursor:pointer;}
      .mobile-sidebar-action,.mobile-crop-list button,.mobile-sidebar-link{min-height:44px;padding:10px 14px;background:#0a1f0d;border:1px solid #1a3d1e;border-radius:10px;color:#7dc47e;font-size:14px;text-align:left;cursor:pointer;font-family:'Poppins',sans-serif;}
      .mobile-sidebar-label{font-size:10px;color:#2d5a37;text-transform:uppercase;letter-spacing:1px;margin-top:6px;}
      .mobile-crop-list{display:flex;flex-direction:column;gap:6px;}

      /* Home */
      .home-hero{padding:44px 16px 40px !important;}
      .hero-title{font-size:28px !important;}
      .hero-copy{font-size:14px !important;}
      .hero-actions{flex-direction:column;align-items:stretch;}
      .hero-actions button{width:100%;min-height:46px;}
      .home-section{padding:40px 16px !important;}
      .section-heading{font-size:24px !important;margin-bottom:24px !important;}
      .steps-grid{grid-template-columns:1fr !important;}
      .crops-grid{grid-template-columns:repeat(3,1fr) !important;gap:8px !important;}

      /* Auth */
      .auth-page{padding:16px !important;align-items:flex-start !important;}
      .auth-card{padding:28px 20px !important;}
      .auth-input{font-size:16px !important;}

      /* History */
      .history-page{padding:20px 14px !important;}
      .history-header{flex-wrap:wrap;gap:10px;}
      .history-header h2{font-size:22px !important;}

      /* Report */
      .info-grid{grid-template-columns:1fr !important;}
    }

    @media(max-width:480px){
      .hero-title{font-size:24px !important;}
      .message-content{max-width:94% !important;}
      .crops-grid{gap:6px !important;}
    }
  `;

  const rootStyle = { fontFamily: "'Poppins', sans-serif", background: "#080f09", minHeight: "100vh", color: "#e8f5e9" };

  // ── NAVBAR ──────────────────────────────────────────────────────
  function Navbar({ showActions = true }) {
    return (
      <nav className="app-navbar" style={{ background: "linear-gradient(90deg,#050e06,#0d2b14)", borderBottom: "1px solid #1a3d1e", padding: "0 20px", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 200, backdropFilter: "blur(10px)" }}>
        <div className="navbar-brand" style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => { setView("home"); setMessages([]); setSidebarOpen(false); }}>
          <span style={{ fontSize: 26, animation: "float 3s ease-in-out infinite" }}>🌿</span>
          <div>
            <div style={{ fontFamily: "'Yatra One', cursive", fontSize: 18, color: "#7dc47e", lineHeight: 1 }}>{t.appName}</div>
            <div style={{ fontSize: 9, color: "#4a7a4e", letterSpacing: 1.5, textTransform: "uppercase" }}>{t.tagline}</div>
          </div>
        </div>
        <div className="nav-controls" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {view !== "home" && (
            <button className="navbar-back" onClick={() => { setView("home"); setSidebarOpen(false); }} style={{ padding: "8px 14px", borderRadius: 18, border: "1px solid #1a3d1e", background: "#081107", color: "#7dc47e", fontSize: 12, cursor: "pointer", transition: "all 0.2s" }}>
              ← Back
            </button>
          )}
          {/* Lang Toggle */}
          <div className="lang-switcher" style={{ display: "flex", background: "#0a1f0d", borderRadius: 20, padding: 3, border: "1px solid #1a3d1e" }}>
            {[["en","EN"],["hi","हि"],["mr","म"]].map(([code, lbl]) => (
              <button key={code} className="lang-btn" onClick={() => setLang(code)} style={{ padding: "4px 10px", borderRadius: 16, border: "none", background: lang === code ? "#1a5e24" : "transparent", color: lang === code ? "#a8e6a3" : "#4a7a4e", cursor: "pointer", fontSize: 11, fontWeight: 700, transition: "all 0.2s" }}>{lbl}</button>
            ))}
          </div>
          {showActions && (
            user ? (
              <>
                <button className="nav-btn" onClick={() => setView("history")} style={{ padding: "6px 14px", borderRadius: 20, border: "1px solid #1e4d28", background: "transparent", color: "#6aaa6e", cursor: "pointer", fontSize: 12, transition: "all 0.2s" }}>📋 {t.history}</button>
                <button className="nav-btn" onClick={handleLogout} style={{ padding: "6px 14px", borderRadius: 20, border: "1px solid #1e4d28", background: "transparent", color: "#6aaa6e", cursor: "pointer", fontSize: 12, transition: "all 0.2s" }}>🚪 {t.logout}</button>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#2d7a35,#1a5e24)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#c8f0c8" }}>
                  {user.guest ? "G" : user.name[0].toUpperCase()}
                </div>
              </>
            ) : (
              <button className="nav-btn btn-glow nav-sign-in" onClick={() => setView("auth")} style={{ padding: "7px 18px", borderRadius: 20, border: "1px solid #2d5a37", background: "linear-gradient(135deg,#1a5e24,#0d4018)", color: "#a8e6a3", cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s" }}>
                Sign In
              </button>
            )
          )}
          {view === "chat" && (
            <button className="mobile-menu-toggle" type="button" aria-label="Open chat menu" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(open => !open)}>☰</button>
          )}
        </div>
      </nav>
    );
  }

  // ── HOME PAGE ───────────────────────────────────────────────────
  if (view === "home") return (
    <div style={rootStyle}>
      <style>{css}</style>
      <Navbar />
      {/* Hero */}
      <section className="home-hero" style={{ background: "radial-gradient(ellipse 100% 80% at 50% -10%, #0d3518 0%, #080f09 65%)", padding: "70px 24px 60px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 20% 50%, #0d3518 0%, transparent 50%), radial-gradient(circle at 80% 20%, #071a0c 0%, transparent 50%)", pointerEvents: "none" }} />
        <div className="float-el fade-up" style={{ fontSize: 72, marginBottom: 16 }}>🌾</div>
        <h1 className="hero-title fade-up-2" style={{ fontFamily: "'Yatra One', cursive", fontSize: 46, color: "#a8e6a3", marginBottom: 16, lineHeight: 1.2 }}>{t.heroTitle}</h1>
        <p className="hero-copy fade-up-3" style={{ fontSize: 16, color: "#6aaa6e", maxWidth: 520, margin: "0 auto 32px", lineHeight: 1.8 }}>{t.heroSub}</p>
        <div className="hero-actions fade-up-3" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn-glow" onClick={() => { setView("chat"); if (!user) setUser({ name: "Guest", guest: true }); }} style={{ background: "linear-gradient(135deg,#2d7a35,#1a5e24)", color: "#c8f0c8", border: "none", borderRadius: 50, padding: "14px 32px", fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", boxShadow: "0 4px 20px #2d7a3540" }}>{t.startBtn}</button>
          {!user && <button className="nav-btn" onClick={() => setView("auth")} style={{ background: "transparent", color: "#6aaa6e", border: "1px solid #2d5a37", borderRadius: 50, padding: "14px 32px", fontSize: 15, cursor: "pointer", transition: "all 0.2s" }}>👤 Sign In / Register</button>}
        </div>
        {/* Floating leaves */}
        {["🍃","🌱","🍀"].map((e, i) => (
          <span key={i} className="float-el" style={{ position: "absolute", fontSize: [80,60,70][i], opacity: 0.05, top: ["10%","40%","70%"][i], left: ["-2%","90%","5%"][i], animationDelay: `${i*0.8}s`, pointerEvents: "none" }}>{e}</span>
        ))}
      </section>

      {/* How It Works */}
      <section className="home-section how-section" style={{ padding: "60px 24px", maxWidth: 880, margin: "0 auto" }}>
        <h2 className="section-heading" style={{ fontFamily: "'Yatra One', cursive", fontSize: 32, color: "#7dc47e", textAlign: "center", marginBottom: 40 }}>{t.howTitle}</h2>
        <div className="steps-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
          {[
            { icon: "📸", t: t.s1t, d: t.s1d },
            { icon: "🔬", t: t.s2t, d: t.s2d },
            { icon: "📋", t: t.s3t, d: t.s3d },
          ].map((s, i) => {
            const isActive = activeStep === i;
            return (
              <div
                key={i}
                className={`step-card${isActive ? " active" : ""}`}
                onClick={() => handleStepClick(i)}
                style={{
                  background: isActive ? "#112d18" : "#0a1f0d",
                  border: isActive ? "1px solid #7dc47e" : "1px solid #1a3d1e",
                  borderRadius: 16,
                  padding: "28px 20px",
                  textAlign: "center",
                  transition: "all 0.2s",
                  cursor: "pointer",
                  boxShadow: isActive ? "0 12px 30px rgba(45,122,53,0.18)" : "none",
                }}
              >
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg,#2d7a35,#1a5e24)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 24 }}>{s.icon}</div>
                <div style={{ fontFamily: "'Yatra One', cursive", fontSize: 15, color: "#a8e6a3", marginBottom: 8 }}>{s.t}</div>
                <div style={{ fontSize: 13, color: "#5a8c5e", lineHeight: 1.7 }}>{s.d}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Crops */}
      <section className="home-section crop-section" style={{ background: "#050d07", padding: "60px 24px" }}>
        <h2 className="section-heading" style={{ fontFamily: "'Yatra One', cursive", fontSize: 32, color: "#7dc47e", textAlign: "center", marginBottom: 36 }}>{t.cropsTitle}</h2>
        <div className="crops-grid" style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 12, maxWidth: 800, margin: "0 auto" }}>
          {CROPS.map((c, i) => (
            <div key={i} className="crop-card" style={{ background: "#0a1f0d", border: "1px solid #1a3d1e", borderRadius: 12, padding: "14px 8px", textAlign: "center", cursor: "pointer", transition: "all 0.2s" }} onClick={() => { setView("chat"); if (!user) setUser({ name: "Guest", guest: true }); setInput(lang === "en" ? `Tell me about diseases in ${c.en}` : lang === "hi" ? `${c.hi} की बीमारियों के बारे में बताएं` : `${c.mr} च्या रोगांबद्दल सांगा`); }}>
              <span style={{ fontSize: 28, display: "block", marginBottom: 6 }}>{c.e}</span>
              <span style={{ fontSize: 11, color: "#6aaa6e", fontWeight: 600 }}>{c[lang]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: "#030806", borderTop: "1px solid #0d2b14", padding: "28px 24px", textAlign: "center" }}>
        <div style={{ fontSize: 11, color: "#2d5a37", maxWidth: 600, margin: "0 auto" }}>🌿 {t.footerNote}</div>
        <div style={{ fontSize: 10, color: "#1e3d22", marginTop: 8 }}>© 2026 KrishiBot · Made with ❤️ for Indian Farmers</div>
      </footer>
    </div>
  );

  // ── AUTH PAGE ────────────────────────────────────────────────────
  if (view === "auth") return (
    <div style={rootStyle}>
      <style>{css}</style>
      <Navbar showActions={false} />
      <div className="auth-page" style={{ minHeight: "calc(100vh - 58px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "radial-gradient(ellipse at 50% 0%, #0d3518 0%, #080f09 70%)" }}>
        <div className="auth-card fade-up" style={{ background: "#0a1f0d", border: "1px solid #1a3d1e", borderRadius: 20, padding: "40px 36px", width: "100%", maxWidth: 400, boxShadow: "0 20px 60px #00000080" }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div className="float-el" style={{ fontSize: 48, marginBottom: 12 }}>🌿</div>
            <h2 style={{ fontFamily: "'Yatra One', cursive", fontSize: 24, color: "#a8e6a3", marginBottom: 6 }}>{authMode === "login" ? t.loginTitle : t.signupTitle}</h2>
            <p style={{ fontSize: 13, color: "#5a8c5e" }}>{authMode === "login" ? t.loginSub : t.signupSub}</p>
          </div>

          {authMode === "signup" && (
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: "#5a8c5e", display: "block", marginBottom: 6 }}>{t.name}</label>
              <input className="auth-input" value={authForm.name} onChange={e => setAuthForm(f => ({ ...f, name: e.target.value }))} style={{ width: "100%", padding: "12px 16px", background: "#050d07", border: "1px solid #1a3d1e", borderRadius: 10, color: "#e8f5e9", fontSize: 14, transition: "all 0.2s", fontFamily: "'Poppins', sans-serif" }} placeholder="Your full name" />
            </div>
          )}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: "#5a8c5e", display: "block", marginBottom: 6 }}>{t.email}</label>
            <input className="auth-input" type="email" value={authForm.email} onChange={e => setAuthForm(f => ({ ...f, email: e.target.value }))} style={{ width: "100%", padding: "12px 16px", background: "#050d07", border: "1px solid #1a3d1e", borderRadius: 10, color: "#e8f5e9", fontSize: 14, transition: "all 0.2s", fontFamily: "'Poppins', sans-serif" }} placeholder="farmer@example.com" />
          </div>
          <div style={{ marginBottom: authError ? 12 : 24 }}>
            <label style={{ fontSize: 12, color: "#5a8c5e", display: "block", marginBottom: 6 }}>{t.password}</label>
            <input className="auth-input" type="password" value={authForm.password} onChange={e => setAuthForm(f => ({ ...f, password: e.target.value }))} onKeyDown={e => e.key === "Enter" && handleAuth()} style={{ width: "100%", padding: "12px 16px", background: "#050d07", border: "1px solid #1a3d1e", borderRadius: 10, color: "#e8f5e9", fontSize: 14, transition: "all 0.2s", fontFamily: "'Poppins', sans-serif" }} placeholder="••••••••" />
          </div>
          {authError && <div style={{ color: "#ff6b6b", fontSize: 12, marginBottom: 16, textAlign: "center" }}>⚠️ {authError}</div>}

          <button className="btn-glow" onClick={handleAuth} style={{ width: "100%", padding: "13px", background: "linear-gradient(135deg,#2d7a35,#1a5e24)", border: "none", borderRadius: 10, color: "#c8f0c8", fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", marginBottom: 12 }}>
            {authMode === "login" ? t.loginBtn : t.signupBtn}
          </button>
          <button onClick={handleGuest} style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid #1a3d1e", borderRadius: 10, color: "#5a8c5e", fontSize: 13, cursor: "pointer", marginBottom: 20, transition: "all 0.2s", fontFamily: "'Poppins', sans-serif" }}>
            👤 {t.guestBtn}
          </button>
          <div style={{ textAlign: "center", fontSize: 13, color: "#4a7a4e" }}>
            {authMode === "login" ? t.noAccount : t.hasAccount}{" "}
            <span style={{ color: "#7dc47e", cursor: "pointer", fontWeight: 600, textDecoration: "underline" }} onClick={() => { setAuthMode(authMode === "login" ? "signup" : "login"); setAuthError(""); }}>
              {authMode === "login" ? t.signupLink : t.loginLink}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  // ── HISTORY PAGE ─────────────────────────────────────────────────
  if (view === "history") return (
    <div style={rootStyle}>
      <style>{css}</style>
      <Navbar />
      <div className="history-page" style={{ maxWidth: 800, margin: "0 auto", padding: "32px 20px" }}>
        <div className="history-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
          <h2 style={{ fontFamily: "'Yatra One', cursive", fontSize: 28, color: "#7dc47e" }}>📋 {t.historyTitle}</h2>
          {history.length > 0 && (
            <button onClick={() => { setHistory([]); try { localStorage.removeItem(`kb_hist_${user.email}`); } catch { /* Storage can be unavailable. */ } alert(t.confirmDelete); }} style={{ padding: "7px 16px", background: "#1a0505", border: "1px solid #5a1a1a", borderRadius: 20, color: "#ff6b6b", cursor: "pointer", fontSize: 12 }}>🗑️ {t.deleteHistory}</button>
          )}
        </div>
        {history.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#3a6b3e" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🌱</div>
            <div>{t.noHistory}</div>
            <button className="btn-glow" onClick={() => setView("chat")} style={{ marginTop: 20, padding: "10px 24px", background: "linear-gradient(135deg,#2d7a35,#1a5e24)", border: "none", borderRadius: 20, color: "#c8f0c8", cursor: "pointer", fontSize: 14 }}>{t.startBtn}</button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {history.map(h => {
              const sev = getSeverityStyle(h.result?.severity);
              return (
                <div key={h.id} className="hist-item" style={{ background: "#0a1f0d", border: "1px solid #1a3d1e", borderRadius: 14, padding: 16, display: "flex", gap: 14, alignItems: "flex-start", cursor: "pointer", transition: "all 0.2s" }}>
                  {h.thumb && <img src={h.thumb} alt="" style={{ width: 70, height: 70, objectFit: "cover", borderRadius: 10, border: "1px solid #1a3d1e", flexShrink: 0 }} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 6 }}>
                      <div style={{ fontFamily: "'Yatra One', cursive", fontSize: 15, color: "#a8e6a3" }}>{h.result?.disease || "Unknown"}</div>
                      {h.result?.severity && <span style={{ background: sev.bg, color: sev.color, border: `1px solid ${sev.border}`, borderRadius: 12, padding: "2px 10px", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>{h.result.severity}</span>}
                    </div>
                    <div style={{ fontSize: 12, color: "#5a8c5e", marginBottom: 4 }}>🌾 {h.result?.crop || "N/A"} · {h.date} {h.time}</div>
                    {h.result?.symptoms && <div style={{ fontSize: 12, color: "#4a7a4e", lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{h.result.symptoms}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  // ── CHAT PAGE ──────────────────────────────────────────────────
  return (
    <div style={rootStyle}>
      <style>{css}</style>
      <Navbar />
      <div className="chat-layout" style={{ display: "flex", height: "calc(100vh - 58px)" }}>
        {/* Sidebar (desktop) */}
        <div style={{ width: 220, background: "#050d07", borderRight: "1px solid #0d2b14", display: "flex", flexDirection: "column", padding: "16px 12px", gap: 8, flexShrink: 0 }} className="sidebar-desktop">
          <button onClick={() => { setMessages([]); }} style={{ padding: "10px 14px", background: "#0a1f0d", border: "1px solid #1a3d1e", borderRadius: 10, color: "#7dc47e", cursor: "pointer", fontSize: 13, fontWeight: 600, textAlign: "left", display: "flex", alignItems: "center", gap: 8 }}>➕ {t.newChat}</button>
          {user && !user.guest && (
            <button onClick={() => setView("history")} style={{ padding: "10px 14px", background: "transparent", border: "1px solid #0d2b14", borderRadius: 10, color: "#5a8c5e", cursor: "pointer", fontSize: 13, textAlign: "left", display: "flex", alignItems: "center", gap: 8 }}>📋 {t.history} {history.length > 0 && <span style={{ background: "#1a5e24", borderRadius: 10, padding: "0 6px", fontSize: 10, color: "#a8e6a3" }}>{history.length}</span>}</button>
          )}
          <div style={{ flex: 1 }} />
          {/* Quick crop buttons */}
          <div style={{ fontSize: 10, color: "#2d5a37", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4, marginLeft: 4 }}>Quick Crops</div>
          {CROPS.slice(0, 6).map((c, i) => (
            <button key={i} onClick={() => setInput(cropPrompt(c))} style={{ padding: "7px 12px", background: "transparent", border: "1px solid #0d2b14", borderRadius: 8, color: "#4a7a4e", cursor: "pointer", fontSize: 12, textAlign: "left", display: "flex", alignItems: "center", gap: 6, transition: "all 0.2s" }}>
              {c.e} {c[lang]}
            </button>
          ))}
          <div style={{ marginTop: 8, padding: "10px 12px", background: "#0a1f0d", borderRadius: 10, border: "1px solid #0d2b14" }}>
            {user ? (
              <div>
                <div style={{ fontSize: 12, color: "#5a8c5e" }}>{user.guest ? "👤 Guest" : `👤 ${user.name}`}</div>
                {user.guest && <button onClick={() => setView("auth")} style={{ fontSize: 10, color: "#7dc47e", background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 4, textDecoration: "underline" }}>Sign in to save history</button>}
              </div>
            ) : null}
          </div>
        </div>

        {sidebarOpen && (
          <>
            <button className="mobile-sidebar-backdrop" type="button" aria-label="Close chat menu" onClick={() => setSidebarOpen(false)} />
            <aside className="mobile-sidebar sidebar" aria-label="Chat menu">
              <div className="mobile-sidebar-heading">
                <span>Quick actions</span>
                <button type="button" aria-label="Close chat menu" onClick={() => setSidebarOpen(false)}>×</button>
              </div>
              <button className="mobile-sidebar-action" onClick={() => { setMessages([]); setSidebarOpen(false); }}>➕ {t.newChat}</button>
              {user && !user.guest && <button className="mobile-sidebar-action" onClick={() => { setView("history"); setSidebarOpen(false); }}>📋 {t.history}</button>}
              <div className="mobile-sidebar-label">Quick crops</div>
              <div className="mobile-crop-list">
                {CROPS.slice(0, 6).map((c, i) => (
                  <button key={i} onClick={() => { setInput(cropPrompt(c)); setSidebarOpen(false); }}>{c.e} {c[lang]}</button>
                ))}
              </div>
              {user?.guest && <button className="mobile-sidebar-link" onClick={() => { setView("auth"); setSidebarOpen(false); }}>Sign in to save history</button>}
              {user && <button className="mobile-sidebar-action" onClick={handleLogout}>🚪 {t.logout}</button>}
            </aside>
          </>
        )}

        {/* Main Chat */}
        <div className="chat-main" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Chat header */}
          <div className="chat-header" style={{ background: "#080f09", borderBottom: "1px solid #0d2b14", padding: "10px 16px", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#2d7a35,#1a5e24)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🤖</div>
            <div>
              <div style={{ fontFamily: "'Yatra One', cursive", fontSize: 15, color: "#7dc47e" }}>{t.appName}</div>
              <div style={{ fontSize: 10, color: "#2d5a37", display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 6, height: 6, background: "#4ade80", borderRadius: "50%", display: "inline-block", animation: "pulse 2s infinite" }} />
                Online · Local Crop Checker
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages" style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: 16 }}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            {dragging && (
              <div style={{ position: "absolute", inset: 0, background: "#0d2b1480", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, borderRadius: 10, border: "2px dashed #7dc47e", backdropFilter: "blur(4px)" }}>
                <div style={{ textAlign: "center", color: "#7dc47e" }}>
                  <div style={{ fontSize: 48 }}>📸</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>Drop your leaf photo here</div>
                </div>
              </div>
            )}

            {messages.map(msg => (
              <div key={msg.id} className="msg-in" style={{ display: "flex", justifyContent: msg.role === "bot" ? "flex-start" : "flex-end", gap: 8, alignItems: "flex-end" }}>
                {msg.role === "bot" && <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,#2d7a35,#1a5e24)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0, marginBottom: 18 }}>🤖</div>}
                <div className="message-content" style={{ maxWidth: "82%" }}>
                  <div style={msg.role === "bot" ? { background: "#0a1f0d", border: "1px solid #1a3d1e", borderRadius: "16px 16px 16px 4px", padding: "12px 16px", fontSize: 13, lineHeight: 1.7, color: "#d4ecd4" } : { background: "linear-gradient(135deg,#1a5e24,#12471a)", borderRadius: "16px 16px 4px 16px", padding: "12px 16px", fontSize: 13, lineHeight: 1.7, color: "#e8f5e9" }}>
                    {msg.image && <img src={msg.image} alt="uploaded" style={{ width: "100%", maxWidth: 220, borderRadius: 10, marginBottom: 8, display: "block", border: "1px solid #2d5a37" }} />}
                    {msg.structured ? <StructuredReport d={msg.structured} /> : <div style={{ whiteSpace: "pre-wrap" }}>{msg.text}</div>}
                  </div>
                  <div style={{ fontSize: 10, color: "#2d5a37", marginTop: 4, paddingLeft: msg.role === "user" ? 0 : 4, textAlign: msg.role === "user" ? "right" : "left" }}>{msg.time}</div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="msg-in" style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,#2d7a35,#1a5e24)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🤖</div>
                <div>
                  <div style={{ background: "#0a1f0d", border: "1px solid #1a3d1e", borderRadius: "16px 16px 16px 4px", padding: "14px 18px", display: "flex", gap: 5, alignItems: "center" }}>
                    <span className="dot1" style={{ width: 8, height: 8, borderRadius: "50%", background: "#7dc47e", display: "inline-block" }} />
                    <span className="dot2" style={{ width: 8, height: 8, borderRadius: "50%", background: "#7dc47e", display: "inline-block" }} />
                    <span className="dot3" style={{ width: 8, height: 8, borderRadius: "50%", background: "#7dc47e", display: "inline-block" }} />
                    <span style={{ fontSize: 11, color: "#4a7a4e", marginLeft: 8 }}>{t.analyzing}</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Image Preview */}
          {imgPreview && (
            <div className="image-preview" style={{ padding: "8px 16px", background: "#080f09", borderTop: "1px solid #0d2b14", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ position: "relative" }}>
                <img src={imgPreview} alt="" style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 10, border: "2px solid #2d7a35" }} />
                <button onClick={() => { setImgPreview(null); setImgB64(null); }} style={{ position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: "50%", background: "#3d0000", border: "none", color: "#ff6b6b", cursor: "pointer", fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
              </div>
              <span style={{ fontSize: 12, color: "#5a8c5e" }}>📸 Image ready — click Send to analyze</span>
            </div>
          )}

          {/* Input Row */}
          <div className="chat-composer" style={{ background: "#050d07", borderTop: "1px solid #0d2b14", padding: "12px 16px" }}>
            <div className="composer-row" style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              {/* Upload button */}
              <button className="upload-btn" onClick={() => fileRef.current.click()} title={t.uploadPhoto} style={{ width: 44, height: 44, borderRadius: 12, background: "#0a1f0d", border: "1px solid #1a3d1e", color: "#6aaa6e", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0, transition: "all 0.2s" }}>
                📷
              </button>
              <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={handleFileInput} />

              {/* Text input */}
              <textarea className="chat-input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey} placeholder={t.placeholder} rows={1} style={{ flex: 1, background: "#0a1f0d", border: "1px solid #1a3d1e", borderRadius: 14, padding: "11px 16px", color: "#e8f5e9", fontSize: 14, resize: "none", minHeight: 44, maxHeight: 120, fontFamily: "'Poppins', sans-serif", lineHeight: 1.5, transition: "border-color 0.2s" }} />

              {/* Send button */}
              <button className="send-btn" onClick={sendMessage} disabled={loading} style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#2d7a35,#1a5e24)", border: "none", color: "#c8f0c8", cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0, opacity: loading ? 0.6 : 1, transition: "all 0.2s" }}>
                {loading ? <span style={{ width: 18, height: 18, border: "2px solid #c8f0c8", borderTopColor: "transparent", borderRadius: "50%", display: "block", animation: "spin 0.8s linear infinite" }} /> : "➤"}
              </button>
            </div>
            <div className="chat-helper" style={{ fontSize: 10, color: "#1e3d22", textAlign: "center", marginTop: 8 }}>
              📸 Compare a leaf photo with local model classes · 💬 Ask common crop-care questions · Drag & drop images supported
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

