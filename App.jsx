import { useState, useEffect, useRef } from "react";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body {
    background: #020209;
    color: #e0e0ff;
    font-family: 'Rajdhani', sans-serif;
    cursor: none;
    overflow-x: hidden;
  }

  /* SCROLLBAR */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: #020209; }
  ::-webkit-scrollbar-thumb { background: #00fff7; border-radius: 10px; }

  /* GLITCH */
  .glitch {
    position: relative;
    font-family: 'Orbitron', monospace;
    font-weight: 900;
    font-size: clamp(2.5rem, 8vw, 6rem);
    color: #fff;
    text-shadow: 0 0 30px #00fff7, 0 0 60px #00fff766;
    letter-spacing: 4px;
    display: inline-block;
  }
  .glitch::before, .glitch::after {
    content: attr(data-text);
    position: absolute;
    top: 0; left: 0; width: 100%;
  }
  .glitch::before {
    display: none;
  }
  }
  .glitch::after {
    color: #00fff7;
    animation: glitch2 2.5s infinite;
    clip-path: polygon(0 60%, 100% 60%, 100% 80%, 0 80%);
    text-shadow: -2px 0 #00fff7;
  }
  @keyframes glitch1 {
    0%,100%{transform:translate(0)} 20%{transform:translate(-3px,1px)}
    40%{transform:translate(3px,-1px)} 60%{transform:translate(-2px,2px)} 80%{transform:translate(2px,-2px)}
  }
  @keyframes glitch2 {
    0%,100%{transform:translate(0)} 20%{transform:translate(3px,-1px)}
    40%{transform:translate(-3px,1px)} 60%{transform:translate(2px,-2px)} 80%{transform:translate(-2px,2px)}
  }

  @keyframes floatBlob {
    0%,100%{transform:translate(0,0) scale(1);}
    33%{transform:translate(40px,-30px) scale(1.1);}
    66%{transform:translate(-30px,20px) scale(0.95);}
  }

  @keyframes scanline {
    0%{top:-10%} 100%{top:110%}
  }

  @keyframes fadeUp {
    from{opacity:0;transform:translateY(50px);}
    to{opacity:1;transform:translateY(0);}
  }
  .reveal {
    opacity: 0;
    transform: translateY(50px);
    transition: opacity 0.8s ease, transform 0.8s ease;
  }
  .reveal.visible {
    opacity: 1;
    transform: translateY(0);
  }

  @keyframes blink {
    50%{border-color:transparent}
  }

  @keyframes pulse {
    0%,100%{box-shadow:0 0 0 0 rgba(0,255,247,0.4)}
    50%{box-shadow:0 0 0 16px rgba(0,255,247,0)}
  }

  @keyframes spin {
    from{transform:rotate(0deg)} to{transform:rotate(360deg)}
  }

  .neon-card {
    background: rgba(0,255,247,0.03);
    border: 1px solid rgba(0,255,247,0.15);
    border-radius: 16px;
    padding: 28px;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }
  .neon-card:hover {
    border-color: #00fff7;
    box-shadow: 0 0 30px rgba(0,255,247,0.2), inset 0 0 30px rgba(0,255,247,0.04);
    transform: translateY(-5px);
  }

  .nav-link {
    color: #666;
    text-decoration: none;
    font-family: 'Orbitron', monospace;
    font-size: 11px;
    letter-spacing: 2px;
    padding: 8px 16px;
    border-radius: 20px;
    transition: all 0.25s;
    border: 1px solid transparent;
  }
  .nav-link:hover, .nav-link.active {
    color: #00fff7;
    border-color: rgba(0,255,247,0.4);
    background: rgba(0,255,247,0.06);
  }

  .grid-bg {
    background-image:
      linear-gradient(rgba(0,255,247,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,255,247,0.025) 1px, transparent 1px);
    background-size: 60px 60px;
  }

  .gallery-item {
    border-radius: 14px;
    border: 1px solid rgba(0,255,247,0.12);
    overflow: hidden;
    transition: all 0.35s;
    cursor: pointer;
  }
  .gallery-item:hover {
    border-color: #ff00ea;
    box-shadow: 0 0 30px rgba(255,0,234,0.25);
    transform: scale(1.04) rotate(-1deg);
  }

  section { position: relative; z-index: 1; }

  .section-label {
    font-family: 'Orbitron', monospace;
    font-size: 11px;
    letter-spacing: 6px;
    margin-bottom: 16px;
    opacity: 0.8;
  }
  .section-title {
    font-family: 'Orbitron', monospace;
    font-size: clamp(2rem, 5vw, 3.5rem);
    font-weight: 900;
    margin-bottom: 48px;
    line-height: 1.1;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .divider {
    width: 100%;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(0,255,247,0.3), transparent);
    margin: 0 auto;
  }
