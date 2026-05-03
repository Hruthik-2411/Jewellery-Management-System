const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.33" x 7.5" matches template

// ── Theme Colors (Amrita template) ───────────────────────────────────────────
const CRIMSON   = "9B1B30";   // deep crimson — main brand
const DARK_RED  = "6B0F1A";   // darker shade
const GOLD      = "C9A84C";   // jewellery gold accent
const WHITE     = "FFFFFF";
const OFF_WHITE = "F9F4F0";
const TEXT_DARK = "1A1208";
const TEXT_MID  = "5C3D1E";
const TEXT_GRAY = "666666";
const LIGHT_BG  = "FDF8F2";

// ── Helper: add Amrita-style footer ──────────────────────────────────────────
function addFooter(slide, slideNum) {
  // Bottom crimson bar
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 7.18, w: 13.33, h: 0.32,
    fill: { color: CRIMSON }, line: { color: CRIMSON }
  });
  // Slide number
  slide.addText(String(slideNum), {
    x: 0.05, y: 7.18, w: 0.5, h: 0.32,
    fontSize: 11, color: WHITE, bold: true, align: "center", valign: "middle", margin: 0
  });
  // College name right
  slide.addText("Sri Palivela Jewellery Management System", {
    x: 3, y: 7.18, w: 7.5, h: 0.32,
    fontSize: 10, color: WHITE, align: "center", valign: "middle", margin: 0
  });
  // AMRITA right
  slide.addText("⊕ AMRITA", {
    x: 10.5, y: 7.18, w: 2.7, h: 0.32,
    fontSize: 11, color: WHITE, bold: true, align: "center", valign: "middle", margin: 0
  });
}

// ── Helper: section title style ───────────────────────────────────────────────
function addSlideTitle(slide, title) {
  slide.addText(title, {
    x: 0.62, y: 0.28, w: 12.1, h: 0.55,
    fontSize: 24, fontFace: "Cambria", bold: true,
    color: CRIMSON, align: "left", valign: "middle", margin: 0
  });
  // Subtle gold line below title
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.62, y: 0.85, w: 12.1, h: 0.04,
    fill: { color: GOLD }, line: { color: GOLD }
  });
}

