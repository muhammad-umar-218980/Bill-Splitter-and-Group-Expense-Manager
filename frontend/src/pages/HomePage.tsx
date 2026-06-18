import { useEffect, useRef } from "react";
import RotatingText from "../components/RotatingText/RotatingText";

// Make sure these are in your index.html or index.css:
// <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500&display=swap" rel="stylesheet" />
// Add to tailwind.config.js → theme.extend.fontFamily:
//   spaceGrotesk: ["Space Grotesk", "sans-serif"]

const FEATURES = [
  {
    icon: "👥",
    title: "Group management",
    desc: "Create groups for trips, flat expenses, or project teams. Add members instantly and manage everyone in one place.",
  },
  {
    icon: "🧮",
    title: "Auto debt calculation",
    desc: "Add an expense and the split happens instantly. The system calculates exactly who owes whom down to the rupee.",
  },
  {
    icon: "✅",
    title: "One-tap settlement",
    desc: "Mark debts as settled with a single tap. No payment gateway, no bank details — just confirm and it's done.",
  },
  {
    icon: "📊",
    title: "Clear dashboard",
    desc: "See your total owed and receivable at a glance. Track activity across all groups without digging through chats.",
  },
  {
    icon: "🔒",
    title: "Secure by default",
    desc: "Row-level security means only group members can see group expenses — your data belongs to you.",
  },
  {
    icon: "📱",
    title: "Mobile first",
    desc: "Built for the way you actually use it — on your phone, mid-dinner, before the waiter brings the bill.",
  },
];

const STEPS = [
  {
    num: "1",
    title: "Create a group",
    desc: "Name it, add your friends — takes 30 seconds.",
  },
  {
    num: "2",
    title: "Log expenses",
    desc: "Add what was paid, by whom, and for how much.",
  },
  {
    num: "3",
    title: "See the split",
    desc: "Balances update automatically after every expense.",
  },
  {
    num: "4",
    title: "Settle up",
    desc: "Mark debts done. Everyone's balance hits zero.",
  },
];

const MEMBERS = [
  {
    id: "umar-amt",
    initial: "U",
    color: "bg-violet-900/40 text-violet-300",
    name: "Umar",
    sub: "paid Rs. 4,800",
    startAmt: "+Rs. 3,600",
    positive: true,
  },
  {
    id: "ali-amt",
    initial: "A",
    color: "bg-cyan-900/30 text-cyan-300",
    name: "Ali",
    sub: "owes Umar",
    startAmt: "-Rs. 1,200",
    positive: false,
  },
  {
    id: "hamza-amt",
    initial: "H",
    color: "bg-emerald-900/30 text-emerald-300",
    name: "Hamza",
    sub: "owes Umar",
    startAmt: "-Rs. 1,200",
    positive: false,
  },
  {
    id: "farhan-amt",
    initial: "F",
    color: "bg-amber-900/30 text-amber-300",
    name: "Farhan",
    sub: "owes Umar",
    startAmt: "-Rs. 1,200",
    positive: false,
  },
];

const EXPENSES = [
  {
    icon: "🍕",
    bg: "bg-violet-900/20",
    title: "Dinner at Salt",
    by: "Paid by Umar",
    amt: "Rs. 4,800",
  },
  {
    icon: "⛽",
    bg: "bg-cyan-900/15",
    title: "Petrol",
    by: "Paid by Ali",
    amt: "Rs. 2,400",
  },
  {
    icon: "🏨",
    bg: "bg-amber-900/15",
    title: "Hotel room",
    by: "Paid by Farhan",
    amt: "Rs. 8,000",
  },
];

const SETTLE_MESSAGES = [
  {
    id: "ali-amt",
    newAmt: "+Rs. 2,400",
    newUmarAmt: "+Rs. 2,400",
    msg: "✓ Ali settled · Rs. 1,200",
    settled: false,
  },
  {
    id: "hamza-amt",
    newAmt: "+Rs. 1,200",
    newUmarAmt: "+Rs. 1,200",
    msg: "✓ Hamza settled · Rs. 1,200",
    settled: false,
  },
  {
    id: "farhan-amt",
    newAmt: "Settled ✓",
    newUmarAmt: "Rs. 0",
    msg: "✓ All settled up! 🎉",
    settled: true,
  },
];