`;

/* CURSOR */
function NeonCursor() {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [trail, setTrail] = useState([]);
  useEffect(() => {
    const move = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      setTrail(t => [...t.slice(-6), { x: e.clientX, y: e.clientY, id: Date.now() }]);
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return (
    <>
      {trail.map((p, i) => (
        <div key={p.id} style={{
          position: "fixed", left: p.x, top: p.y, width: 5, height: 5,
          borderRadius: "50%", background: "#00fff7",
          opacity: (i + 1) / trail.length * 0.35,
          transform: "translate(-50%,-50%)", pointerEvents: "none", zIndex: 9998,
        }} />
      ))}
      <div style={{
        position: "fixed", left: pos.x, top: pos.y,
        width: 18, height: 18, borderRadius: "50%",
        border: "2px solid #00fff7",
        boxShadow: "0 0 12px #00fff7, 0 0 30px rgba(0,255,247,0.3)",
        transform: "translate(-50%,-50%)", pointerEvents: "none",
        zIndex: 9999, mixBlendMode: "screen",
        background: "rgba(0,255,247,0.05)"
      }} />
    </>
  );
}

/* BLOBS */
function Blobs() {
  const blobs = [
    { color: "#00fff7", x: "5%", y: "10%", size: 500, delay: 0, dur: 10 },
    { color: "#ff00ea", x: "65%", y: "50%", size: 400, delay: 2, dur: 12 },
    { color: "#aaff00", x: "30%", y: "75%", size: 350, delay: 4, dur: 9 },
    { color: "#ff6f00", x: "80%", y: "5%", size: 300, delay: 1, dur: 14 },
  ];
  return (
    <>
      {blobs.map((b, i) => (
        <div key={i} style={{
          position: "fixed", left: b.x, top: b.y,
          width: b.size, height: b.size, borderRadius: "50%",
          background: b.color, filter: "blur(130px)",
          opacity: 0.055, pointerEvents: "none", zIndex: 0,
          animation: `floatBlob ${b.dur}s ease-in-out infinite`,
          animationDelay: `${b.delay}s`
        }} />
      ))}
    </>
  );
}

/* SCANLINE */
function Scanline() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 50, overflow: "hidden" }}>
      <div style={{
        position: "absolute", left: 0, width: "100%", height: 2,
        background: "linear-gradient(transparent, rgba(0,255,247,0.05), transparent)",
        animation: "scanline 7s linear infinite"
      }} />
    </div>
  );
}

/* NAVBAR */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const s = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", s);
    return () => window.removeEventListener("scroll", s);
  }, []);
  const scroll = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, width: "100%", zIndex: 100,
      display: "flex", justifyContent: "center",
      background: scrolled ? "rgba(2,2,9,0.92)" : "transparent",
      backdropFilter: scrolled ? "blur(16px)" : "none",
      borderBottom: scrolled ? "1px solid rgba(0,255,247,0.08)" : "none",
      padding: "14px 24px",
      transition: "all 0.4s"
    }}>
      <div style={{ display: "flex", gap: 4 }}>
        {["home","about","skills","hobbies","gallery"].map(id => (
          <button key={id} onClick={() => scroll(id)}
            className="nav-link"
            style={{
              background: "transparent", border: "1px solid transparent",
              cursor: "pointer", textTransform: "uppercase"
            }}>{id}</button>
        ))}
      </div>
    </nav>
  );
}

/* REVEAL HOOK */
function useReveal() {
  const ref = useRef();
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) e.target.classList.add("visible"); },
      { threshold: 0.15 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return ref;
}

/* HOME */
function HomeSection() {
  const [typed, setTyped] = useState("");
  const subtitle = "Web Developer · Athlete · Lifelong Learner";
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      setTyped(subtitle.slice(0, i + 1));
      i++;
      if (i >= subtitle.length) clearInterval(t);
    }, 55);
    return () => clearInterval(t);
  }, []);

  return (
    <section id="home" className="grid-bg" style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      textAlign: "center", padding: "80px 24px 40px"
    }}>
      {/* Rings */}
      <div style={{
        position: "absolute", width: 280, height: 280, borderRadius: "50%",
        border: "1px solid rgba(0,255,247,0.12)",
        animation: "pulse 3s infinite", pointerEvents: "none"
      }} />
      <div style={{
        position: "absolute", width: 480, height: 480, borderRadius: "50%",
        border: "1px solid rgba(0,255,247,0.05)",
        animation: "pulse 3s infinite 1.2s", pointerEvents: "none"
      }} />

      {/* Avatar */}
      <div style={{
        width: 120, height: 120, borderRadius: "50%",
        background: "linear-gradient(135deg, #00fff7, #ff00ea)",
        display: "flex", alignItems: "center", justifyContent: "center",
        margin: "0 auto 32px",
        boxShadow: "0 0 50px rgba(0,255,247,0.35), 0 0 100px rgba(255,0,234,0.15)",
        fontSize: 46, fontWeight: 900, color: "#020209",
        fontFamily: "'Orbitron', monospace",
        position: "relative", zIndex: 1,
        animation: "fadeUp 1s ease forwards"
      }}>H</div>

      <div style={{ position: "relative", zIndex: 1 }}>
        <p style={{
          fontFamily: "'Orbitron', monospace", fontSize: 11, letterSpacing: 7,
          color: "#00fff7", marginBottom: 16, opacity: 0.7,
          animation: "fadeUp 1s ease 0.2s both"
        }}>[ PORTFOLIO · 2026 ]</p>

        <h1 className="glitch" data-text="HARPI DZIL AQIEL"
          style={{ marginBottom: 28, animation: "fadeUp 1s ease 0.4s both" }}>
          HARPI DZIL AQIEL
        </h1>

        <p style={{
          fontFamily: "'Orbitron', monospace", fontSize: 12, letterSpacing: 3,
          color: "#777", minHeight: 22,
          borderRight: "2px solid #00fff7",
          display: "inline-block", paddingRight: 6,
          animation: "blink 0.8s step-end infinite",
          whiteSpace: "nowrap", overflow: "hidden",
          marginBottom: 52
        }}>{typed}</p>

        <br />
        <button onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
          style={{
            marginTop: 40, background: "transparent",
            border: "1px solid #00fff7", color: "#00fff7",
            padding: "14px 40px", borderRadius: 40,
            fontFamily: "'Orbitron', monospace", fontSize: 11,
            letterSpacing: 3, cursor: "pointer",
            boxShadow: "0 0 20px rgba(0,255,247,0.15)",
            transition: "all 0.3s",
            animation: "fadeUp 1s ease 0.8s both"
          }}
          onMouseEnter={e => {
            e.target.style.background = "rgba(0,255,247,0.1)";
            e.target.style.boxShadow = "0 0 40px rgba(0,255,247,0.35)";
          }}
          onMouseLeave={e => {
            e.target.style.background = "transparent";
            e.target.style.boxShadow = "0 0 20px rgba(0,255,247,0.15)";
          }}>
          ↓ EXPLORE
        </button>
      </div>
    </section>
  );
}

/* ABOUT */
function AboutSection() {
  const ref = useReveal();
  return (
    <>
      <div className="divider" />
      <section id="about" style={{ padding: "120px 24px", display: "flex", justifyContent: "center" }}>
        <div ref={ref} className="reveal" style={{ maxWidth: 780, width: "100%" }}>
          <p className="section-label" style={{ color: "#ff00ea" }}>[ 01 / ABOUT ME ]</p>
          <h2 className="section-title" style={{ backgroundImage: "linear-gradient(135deg, #fff 40%, #ff00ea)" }}>
            Halo,<br />saya Harpi.
          </h2>
          <div className="neon-card" style={{ marginBottom: 24 }}>
            <p style={{ fontSize: 18, lineHeight: 1.85, color: "#bbb" }}>
              Nama lengkap saya <span style={{ color: "#00fff7", fontWeight: 700 }}>Harpi Dzil Aqiel</span>.
              saya seorang web developer muda yang passionate dalam membangun pengalaman digital yang keren.
              saya percaya bahwa teknologi dan kreativitas bisa berpadu untuk menciptakan sesuatu yang luar biasa.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            {[
              { label: "Role", value: "Web Developer" },
              { label: "Passion", value: "Build & Create" },
              { label: "Status", value: "Available ✓" },
            ].map(item => (
              <div key={item.label} className="neon-card" style={{ textAlign: "center" }}>
                <div style={{ color: "#00fff7", fontSize: 10, letterSpacing: 3, fontFamily: "'Orbitron',monospace", marginBottom: 8 }}>{item.label}</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* SKILLS */
function SkillsSection() {
  const ref = useReveal();
  const [animate, setAnimate] = useState(false);
  const sectionRef = useRef();
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setAnimate(true); }, { threshold: 0.2 });
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  const skills = [
    { name: "HTML & CSS", level: 85, color: "#00fff7" },
    { name: "JavaScript", level: 75, color: "#ff00ea" },
    { name: "React", level: 65, color: "#aaff00" },
    { name: "UI Design", level: 70, color: "#ff6f00" },
    { name: "Responsive Web", level: 80, color: "#00fff7" },
  ];

  return (
    <>
      <div className="divider" />
      <section id="skills" ref={sectionRef} style={{ padding: "120px 24px", display: "flex", justifyContent: "center" }}>
        <div ref={ref} className="reveal" style={{ maxWidth: 780, width: "100%" }}>
          <p className="section-label" style={{ color: "#aaff00" }}>[ 02 / SKILLS ]</p>
          <h2 className="section-title" style={{ backgroundImage: "linear-gradient(135deg, #fff 40%, #aaff00)" }}>
            Keahlian<br />saya.
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {skills.map((s, i) => (
              <div key={s.name} className="neon-card">
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontFamily: "'Orbitron',monospace", fontSize: 12, letterSpacing: 2 }}>{s.name}</span>
                  <span style={{ color: s.color, fontFamily: "'Orbitron',monospace", fontSize: 12 }}>{s.level}%</span>
                </div>
                <div style={{ height: 5, background: "rgba(255,255,255,0.05)", borderRadius: 10, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", borderRadius: 10,
                    background: `linear-gradient(90deg, ${s.color}66, ${s.color})`,
                    boxShadow: `0 0 10px ${s.color}`,
                    width: animate ? `${s.level}%` : "0%",
                    transition: `width 1.4s cubic-bezier(0.4,0,0.2,1) ${i * 0.12}s`
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* HOBBIES */
function HobbiesSection() {
  const ref = useReveal();
  const hobbies = [
    { icon: "🏃", title: "Olahraga", desc: "Aktif berolahraga untuk menjaga tubuh fit dan pikiran jernih. Olahraga bukan cuma fisik, tapi juga mental.", color: "#ff00ea" },
    { icon: "📚", title: "Belajar", desc: "Selalu haus ilmu baru. Setiap hari adalah kesempatan untuk tumbuh dan jadi versi terbaik dari diri sendiri.", color: "#00fff7" },
    { icon: "💻", title: "Coding", desc: "Membangun sesuatu dari nol menggunakan kode adalah hal yang paling memuaskan. Setiap bug solved = level up!", color: "#aaff00" },
  ];
  return (
    <>
      <div className="divider" />
      <section id="hobbies" style={{ padding: "120px 24px", display: "flex", justifyContent: "center" }}>
        <div ref={ref} className="reveal" style={{ maxWidth: 900, width: "100%" }}>
          <p className="section-label" style={{ color: "#ff00ea" }}>[ 03 / HOBBIES ]</p>
          <h2 className="section-title" style={{ backgroundImage: "linear-gradient(135deg, #fff 40%, #ff00ea)" }}>
            Hal yang<br />saya Suka.
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 20 }}>
            {hobbies.map((h, i) => (
              <div key={h.title} className="neon-card" style={{ textAlign: "center", transitionDelay: `${i * 0.1}s` }}>
                <div style={{ fontSize: 52, marginBottom: 18, filter: `drop-shadow(0 0 18px ${h.color})` }}>{h.icon}</div>
                <h3 style={{ fontFamily: "'Orbitron',monospace", fontSize: 15, color: h.color, marginBottom: 12, letterSpacing: 2 }}>{h.title}</h3>
                <p style={{ color: "#888", lineHeight: 1.75, fontSize: 15 }}>{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* GALLERY */
function GallerySection() {
  const ref = useReveal();
  const items = [
    { color: "#00fff7" }, { color: "#ff00ea" }, { color: "#aaff00" },
    { color: "#ff6f00" }, { color: "#00fff7" }, { color: "#ff00ea" },
  ];
  return (
    <>
      <div className="divider" />
      <section id="gallery" style={{ padding: "120px 24px 160px", display: "flex", justifyContent: "center" }}>
        <div ref={ref} className="reveal" style={{ maxWidth: 900, width: "100%" }}>
          <p className="section-label" style={{ color: "#ff6f00" }}>[ 04 / GALLERY ]</p>
          <h2 className="section-title" style={{ backgroundImage: "linear-gradient(135deg, #fff 40%, #ff6f00)" }}>
            Momen<br />saya.
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            {items.map((item, i) => (
              <div key={i} className="gallery-item">
                <div style={{
                  paddingBottom: "100%", position: "relative",
                  background: `linear-gradient(135deg, ${item.color}0a, ${item.color}22)`,
                }}>
                  <div style={{
                    position: "absolute", inset: 0, display: "flex",
                    flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8
                  }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: "50%",
                      border: `1.5px solid ${item.color}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: item.color, fontSize: 20,
                      boxShadow: `0 0 14px ${item.color}44`
                    }}>+</div>
                    <span style={{ fontSize: 10, color: item.color, opacity: 0.6, fontFamily: "'Orbitron',monospace", letterSpacing: 2 }}>
                      PHOTO
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p style={{ textAlign: "center", marginTop: 20, color: "#444", fontSize: 11, fontFamily: "'Orbitron',monospace", letterSpacing: 2 }}>
            // replace dengan foto kamu
          </p>
        </div>
      </section>
    </>
  );
}

/* APP */
export default function App() {
  return (
    <>
      <style>{css}</style>
      <NeonCursor />
      <Blobs />
      <Scanline />
      <Navbar />
      <main>
        <HomeSection />
        <AboutSection />
        <SkillsSection />
        <HobbiesSection />
        <GallerySection />
      </main>
      <footer style={{
        textAlign: "center", padding: "28px",
        borderTop: "1px solid rgba(0,255,247,0.06)",
        fontFamily: "'Orbitron',monospace", fontSize: 10,
        letterSpacing: 3, color: "#2a2a3a", position: "relative", zIndex: 1
      }}>
        © 2026 HARPI DZIL AQIEL · BUILT WITH ⚡ REACT + VITE
      </footer>
    </>
  );
}