// ── Helper: content card ──────────────────────────────────────────────────────
function addCard(slide, x, y, w, h, title, body, accentColor) {
  accentColor = accentColor || CRIMSON;
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h,
    fill: { color: WHITE },
    line: { color: "E8D8C8", width: 1 },
    shadow: { type: "outer", color: "000000", blur: 5, offset: 2, angle: 135, opacity: 0.08 }
  });
  // Left accent bar
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: 0.06, h,
    fill: { color: accentColor }, line: { color: accentColor }
  });
  if (title) {
    slide.addText(title, {
      x: x + 0.14, y: y + 0.1, w: w - 0.2, h: 0.32,
      fontSize: 13, fontFace: "Cambria", bold: true,
      color: accentColor, margin: 0
    });
  }
  if (body) {
    slide.addText(body, {
      x: x + 0.14, y: y + (title ? 0.42 : 0.1), w: w - 0.22, h: h - (title ? 0.55 : 0.2),
      fontSize: 12, fontFace: "Calibri", color: TEXT_DARK,
      valign: "top", margin: 0, wrap: true
    });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 1 — Title / Cover
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: DARK_RED };

  // Dark overlay shapes for depth
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.33, h: 7.5,
    fill: { color: "3D0A10", transparency: 30 }, line: { color: "3D0A10", transparency: 30 }
  });

  // Gold accent top bar
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.33, h: 0.18,
    fill: { color: GOLD }, line: { color: GOLD }
  });
  // Gold accent bottom bar
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 7.32, w: 13.33, h: 0.18,
    fill: { color: GOLD }, line: { color: GOLD }
  });

  // Left decorative column
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0.18, w: 0.12, h: 7.14,
    fill: { color: GOLD, transparency: 40 }, line: { color: GOLD, transparency: 40 }
  });

  // College logo text top-right
  s.addText("⊕ AMRITA", {
    x: 9.5, y: 0.25, w: 3.6, h: 0.4,
    fontSize: 15, color: GOLD, bold: true, align: "right", margin: 0
  });
  s.addText("VISHWA VIDYAPEETHAM", {
    x: 9.5, y: 0.58, w: 3.6, h: 0.25,
    fontSize: 9, color: "E8C97A", align: "right", margin: 0, charSpacing: 2
  });

  // Department
  s.addText("Department of Computer Science & Engineering", {
    x: 0.5, y: 1.1, w: 9, h: 0.35,
    fontSize: 13, color: "E8C97A", italic: true, margin: 0
  });

  // Main project title
  s.addText("Sri Palivela Jewellery\nManagement System", {
    x: 0.5, y: 1.65, w: 9.5, h: 1.9,
    fontSize: 42, fontFace: "Cambria", bold: true,
    color: WHITE, align: "left", valign: "middle", margin: 0
  });

  // Gold divider
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.5, y: 3.65, w: 5, h: 0.06,
    fill: { color: GOLD }, line: { color: GOLD }
  });

  // Subtitle
  s.addText("An AI-Powered MERN Stack Full-Stack Application\nfor Jewellery Shop Management & Billing", {
    x: 0.5, y: 3.85, w: 9.5, h: 0.85,
    fontSize: 16, color: "E8D0A0", italic: true, margin: 0
  });

  // Tech badges row
  const badges = ["MongoDB", "Express.js", "React.js", "Node.js", "JWT Auth", "Groq AI"];
  badges.forEach((b, i) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.5 + i * 2.0, y: 4.9, w: 1.82, h: 0.38,
      fill: { color: GOLD, transparency: 70 },
      line: { color: GOLD, width: 1 }, rectRadius: 0.05
    });
    s.addText(b, {
      x: 0.5 + i * 2.0, y: 4.9, w: 1.82, h: 0.38,
      fontSize: 11, color: WHITE, bold: true, align: "center", valign: "middle", margin: 0
    });
  });

  // Presented by
  s.addText("Presented by:", {
    x: 0.5, y: 5.55, w: 3, h: 0.28,
    fontSize: 12, color: "E8C97A", margin: 0
  });
  s.addText("Hruthik  |  B.Tech Computer Science", {
    x: 0.5, y: 5.82, w: 7, h: 0.35,
    fontSize: 15, color: WHITE, bold: true, margin: 0
  });
  s.addText("Academic Year: 2025–2026", {
    x: 0.5, y: 6.22, w: 5, h: 0.28,
    fontSize: 12, color: "CCBBAA", margin: 0
  });

  // Right side decorative jewellery motif
  s.addShape(pres.shapes.OVAL, {
    x: 10.2, y: 2.0, w: 2.7, h: 2.7,
    fill: { color: GOLD, transparency: 85 },
    line: { color: GOLD, width: 1.5 }
  });
  s.addShape(pres.shapes.OVAL, {
    x: 10.55, y: 2.35, w: 2.0, h: 2.0,
    fill: { color: GOLD, transparency: 75 },
    line: { color: GOLD, width: 1 }
  });
  s.addText("💎", {
    x: 10.6, y: 2.55, w: 1.9, h: 1.6,
    fontSize: 48, align: "center", valign: "middle", margin: 0
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 2 — Outline
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Outline");

  const items = [
    { num: "01", text: "Introduction", sub: "Background & motivation" },
    { num: "02", text: "Problem & Objective", sub: "What problem are we solving?" },
    { num: "03", text: "Proposed Solution", sub: "Our approach & key innovation" },
    { num: "04", text: "Tech Stack", sub: "MERN + AI tools used" },
    { num: "05", text: "System Architecture", sub: "Design & data flow" },
    { num: "06", text: "Implementation Details", sub: "Key features & screenshots" },
    { num: "07", text: "Evaluation & Analysis", sub: "Results & comparison" },
    { num: "08", text: "Conclusion & Future Scope", sub: "Summary & next steps" },
  ];

  items.forEach((item, i) => {
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    const x = 0.62 + col * 6.3;
    const y = 1.1 + row * 1.35;

    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 5.9, h: 1.18,
      fill: { color: i % 2 === 0 ? LIGHT_BG : WHITE },
      line: { color: "E0D0C0", width: 1 },
      shadow: { type: "outer", color: "000000", blur: 4, offset: 1, angle: 135, opacity: 0.07 }
    });
    // Number badge
    s.addShape(pres.shapes.RECTANGLE, {
      x: x + 0.08, y: y + 0.09, w: 0.52, h: 0.52,
      fill: { color: CRIMSON }, line: { color: CRIMSON }
    });
    s.addText(item.num, {
      x: x + 0.08, y: y + 0.09, w: 0.52, h: 0.52,
      fontSize: 14, color: WHITE, bold: true, align: "center", valign: "middle", margin: 0
    });
    s.addText(item.text, {
      x: x + 0.7, y: y + 0.1, w: 5.1, h: 0.38,
      fontSize: 14, fontFace: "Cambria", bold: true, color: TEXT_DARK, margin: 0
    });
    s.addText(item.sub, {
      x: x + 0.7, y: y + 0.5, w: 5.1, h: 0.28,
      fontSize: 11, color: TEXT_GRAY, italic: true, margin: 0
    });
  });

  addFooter(s, 2);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 3 — Introduction
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Introduction");

  // Left column - background text
  s.addText("Background", {
    x: 0.62, y: 1.05, w: 5.8, h: 0.35,
    fontSize: 16, fontFace: "Cambria", bold: true, color: CRIMSON, margin: 0
  });

  const introText = [
    { text: "Sri Palivela Jewellery is a traditional family-run jewellery shop in Andhra Pradesh, India — serving customers in gold and silver ornaments for over two decades.", options: { breakLine: true, paraSpaceAfter: 8 } },
    { text: "The shop operates entirely on manual paper-based processes: handwritten order books, manual billing calculations, and no digital customer records.", options: { breakLine: true, paraSpaceAfter: 8 } },
    { text: "With growing customer demand and increasing complexity, the owner needed a modern digital solution that even non-technical staff could operate easily.", options: {} },
  ];

  s.addText(introText, {
    x: 0.62, y: 1.45, w: 5.8, h: 2.4,
    fontSize: 13, fontFace: "Calibri", color: TEXT_DARK,
    valign: "top", margin: 0, wrap: true
  });

  // Stats row
  const stats = [
    { val: "10+", label: "Years Manual\nRecord Keeping" },
    { val: "50+", label: "Daily Customer\nTransactions" },
    { val: "3", label: "Staff Members\nTo Manage" },
  ];
  stats.forEach((st, i) => {
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.62 + i * 2.0, y: 4.0, w: 1.82, h: 1.3,
      fill: { color: CRIMSON }, line: { color: CRIMSON }
    });
    s.addText(st.val, {
      x: 0.62 + i * 2.0, y: 4.05, w: 1.82, h: 0.55,
      fontSize: 28, color: GOLD, bold: true, align: "center", valign: "middle", margin: 0
    });
    s.addText(st.label, {
      x: 0.62 + i * 2.0, y: 4.6, w: 1.82, h: 0.65,
      fontSize: 10, color: WHITE, align: "center", valign: "middle", margin: 0
    });
  });

  // Right column - project overview card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.8, y: 1.0, w: 6.1, h: 5.7,
    fill: { color: LIGHT_BG }, line: { color: "E0C8A0", width: 1 }
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.8, y: 1.0, w: 6.1, h: 0.5,
    fill: { color: CRIMSON }, line: { color: CRIMSON }
  });
  s.addText("About This Project", {
    x: 6.88, y: 1.0, w: 5.9, h: 0.5,
    fontSize: 14, color: WHITE, bold: true, fontFace: "Cambria",
    valign: "middle", margin: 0
  });

  const features = [
    "🏪  Full-stack MERN web application for a real jewellery shop",
    "📲  WhatsApp-based customer ordering via Twilio API",
    "🤖  AI-powered order parsing using Groq Llama 3",
    "💰  Automated billing with GST & making charge calculation",
    "📊  Owner dashboard with analytics & profit tracking",
    "🔐  Role-based access: Owner vs Staff with JWT authentication",
    "📦  Complete inventory management with image upload",
    "🌐  Bilingual support: English & Telugu",
  ];
  s.addText(features.map((f, i) => ({
    text: f,
    options: { breakLine: i < features.length - 1, paraSpaceAfter: 4 }
  })), {
    x: 6.9, y: 1.6, w: 5.85, h: 4.9,
    fontSize: 12, fontFace: "Calibri", color: TEXT_DARK,
    valign: "top", margin: 0
  });

  addFooter(s, 3);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 4 — Problem & Objective
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Problem & Objective");

  // Problem statement left
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.62, y: 1.05, w: 5.9, h: 0.45,
    fill: { color: CRIMSON }, line: { color: CRIMSON }
  });
  s.addText("❌  Problem Statement", {
    x: 0.68, y: 1.05, w: 5.78, h: 0.45,
    fontSize: 15, color: WHITE, bold: true, fontFace: "Cambria",
    valign: "middle", margin: 0
  });

  const problems = [
    "Manual paper-based billing — time-consuming and error-prone",
    "No digital customer records — owners can't track purchase history",
    "No real-time stock tracking — items go out of stock without notice",
    "Gold/silver rate must be entered manually every day per bill",
    "Customer pre-orders via phone are unorganized and often lost",
    "Staff cannot access inventory info without disturbing the owner",
    "No profit/loss visibility — all calculations done manually at month end",
  ];
  s.addText(problems.map((p, i) => ({
    text: p,
    options: { bullet: true, breakLine: i < problems.length - 1, paraSpaceAfter: 5 }
  })), {
    x: 0.62, y: 1.58, w: 5.9, h: 3.7,
    fontSize: 12, fontFace: "Calibri", color: TEXT_DARK,
    valign: "top", margin: 0.1
  });

  // Objectives right
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.9, y: 1.05, w: 6.0, h: 0.45,
    fill: { color: GOLD }, line: { color: GOLD }
  });
  s.addText("✅  Objectives", {
    x: 6.96, y: 1.05, w: 5.88, h: 0.45,
    fontSize: 15, color: TEXT_DARK, bold: true, fontFace: "Cambria",
    valign: "middle", margin: 0
  });

  const objectives = [
    "Build a complete digital billing system with auto-calculation",
    "Enable WhatsApp-based customer pre-ordering with AI parsing",
    "Implement real-time inventory tracking with low-stock alerts",
    "Create daily gold/silver rate setting from a single dashboard",
    "Provide owner-only profit analytics & expense tracking",
    "Design role-based access so staff and owner have different views",
    "Deploy hybrid: local for speed + cloud relay for WhatsApp",
  ];
  s.addText(objectives.map((o, i) => ({
    text: o,
    options: { bullet: true, breakLine: i < objectives.length - 1, paraSpaceAfter: 5 }
  })), {
    x: 6.9, y: 1.58, w: 6.0, h: 3.7,
    fontSize: 12, fontFace: "Calibri", color: TEXT_DARK,
    valign: "top", margin: 0.1
  });

  // Bottom banner
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.62, y: 5.5, w: 12.28, h: 1.3,
    fill: { color: LIGHT_BG }, line: { color: "E0C8A0", width: 1 }
  });
  s.addText("Core Challenge:", {
    x: 0.82, y: 5.6, w: 2.5, h: 0.35,
    fontSize: 13, color: CRIMSON, bold: true, margin: 0
  });
  s.addText("How can a non-technical jewellery shop owner replace paper-based operations with a simple, reliable digital system — without requiring any technical expertise to use daily?", {
    x: 0.82, y: 5.95, w: 12.0, h: 0.75,
    fontSize: 12, color: TEXT_DARK, italic: true, margin: 0
  });

  addFooter(s, 4);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 5 — Proposed Solution Overview
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Proposed Solution Overview");

  // Central idea
  s.addShape(pres.shapes.RECTANGLE, {
    x: 2.5, y: 1.05, w: 8.33, h: 0.75,
    fill: { color: CRIMSON }, line: { color: CRIMSON }
  });
  s.addText("Key Idea: A hybrid local+cloud MERN system with AI-powered order parsing and WhatsApp integration", {
    x: 2.6, y: 1.05, w: 8.13, h: 0.75,
    fontSize: 13, color: WHITE, align: "center", valign: "middle", margin: 0
  });

  // 6 solution pillars
  const pillars = [
    { icon: "🤖", title: "AI Order Parsing", desc: "Customers WhatsApp their order in natural language. Groq Llama 3 parses it into structured data automatically — no manual entry needed." },
    { icon: "💰", title: "Smart Billing", desc: "Auto-calculates bill from weight × daily rate + making charges + GST. Supports old gold/silver exchange deductions." },
    { icon: "📦", title: "Inventory Control", desc: "Full product catalog with images, purity, weight range. Stock adjustments with +/- buttons. Low-stock alerts on dashboard." },
    { icon: "📊", title: "Owner Analytics", desc: "Today's revenue, profit, bills. Monthly summaries. Expense tracking. Net profit calculation — all visible only to the owner." },
    { icon: "🔐", title: "Role-Based Access", desc: "JWT authentication with Owner and Staff roles. Staff can bill and manage stock; Owner sees profit, cost prices, and can delete." },
    { icon: "🌐", title: "Bilingual UI", desc: "Full English and Telugu support across the dashboard. WhatsApp notifications sent in Telugu to local customers." },
  ];

  pillars.forEach((p, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.62 + col * 4.2;
    const y = 2.0 + row * 2.35;

    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.0, h: 2.15,
      fill: { color: row === 0 ? LIGHT_BG : WHITE },
      line: { color: "DDD0C0", width: 1 },
      shadow: { type: "outer", color: "000000", blur: 5, offset: 2, angle: 135, opacity: 0.07 }
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.0, h: 0.06,
      fill: { color: CRIMSON }, line: { color: CRIMSON }
    });
    s.addText(p.icon, {
      x: x + 0.1, y: y + 0.12, w: 0.55, h: 0.55,
      fontSize: 22, align: "center", valign: "middle", margin: 0
    });
    s.addText(p.title, {
      x: x + 0.7, y: y + 0.12, w: 3.2, h: 0.42,
      fontSize: 13, fontFace: "Cambria", bold: true, color: CRIMSON, margin: 0
    });
    s.addText(p.desc, {
      x: x + 0.1, y: y + 0.62, w: 3.8, h: 1.45,
      fontSize: 11, fontFace: "Calibri", color: TEXT_DARK, valign: "top", margin: 0, wrap: true
    });
  });

  addFooter(s, 5);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 6 — Tech Stack
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Tech Stack & Associated Software");

  const stack = [
    { layer: "Frontend", color: "1565C0", items: [
      { name: "React 18", role: "UI framework — component-based dashboard" },
      { name: "React Router v6", role: "Client-side routing between pages" },
      { name: "Axios", role: "HTTP client for API calls" },
      { name: "Recharts", role: "Analytics charts & graphs" },
      { name: "React Icons", role: "Icon library (Font Awesome)" },
    ]},
    { layer: "Backend", color: "1B5E20", items: [
      { name: "Node.js", role: "JavaScript runtime environment" },
      { name: "Express.js", role: "REST API framework & routing" },
      { name: "JWT + bcrypt", role: "Authentication & password hashing" },
      { name: "Multer", role: "Multipart file upload (product images)" },
      { name: "Mongoose", role: "MongoDB ODM — schema & queries" },
    ]},
    { layer: "Database & AI", color: "4A148C", items: [
      { name: "MongoDB (Neon)", role: "Cloud-hosted NoSQL database" },
      { name: "Groq Llama 3", role: "AI model for order & description parsing" },
      { name: "Twilio WhatsApp", role: "WhatsApp Sandbox API for customer orders" },
      { name: "Cloudinary / Local", role: "Product image storage" },
      { name: "Railway", role: "Cloud relay for WhatsApp webhook" },
    ]},
  ];

  stack.forEach((layer, i) => {
    const x = 0.62 + i * 4.2;
    s.addShape(pres.shapes.RECTANGLE, {
      x, y: 1.05, w: 4.0, h: 0.45,
      fill: { color: layer.color }, line: { color: layer.color }
    });
    s.addText(layer.layer, {
      x, y: 1.05, w: 4.0, h: 0.45,
      fontSize: 15, color: WHITE, bold: true, fontFace: "Cambria",
      align: "center", valign: "middle", margin: 0
    });

    layer.items.forEach((item, j) => {
      const y = 1.6 + j * 1.0;
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w: 4.0, h: 0.9,
        fill: { color: j % 2 === 0 ? LIGHT_BG : WHITE },
        line: { color: "DDD0C0", width: 1 }
      });
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w: 0.06, h: 0.9,
        fill: { color: layer.color }, line: { color: layer.color }
      });
      s.addText(item.name, {
        x: x + 0.14, y: y + 0.06, w: 3.8, h: 0.3,
        fontSize: 13, bold: true, color: TEXT_DARK, fontFace: "Calibri", margin: 0
      });
      s.addText(item.role, {
        x: x + 0.14, y: y + 0.38, w: 3.8, h: 0.45,
        fontSize: 11, color: TEXT_GRAY, margin: 0, wrap: true
      });
    });
  });

  addFooter(s, 6);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 7 — System Architecture (1 of 3)
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "System Architecture / Design  [1/3] — Overall Flow");

  // Architecture flow diagram
  const boxes = [
    { x: 0.4,  y: 2.2, w: 2.2, h: 0.8, label: "React\nDashboard", color: "1565C0", icon: "🖥️" },
    { x: 3.1,  y: 2.2, w: 2.2, h: 0.8, label: "Express.js\nAPI Server", color: CRIMSON, icon: "⚙️" },
    { x: 5.8,  y: 2.2, w: 2.2, h: 0.8, label: "MongoDB\nDatabase", color: "1B5E20", icon: "🗄️" },
    { x: 0.4,  y: 4.0, w: 2.2, h: 0.8, label: "Customer\nWhatsApp", color: "075E54", icon: "📲" },
    { x: 3.1,  y: 4.0, w: 2.2, h: 0.8, label: "Twilio\nWebhook", color: "4A148C", icon: "🔗" },
    { x: 5.8,  y: 4.0, w: 2.2, h: 0.8, label: "Groq AI\nLlama 3", color: "E65100", icon: "🤖" },
    { x: 8.5,  y: 3.1, w: 2.2, h: 0.8, label: "Railway\nCloud Relay", color: "37474F", icon: "☁️" },
    { x: 10.8, y: 3.1, w: 2.2, h: 0.8, label: "Shop\nLocal PC", color: "4E342E", icon: "🏪" },
  ];

  boxes.forEach(b => {
    s.addShape(pres.shapes.RECTANGLE, {
      x: b.x, y: b.y, w: b.w, h: b.h,
      fill: { color: b.color }, line: { color: b.color },
      shadow: { type: "outer", color: "000000", blur: 5, offset: 2, angle: 135, opacity: 0.2 }
    });
    s.addText(b.icon + "\n" + b.label, {
      x: b.x, y: b.y, w: b.w, h: b.h,
      fontSize: 11, color: WHITE, bold: true, align: "center", valign: "middle", margin: 0
    });
  });

  // Arrows
  const arrows = [
    // React ↔ Express
    { x1: 2.6, y1: 2.6, x2: 3.1, y2: 2.6 },
    // Express ↔ MongoDB
    { x1: 5.3, y1: 2.6, x2: 5.8, y2: 2.6 },
    // Customer → Twilio
    { x1: 2.6, y1: 4.4, x2: 3.1, y2: 4.4 },
    // Twilio → Groq
    { x1: 5.3, y1: 4.4, x2: 5.8, y2: 4.4 },
    // Twilio → Railway
    { x1: 4.2, y1: 4.0, x2: 8.5, y2: 3.5 },
    // Railway → Local PC
    { x1: 10.7, y1: 3.5, x2: 10.8, y2: 3.5 },
  ];

  arrows.forEach(a => {
    s.addShape(pres.shapes.LINE, {
      x: a.x1, y: a.y1, w: a.x2 - a.x1, h: 0,
      line: { color: GOLD, width: 2 }
    });
  });

  // Legend
  s.addText("Legend:", { x: 0.4, y: 5.3, w: 1.2, h: 0.3, fontSize: 11, bold: true, color: TEXT_DARK, margin: 0 });
  [
    { color: "1565C0", label: "Frontend" },
    { color: CRIMSON, label: "Backend API" },
    { color: "1B5E20", label: "Database" },
    { color: "E65100", label: "AI Service" },
  ].forEach((l, i) => {
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.4 + i * 3.0, y: 5.65, w: 0.3, h: 0.2,
      fill: { color: l.color }, line: { color: l.color }
    });
    s.addText(l.label, {
      x: 0.78 + i * 3.0, y: 5.6, w: 2.5, h: 0.3,
      fontSize: 11, color: TEXT_DARK, margin: 0
    });
  });

  // Request flow description
  s.addShape(pres.shapes.RECTANGLE, {
    x: 8.5, y: 1.1, w: 4.5, h: 1.8,
    fill: { color: LIGHT_BG }, line: { color: "E0C8A0", width: 1 }
  });
  s.addText("Request Flow:", {
    x: 8.6, y: 1.15, w: 4.3, h: 0.3,
    fontSize: 12, bold: true, color: CRIMSON, margin: 0
  });
  s.addText([
    { text: "1. React → HTTP Request with JWT token", options: { breakLine: true } },
    { text: "2. Express validates token → processes logic", options: { breakLine: true } },
    { text: "3. Mongoose query → MongoDB response", options: { breakLine: true } },
    { text: "4. JSON response → React re-renders UI", options: {} },
  ], {
    x: 8.6, y: 1.5, w: 4.3, h: 1.3,
    fontSize: 11, color: TEXT_DARK, valign: "top", margin: 0
  });

  addFooter(s, 7);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 8 — System Architecture (2 of 3) — DB Schema
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "System Architecture / Design  [2/3] — Database Schema");

  const schemas = [
    { name: "User", color: CRIMSON, fields: ["_id, name, email", "password (bcrypt hashed)", "role: owner | staff", "createdAt"] },
    { name: "Product", color: "1565C0", fields: ["name, category, metalType", "purity: 916/750/585/999/925", "weightFrom, weightTo (grams)", "stockCount, isVisible", "costPricePerGram (owner only)", "images: [{url, publicId}]"] },
    { name: "Sale (Bill)", color: "1B5E20", fields: ["customerName, customerPhone", "itemName, weight, ratePerGram", "makingCharges, stoneCharges", "actualSoldPrice, paymentMode", "oldGoldExchange, oldSilverExchange", "totalAmount, profit"] },
    { name: "DailyRate", color: "E65100", fields: ["goldRate (per gram)", "silverRate (per gram)", "date (auto: today)", "setBy: User ref"] },
    { name: "Order", color: "4A148C", fields: ["customerName, customerPhone", "items: [{name, qty, note}]", "rawMessage (WhatsApp text)", "status: pending/confirmed/done", "source: whatsapp | manual"] },
    { name: "Expense", color: "37474F", fields: ["title, amount, category", "date, notes", "createdBy: User ref"] },
  ];

  schemas.forEach((sc, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.5 + col * 4.25;
    const y = 1.1 + row * 2.85;

    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.05, h: 2.65,
      fill: { color: WHITE }, line: { color: "DDD0C0", width: 1 },
      shadow: { type: "outer", color: "000000", blur: 4, offset: 1, angle: 135, opacity: 0.08 }
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.05, h: 0.42,
      fill: { color: sc.color }, line: { color: sc.color }
    });
    s.addText(`📋 ${sc.name}`, {
      x: x + 0.1, y, w: 3.85, h: 0.42,
      fontSize: 14, color: WHITE, bold: true, fontFace: "Cambria",
      valign: "middle", margin: 0
    });
    s.addText(sc.fields.map((f, fi) => ({
      text: f,
      options: { bullet: true, breakLine: fi < sc.fields.length - 1, paraSpaceAfter: 3 }
    })), {
      x: x + 0.1, y: y + 0.5, w: 3.85, h: 2.05,
      fontSize: 11, fontFace: "Calibri", color: TEXT_DARK,
      valign: "top", margin: 0
    });
  });

  addFooter(s, 8);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 9 — System Architecture (3 of 3) — API Routes
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "System Architecture / Design  [3/3] — API Design");

  const routes = [
    { group: "Auth", color: CRIMSON, endpoints: ["POST /api/auth/register", "POST /api/auth/login", "GET  /api/auth/me"] },
    { group: "Products", color: "1565C0", endpoints: ["GET    /api/products", "POST   /api/products", "PUT    /api/products/:id", "PATCH  /api/products/:id/stock", "PATCH  /api/products/:id/toggle-visibility", "DELETE /api/products/:id"] },
    { group: "Sales/Bills", color: "1B5E20", endpoints: ["POST /api/sales", "GET  /api/sales", "GET  /api/sales/:id"] },
    { group: "Daily Rates", color: "E65100", endpoints: ["POST /api/daily-rates", "GET  /api/daily-rates/today"] },
    { group: "Orders", color: "4A148C", endpoints: ["GET    /api/orders", "POST   /api/orders", "PATCH  /api/orders/:id/status"] },
    { group: "Reports", color: "37474F", endpoints: ["GET /api/reports/dashboard", "GET /api/reports/analytics"] },
  ];

  routes.forEach((r, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.5 + col * 4.25;
    const y = 1.1 + row * 2.85;

    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.05, h: 2.65,
      fill: { color: WHITE }, line: { color: "DDD0C0", width: 1 },
      shadow: { type: "outer", color: "000000", blur: 4, offset: 1, angle: 135, opacity: 0.08 }
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.05, h: 0.42,
      fill: { color: r.color }, line: { color: r.color }
    });
    s.addText(`🔗 ${r.group}`, {
      x: x + 0.1, y, w: 3.85, h: 0.42,
      fontSize: 14, color: WHITE, bold: true, fontFace: "Cambria",
      valign: "middle", margin: 0
    });
    // Middleware label
    s.addText("protect + optionalProtect middleware", {
      x: x + 0.1, y: y + 0.46, w: 3.85, h: 0.28,
      fontSize: 9, color: TEXT_GRAY, italic: true, margin: 0
    });
    s.addText(r.endpoints.map((e, ei) => ({
      text: e,
      options: { breakLine: ei < r.endpoints.length - 1, paraSpaceAfter: 4 }
    })), {
      x: x + 0.1, y: y + 0.78, w: 3.85, h: 1.8,
      fontSize: 11, fontFace: "Consolas", color: "1A1208",
      valign: "top", margin: 0
    });
  });

  addFooter(s, 9);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 10 — Implementation Details (1 of 2) — Key Features
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Implementation Details  [1/2] — Key Features");

  const features = [
    {
      icon: "🔐", title: "JWT Authentication & Role System",
      desc: "Owner and Staff roles with bcrypt password hashing. optionalProtect middleware serves both admin and public routes. Staff hidden from cost prices; only owner can delete or see profit."
    },
    {
      icon: "🤖", title: "AI-Powered Features (Groq Llama 3)",
      desc: "WhatsApp order parsing: 'gold chain 8g' → structured {itemName, weight, metalType}. Also AI-generates bilingual product descriptions in English + Telugu from basic product info."
    },
    {
      icon: "💰", title: "Billing Engine",
      desc: "Auto-calculates: Base = weight × rate. GST = 3% of making charges. Supports old gold/silver exchange deductions. Owner sees profit margin; staff sees only final price."
    },
    {
      icon: "📦", title: "Inventory Management",
      desc: "Products with multi-image upload (Multer). visibility toggle hides products from customer website without deleting. Stock +/- buttons with optimistic UI update. Low-stock dashboard alerts."
    },
    {
      icon: "📲", title: "WhatsApp Order Flow",
      desc: "Twilio sandbox receives customer WhatsApp message → Railway cloud relay forwards to local server → Groq AI parses → order saved to MongoDB → owner sees it on dashboard."
    },
    {
      icon: "📊", title: "Owner Dashboard & Analytics",
      desc: "Today's rate banner with Set Rate modal. Daily stats: bills, revenue, profit. Monthly summary with net profit card. Overdue loans, scheme alerts, pending orders all in one view."
    },
  ];

  features.forEach((f, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.5 + col * 6.45;
    const y = 1.1 + row * 2.0;

    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 6.2, h: 1.85,
      fill: { color: LIGHT_BG }, line: { color: "DDD0C0", width: 1 },
      shadow: { type: "outer", color: "000000", blur: 4, offset: 1, angle: 135, opacity: 0.07 }
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 6.2, h: 0.06,
      fill: { color: CRIMSON }, line: { color: CRIMSON }
    });
    s.addText(f.icon, {
      x: x + 0.1, y: y + 0.1, w: 0.5, h: 0.45,
      fontSize: 20, align: "center", valign: "middle", margin: 0
    });
    s.addText(f.title, {
      x: x + 0.65, y: y + 0.1, w: 5.45, h: 0.42,
      fontSize: 13, fontFace: "Cambria", bold: true, color: CRIMSON, margin: 0
    });
    s.addText(f.desc, {
      x: x + 0.1, y: y + 0.6, w: 6.0, h: 1.17,
      fontSize: 11, fontFace: "Calibri", color: TEXT_DARK,
      valign: "top", margin: 0, wrap: true
    });
  });

  addFooter(s, 10);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 11 — Implementation Details (2 of 2) — Deployment & Startup
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Implementation Details  [2/2] — Deployment Architecture");

  // Hybrid deployment diagram
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.5, y: 1.1, w: 5.8, h: 4.0,
    fill: { color: LIGHT_BG }, line: { color: "E0C8A0", width: 1 }
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.5, y: 1.1, w: 5.8, h: 0.4,
    fill: { color: CRIMSON }, line: { color: CRIMSON }
  });
  s.addText("🏪  Shop Local Machine (Always Running)", {
    x: 0.55, y: 1.1, w: 5.7, h: 0.4,
    fontSize: 13, color: WHITE, bold: true, valign: "middle", margin: 0
  });

  const local = [
    "✅ React frontend (port 3000)",
    "✅ Express backend (port 5000)",
    "✅ MongoDB connection (Neon cloud DB)",
    "✅ All billing & inventory logic runs here",
    "✅ Double-click startup file (.bat) for owner",
    "✅ No internet needed for daily billing",
  ];
  s.addText(local.map((l, i) => ({
    text: l, options: { breakLine: i < local.length - 1, paraSpaceAfter: 6 }
  })), {
    x: 0.65, y: 1.6, w: 5.55, h: 3.35,
    fontSize: 13, color: TEXT_DARK, valign: "top", margin: 0
  });

  // Cloud section
  s.addShape(pres.shapes.RECTANGLE, {
    x: 7.0, y: 1.1, w: 5.8, h: 4.0,
    fill: { color: "EBF5FB" }, line: { color: "BBDEFB", width: 1 }
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 7.0, y: 1.1, w: 5.8, h: 0.4,
    fill: { color: "1565C0" }, line: { color: "1565C0" }
  });
  s.addText("☁️  Railway Cloud (Lightweight Relay)", {
    x: 7.05, y: 1.1, w: 5.7, h: 0.4,
    fontSize: 13, color: WHITE, bold: true, valign: "middle", margin: 0
  });

  const cloud = [
    "✅ Receives WhatsApp webhooks from Twilio",
    "✅ Forwards to shop's local machine via tunnel",
    "✅ Cost: under ₹500/month total",
    "✅ Only needed for WhatsApp orders",
    "✅ Does NOT store any data — pure relay",
    "✅ Auto-restarts if shop PC reconnects",
  ];
  s.addText(cloud.map((l, i) => ({
    text: l, options: { breakLine: i < cloud.length - 1, paraSpaceAfter: 6 }
  })), {
    x: 7.15, y: 1.6, w: 5.55, h: 3.35,
    fontSize: 13, color: TEXT_DARK, valign: "top", margin: 0
  });

  // Arrow between
  s.addShape(pres.shapes.LINE, {
    x: 6.3, y: 3.1, w: 0.7, h: 0,
    line: { color: GOLD, width: 2.5 }
  });
  s.addText("↔", {
    x: 6.15, y: 2.85, w: 0.7, h: 0.5,
    fontSize: 22, color: GOLD, align: "center", margin: 0
  });

  // Cost banner
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.5, y: 5.3, w: 12.3, h: 0.85,
    fill: { color: CRIMSON }, line: { color: CRIMSON }
  });
  s.addText("💡  Design Decision: Hybrid deployment keeps billing fast (local) while enabling WhatsApp orders (cloud) — total cost under ₹500/month, well within small shop budget.", {
    x: 0.7, y: 5.32, w: 11.9, h: 0.8,
    fontSize: 13, color: WHITE, valign: "middle", margin: 0
  });

  addFooter(s, 11);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 12 — Evaluation & Analysis
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Evaluation & Analysis");

  // Comparison table
  s.addText("Comparison with Manual/Existing Systems", {
    x: 0.5, y: 1.05, w: 8, h: 0.35,
    fontSize: 14, fontFace: "Cambria", bold: true, color: CRIMSON, margin: 0
  });

  const tableData = [
    [
      { text: "Feature", options: { bold: true, fill: { color: CRIMSON }, color: "FFFFFF" } },
      { text: "Manual System", options: { bold: true, fill: { color: CRIMSON }, color: "FFFFFF" } },
      { text: "Basic POS Software", options: { bold: true, fill: { color: CRIMSON }, color: "FFFFFF" } },
      { text: "Our System", options: { bold: true, fill: { color: CRIMSON }, color: "FFFFFF" } },
    ],
    ["Billing Calculation", "❌ Manual, error-prone", "✅ Auto-calculate", "✅ Auto + GST + Exchange"],
    ["WhatsApp Orders", "❌ Phone calls only", "❌ Not supported", "✅ AI-parsed WhatsApp"],
    ["Inventory Tracking", "❌ Paper register", "⚠️ Basic count", "✅ Images, purity, alerts"],
    ["Role-Based Access", "❌ No access control", "⚠️ Basic login", "✅ Owner/Staff with JWT"],
    ["Telugu Support", "✅ Native", "❌ English only", "✅ Full bilingual UI"],
    ["Profit Analytics", "❌ Manual end of month", "⚠️ Revenue only", "✅ Real-time profit/day"],
    ["Deployment Cost", "₹0", "₹2000+/month", "< ₹500/month"],
  ];

  s.addTable(tableData, {
    x: 0.5, y: 1.45, w: 12.3, h: 3.6,
    border: { pt: 1, color: "DDCCBB" },
    fontSize: 11, fontFace: "Calibri",
    rowH: 0.45,
    colW: [2.8, 2.5, 2.5, 2.8],
  });

  // Strengths & Limitations
  s.addText("Strengths", {
    x: 0.5, y: 5.2, w: 5.5, h: 0.3,
    fontSize: 13, bold: true, color: "1B5E20", margin: 0
  });
  s.addText([
    { text: "Real working deployment in an actual shop", options: { bullet: true, breakLine: true } },
    { text: "AI integration reduces manual data entry significantly", options: { bullet: true, breakLine: true } },
    { text: "Single startup file — non-technical owner can operate", options: { bullet: true } },
  ], {
    x: 0.5, y: 5.52, w: 5.9, h: 1.0,
    fontSize: 11, color: TEXT_DARK, valign: "top", margin: 0
  });

  s.addText("Limitations", {
    x: 6.8, y: 5.2, w: 5.5, h: 0.3,
    fontSize: 13, bold: true, color: CRIMSON, margin: 0
  });
  s.addText([
    { text: "WhatsApp Sandbox — requires customer registration", options: { bullet: true, breakLine: true } },
    { text: "No mobile app — optimized for desktop only currently", options: { bullet: true, breakLine: true } },
    { text: "AI parsing may fail for very ambiguous messages", options: { bullet: true } },
  ], {
    x: 6.8, y: 5.52, w: 6.0, h: 1.0,
    fontSize: 11, color: TEXT_DARK, valign: "top", margin: 0
  });

  addFooter(s, 12);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 13 — Challenges & Solutions
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Challenges & Solutions");

  const challenges = [
    {
      prob: "bcrypt incompatibility with Node version caused login to always fail",
      sol: "Downgraded to bcryptjs (pure JS) — compatible across all Node versions without native binaries"
    },
    {
      prob: "React 19 breaking changes — react-icons and several packages crashed on upgrade",
      sol: "Deliberately downgraded back to React 18 — stability over latest version"
    },
    {
      prob: "JWT decoded id was a string; MongoDB expected ObjectId — queries returned null",
      sol: "Used mongoose.Types.ObjectId() to cast the decoded string before querying"
    },
    {
      prob: "AI was reading 'Registration Name' label as actual customer name value",
      sol: "Rewrote the prompt to clearly separate labels from values in the parsing instruction"
    },
    {
      prob: "isVisible filter on admin route always returned visible products — hidden ones never showed",
      sol: "Added optionalProtect middleware + missing filter logic in getAllProducts controller"
    },
    {
      prob: "WhatsApp webhook couldn't reach local machine — Twilio needs public URL",
      sol: "Deployed lightweight relay on Railway; local server polls/receives forwarded messages"
    },
  ];

  challenges.forEach((c, i) => {
    const y = 1.1 + i * 1.0;
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.5, y, w: 12.3, h: 0.88,
      fill: { color: i % 2 === 0 ? LIGHT_BG : WHITE },
      line: { color: "DDD0C0", width: 1 }
    });
    // Problem side
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.5, y, w: 0.06, h: 0.88,
      fill: { color: CRIMSON }, line: { color: CRIMSON }
    });
    s.addText("⚠ " + c.prob, {
      x: 0.65, y: y + 0.04, w: 5.7, h: 0.8,
      fontSize: 11, color: "8B0000", valign: "top", margin: 0, wrap: true
    });
    // Arrow
    s.addText("→", {
      x: 6.45, y, w: 0.5, h: 0.88,
      fontSize: 18, color: GOLD, bold: true, align: "center", valign: "middle", margin: 0
    });
    // Solution side
    s.addText("✅ " + c.sol, {
      x: 7.0, y: y + 0.04, w: 5.7, h: 0.8,
      fontSize: 11, color: "1B5E20", valign: "top", margin: 0, wrap: true
    });
  });

  addFooter(s, 13);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 14 — Conclusion
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Conclusion");

  // Summary box
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.5, y: 1.1, w: 12.3, h: 1.05,
    fill: { color: CRIMSON }, line: { color: CRIMSON }
  });
  s.addText("Sri Palivela Jewellery Management System successfully replaces manual paper-based shop operations with a full-stack AI-powered digital solution — deployed in a real jewellery shop.", {
    x: 0.7, y: 1.15, w: 11.9, h: 0.95,
    fontSize: 14, color: WHITE, valign: "middle", margin: 0, italic: true
  });

  const points = [
    { icon: "✅", text: "Built a production-ready MERN stack application used in a real jewellery shop in Andhra Pradesh" },
    { icon: "🤖", text: "Integrated Groq Llama 3 AI for WhatsApp order parsing and bilingual product description generation" },
    { icon: "🔐", text: "Implemented secure JWT authentication with role-based access control (Owner vs Staff)" },
    { icon: "💰", text: "Automated billing engine handles GST, making charges, old gold/silver exchange, and profit calculation" },
    { icon: "📊", text: "Real-time dashboard gives the owner complete visibility into daily revenue, profit, stock, and alerts" },
    { icon: "🚀", text: "Hybrid deployment (local + Railway cloud relay) keeps costs under ₹500/month while enabling WhatsApp ordering" },
    { icon: "🎓", text: "Project demonstrates complete full-stack ownership: database design, backend API, frontend UI, and deployment" },
  ];

  points.forEach((p, i) => {
    const y = 2.35 + i * 0.7;
    s.addText(p.icon, {
      x: 0.5, y, w: 0.45, h: 0.6,
      fontSize: 16, align: "center", valign: "middle", margin: 0
    });
    s.addText(p.text, {
      x: 1.0, y: y + 0.05, w: 11.7, h: 0.55,
      fontSize: 13, fontFace: "Calibri", color: TEXT_DARK, valign: "middle", margin: 0
    });
  });

  addFooter(s, 14);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 15 — Future Scope
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addSlideTitle(s, "Future Scope");

  const future = [
    { icon: "📱", title: "Mobile App", desc: "Convert React dashboard to React Native for iOS/Android — allowing the owner to manage the shop from anywhere." },
    { icon: "💳", title: "UPI Payment Integration", desc: "Integrate Razorpay or PhonePe API to record and verify digital payments directly from the billing screen." },
    { icon: "🚚", title: "Home Delivery Module", desc: "Add delivery tracking for custom orders — assign delivery agents, track status, notify customers via WhatsApp." },
    { icon: "📸", title: "Camera-Based Stock Entry", desc: "Use computer vision (OCR) to scan handwritten stock chits and automatically add items to inventory." },
    { icon: "🌍", title: "Multi-Branch Support", desc: "Extend the system to support multiple shop branches under one owner account with branch-wise analytics." },
    { icon: "📈", title: "Gold Rate Auto-Fetch", desc: "Automatically fetch live 22KT gold rates from an API daily — eliminating the need to manually set rates each morning." },
  ];

  future.forEach((f, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.5 + col * 4.25;
    const y = 1.15 + row * 2.7;

    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.05, h: 2.5,
      fill: { color: WHITE }, line: { color: "DDD0C0", width: 1 },
      shadow: { type: "outer", color: "000000", blur: 5, offset: 2, angle: 135, opacity: 0.08 }
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.05, h: 0.06,
      fill: { color: GOLD }, line: { color: GOLD }
    });
    s.addShape(pres.shapes.OVAL, {
      x: x + 0.12, y: y + 0.15, w: 0.55, h: 0.55,
      fill: { color: LIGHT_BG }, line: { color: GOLD, width: 1 }
    });
    s.addText(f.icon, {
      x: x + 0.12, y: y + 0.15, w: 0.55, h: 0.55,
      fontSize: 18, align: "center", valign: "middle", margin: 0
    });
    s.addText(f.title, {
      x: x + 0.75, y: y + 0.18, w: 3.2, h: 0.42,
      fontSize: 14, fontFace: "Cambria", bold: true, color: CRIMSON, margin: 0
    });
    s.addText(f.desc, {
      x: x + 0.12, y: y + 0.8, w: 3.85, h: 1.6,
      fontSize: 12, fontFace: "Calibri", color: TEXT_DARK,
      valign: "top", margin: 0, wrap: true
    });
  });

  addFooter(s, 15);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SLIDE 16 — Thank You