// ─── Navbar ────────────────────────────────────────────────────────────────────
function Navbar() {
  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-[6%] h-16 border-b border-violet-900/20 bg-[#0B1120]/85 backdrop-blur-md">
      <span className="font-['Space_Grotesk'] text-xl font-bold text-white">
        Pay<span className="text-violet-400">Mint</span> Verse
      </span>

      <ul className="hidden md:flex gap-7">
        {["Features", "How it works", "Pricing"].map((link) => (
          <li key={link}>
            <a
              href="#"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              {link}
            </a>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2.5">
        <button className="px-[18px] py-2 text-sm text-white border border-violet-900/40 rounded-lg hover:border-violet-400 transition-colors">
          Log in
        </button>
        <button className="px-[18px] py-2 text-sm font-semibold text-white bg-violet-700 rounded-lg hover:bg-violet-600 transition-colors">
          Get started
        </button>
      </div>
    </nav>
  );
}

// ─── Live Debt Card ─────────────────────────────────────────────────────────────
function DebtCard() {
  const progressRef = useRef(null);
  const textRef = useRef(null);
  const idxRef = useRef(0);

  useEffect(() => {
    let timer;

    const reset = () => {
      MEMBERS.forEach((m) => {
        const el = document.getElementById(m.id);
        if (!el) return;
        el.textContent = m.startAmt;
        el.className = `font-['Space_Grotesk'] text-[15px] font-bold ${m.positive ? "text-emerald-400" : "text-red-400"}`;
      });
      if (progressRef.current) progressRef.current.style.width = "0%";
      if (textRef.current)
        textRef.current.textContent = "✓ Ali settled · Rs. 1,200";
      idxRef.current = 0;
      timer = setTimeout(runSettle, 1200);
    };

    const runSettle = () => {
      const cur = SETTLE_MESSAGES[idxRef.current];
      if (textRef.current) textRef.current.textContent = cur.msg;
      if (progressRef.current) progressRef.current.style.width = "0%";

      timer = setTimeout(() => {
        if (progressRef.current) progressRef.current.style.width = "100%";

        timer = setTimeout(() => {
          const el = document.getElementById(cur.id);
          if (el) {
            el.textContent = cur.newAmt;
            el.className = `font-['Space_Grotesk'] text-[15px] font-bold ${cur.settled ? "text-slate-400" : "text-slate-300"}`;
          }
          const umarEl = document.getElementById("umar-amt");
          if (umarEl) {
            umarEl.textContent = cur.newUmarAmt;
            if (cur.newUmarAmt === "Rs. 0")
              umarEl.className =
                "font-['Space_Grotesk'] text-[15px] font-bold text-slate-400";
          }

          idxRef.current++;
          if (idxRef.current < SETTLE_MESSAGES.length) {
            timer = setTimeout(runSettle, 2000);
          } else {
            timer = setTimeout(reset, 2500);
          }
        }, 2400);
      }, 400);
    };

    timer = setTimeout(runSettle, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative w-full max-w-[420px] flex flex-col gap-3">
      {/* Glow orbs */}
      <div className="absolute -top-16 -right-10 w-72 h-72 rounded-full bg-violet-700/18 blur-[60px] pointer-events-none" />
      <div className="absolute bottom-0 -left-14 w-52 h-52 rounded-full bg-indigo-600/12 blur-[60px] pointer-events-none" />

      {/* Debt summary card */}
      <div className="relative bg-[#151f30] border border-violet-900/20 rounded-2xl p-5">
        {/* Card header */}
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-['Space_Grotesk'] text-[15px] font-semibold text-white">
            Lahore Trip 🚌
          </h4>
          <span className="text-[11px] text-violet-400 bg-violet-900/25 px-2.5 py-0.5 rounded-full">
            4 members
          </span>
        </div>

        {/* Member rows */}
        {MEMBERS.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-b-0"
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-[34px] h-[34px] rounded-full flex items-center justify-center text-[13px] font-bold font-['Space_Grotesk'] ${m.color}`}
              >
                {m.initial}
              </div>
              <div>
                <p className="text-sm font-medium text-white">{m.name}</p>
                <p className="text-[11px] text-slate-400">{m.sub}</p>
              </div>
            </div>
            <span
              id={m.id}
              className={`font-['Space_Grotesk'] text-[15px] font-bold transition-all duration-300 ${m.positive ? "text-emerald-400" : "text-red-400"}`}
            >
              {m.startAmt}
            </span>
          </div>
        ))}

        {/* Settle button */}
        <div className="mt-3.5 relative overflow-hidden rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
          <div
            ref={progressRef}
            className="absolute top-0 left-0 h-full bg-emerald-500/15 rounded-xl transition-[width] duration-[1800ms] ease-in-out"
            style={{ width: "0%" }}
          />
          <p
            ref={textRef}
            className="relative z-10 text-center py-3 text-sm font-semibold font-['Space_Grotesk']"
          >
            ✓ Ali settled · Rs. 1,200
          </p>
        </div>
      </div>

      {/* Expense feed */}
      <div className="bg-[#151f30] border border-violet-900/20 rounded-2xl px-5 py-4">
        <h5 className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-3">
          Recent expenses
        </h5>
        {EXPENSES.map((e, i) => (
          <div
            key={i}
            className="flex items-center justify-between py-2 border-b border-white/5 last:border-b-0"
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-base ${e.bg}`}
              >
                {e.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-white">{e.title}</p>
                <p className="text-[11px] text-slate-400">{e.by}</p>
              </div>
            </div>
            <span className="font-['Space_Grotesk'] text-sm font-bold text-white">
              {e.amt}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main HomePage ──────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-white overflow-x-hidden font-['Inter']">
      <Navbar />

      {/* ── HERO ── */}
      <section className="min-h-[calc(100vh-64px)] grid grid-cols-1 lg:grid-cols-2 items-center gap-12 px-[6%] py-20">
        {/* Left copy */}
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-violet-400 bg-violet-900/15 border border-violet-700/30 px-3.5 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            No more awkward "bhai paisa de"
          </div>

          {/* <h1 className="font-['Space_Grotesk'] text-[clamp(36px,4.5vw,56px)] font-bold leading-[1.1] tracking-tight mb-5">
            Split bills.<br />
            <em className="not-italic text-violet-400">Not friendships.</em>
          </h1> */}
          <h1 className="font-['Space_Grotesk'] text-[clamp(36px,4.5vw,56px)] font-bold leading-[1.1] tracking-tight mb-5">
            Split{" "}
            <RotatingText
              texts={["bills.", "trips.", "dinners.", "rent.", "chai."]}
              mainClassName="inline-flex px-3 py-1 bg-violet-700/30 text-violet-300 overflow-hidden rounded-xl"
              splitLevelClassName="overflow-hidden pb-0.5"
              staggerFrom="last"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-120%" }}
              staggerDuration={0.025}
              transition={{ type: "spring", damping: 30, stiffness: 400 }}
              rotationInterval={3000}
            />
            <br />
            <em className="not-italic text-violet-400">Not friendships.</em>
          </h1>

          <p className="text-[17px] text-slate-400 leading-[1.7] max-w-[480px] mb-9">
            PayMint Verse tracks group expenses, calculates who owes whom, and
            settles debts — so your Karachi trip stays drama-free.
          </p>

          <div className="flex flex-wrap gap-3 mb-10">
            <button className="px-7 py-3.5 text-[15px] font-semibold bg-violet-700 text-white rounded-xl hover:bg-violet-600 hover:-translate-y-px hover:shadow-[0_8px_24px_rgba(124,58,237,0.35)] transition-all duration-200">
              Start for free →
            </button>
            <button className="px-7 py-3.5 text-[15px] text-white border border-violet-900/40 rounded-xl hover:border-violet-400 transition-colors">
              See how it works
            </button>
          </div>

          {/* Trust bar */}
          <div className="flex items-center gap-4">
            <div className="flex">
              {[
                { initial: "U", bg: "bg-violet-700" },
                { initial: "A", bg: "bg-cyan-700" },
                { initial: "H", bg: "bg-emerald-700" },
                { initial: "F", bg: "bg-amber-600" },
              ].map((a, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full border-2 border-[#0B1120] flex items-center justify-center text-[13px] font-bold font-['Space_Grotesk'] text-white ${a.bg} ${i !== 0 ? "-ml-2" : ""}`}
                >
                  {a.initial}
                </div>
              ))}
            </div>
            <p className="text-[13px] text-slate-400">
              Join{" "}
              <span className="text-white font-medium">hundreds of groups</span>{" "}
              already splitting smarter
            </p>
          </div>
        </div>

        {/* Right — live card (hidden on mobile) */}
        <div className="hidden lg:flex items-center justify-center">
          <DebtCard />
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="px-[6%] py-24">
        <p className="text-[12px] font-semibold uppercase tracking-[.1em] text-violet-400 mb-3">
          Why PayMint Verse
        </p>
        <h2 className="font-['Space_Grotesk'] text-[clamp(28px,3.5vw,40px)] font-bold tracking-tight mb-4">
          Everything your group needs
        </h2>
        <p className="text-base text-slate-400 leading-[1.7] max-w-[520px] mb-14">
          No spreadsheets, no confusion, no awkward reminders. One place for
          every shared rupee.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="bg-[#151f30] border border-violet-900/20 rounded-2xl p-7 hover:border-violet-500/40 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="w-11 h-11 rounded-xl bg-violet-900/20 border border-violet-700/30 flex items-center justify-center text-xl mb-4">
                {f.icon}
              </div>
              <h3 className="font-['Space_Grotesk'] text-base font-semibold mb-2">
                {f.title}
              </h3>
              <p className="text-sm text-slate-400 leading-[1.65]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="px-[6%] py-20 border-y border-violet-900/20 bg-violet-900/[0.04]">
        <p className="text-[12px] font-semibold uppercase tracking-[.1em] text-violet-400 mb-3">
          How it works
        </p>
        <h2 className="font-['Space_Grotesk'] text-[clamp(28px,3.5vw,40px)] font-bold tracking-tight mb-14">
          From bill to settled in 4 steps
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connector line — desktop only */}
          <div className="hidden lg:block absolute top-[22px] left-[12%] right-[12%] h-px bg-violet-900/30" />

          {STEPS.map((s) => (
            <div key={s.num} className="text-center">
              <div className="w-11 h-11 rounded-full bg-[#151f30] border border-violet-600/40 text-violet-400 font-['Space_Grotesk'] text-base font-bold flex items-center justify-center mx-auto mb-5 relative z-10">
                {s.num}
              </div>
              <h3 className="font-['Space_Grotesk'] text-[15px] font-semibold mb-2">
                {s.title}
              </h3>
              <p className="text-[13px] text-slate-400 leading-[1.6]">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-[6%] py-24 text-center">
        <div className="max-w-[620px] mx-auto bg-gradient-to-br from-violet-900/20 to-indigo-900/10 border border-violet-700/25 rounded-3xl px-10 py-16">
          <h2 className="font-['Space_Grotesk'] text-[clamp(28px,3vw,38px)] font-bold tracking-tight mb-4">
            Your next group trip starts here
          </h2>
          <p className="text-base text-slate-400 leading-[1.7] mb-9">
            Stop keeping mental tallies. PayMint Verse handles the math so you
            can focus on actually having fun.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button className="px-7 py-3.5 text-[15px] font-semibold bg-violet-700 text-white rounded-xl hover:bg-violet-600 hover:-translate-y-px transition-all duration-200">
              Create your first group →
            </button>
            <button className="px-7 py-3.5 text-[15px] text-white border border-violet-900/40 rounded-xl hover:border-violet-400 transition-colors">
              Log in
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="px-[6%] py-8 border-t border-violet-900/20 flex flex-wrap items-center justify-between gap-4">
        <span className="font-['Space_Grotesk'] text-base font-bold text-white">
          Pay<span className="text-violet-400">Mint</span> Verse
        </span>
        <p className="text-[13px] text-slate-400">Built by Umar · 2025</p>
        <div className="flex gap-6">
          {["GitHub", "Privacy", "Contact"].map((l) => (
            <a
              key={l}
              href="#"
              className="text-[13px] text-slate-400 hover:text-white transition-colors"
            >
              {l}
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}