// ═══════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: DARK_RED };

  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.33, h: 0.18,
    fill: { color: GOLD }, line: { color: GOLD }
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 7.32, w: 13.33, h: 0.18,
    fill: { color: GOLD }, line: { color: GOLD }
  });

  // Decorative circles
  s.addShape(pres.shapes.OVAL, {
    x: -0.5, y: -0.5, w: 3.5, h: 3.5,
    fill: { color: GOLD, transparency: 85 }, line: { color: GOLD, transparency: 60 }
  });
  s.addShape(pres.shapes.OVAL, {
    x: 10.8, y: 4.5, w: 3.5, h: 3.5,
    fill: { color: GOLD, transparency: 85 }, line: { color: GOLD, transparency: 60 }
  });

  s.addText("Thank You", {
    x: 1, y: 1.3, w: 11.33, h: 1.6,
    fontSize: 64, fontFace: "Cambria", bold: true,
    color: WHITE, align: "center", valign: "middle", margin: 0
  });

  s.addShape(pres.shapes.RECTANGLE, {
    x: 3.5, y: 3.2, w: 6.33, h: 0.06,
    fill: { color: GOLD }, line: { color: GOLD }
  });

  s.addText("Sri Palivela Jewellery Management System", {
    x: 1, y: 3.45, w: 11.33, h: 0.5,
    fontSize: 18, color: "E8C97A", align: "center", italic: true, margin: 0
  });

  s.addText("Questions & Discussion", {
    x: 1, y: 4.15, w: 11.33, h: 0.45,
    fontSize: 16, color: "DDBBAA", align: "center", margin: 0
  });

  s.addText("Presented by: Hruthik  |  B.Tech CSE  |  Amrita Vishwa Vidyapeetham", {
    x: 1, y: 5.5, w: 11.33, h: 0.38,
    fontSize: 14, color: "CCBBAA", align: "center", margin: 0
  });

  s.addText("⊕ AMRITA", {
    x: 1, y: 6.1, w: 11.33, h: 0.35,
    fontSize: 13, color: GOLD, bold: true, align: "center", margin: 0
  });
}

// ── Write File ────────────────────────────────────────────────────────────────
pres.writeFile({ fileName: "SriPalivela_JMS_Presentation.pptx" })
  .then(() => console.log("✅ PPT saved successfully"))
  .catch(err => { console.error("❌ Error:", err); process.exit(1); });