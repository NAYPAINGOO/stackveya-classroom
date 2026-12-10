import { Database, Layers, Server, Sparkles } from "lucide-react";

/** Hero composition: a student at a laptop with a code editor, floating stage cards and a mini workflow. Pure SVG/HTML, no external images. */
export function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-[5/4.6] w-full max-w-[600px]" aria-hidden="true">
      {/* Background shapes */}
      <div className="absolute inset-x-[6%] bottom-0 top-[8%] rounded-[2.5rem] bg-peach/70" />
      <div className="absolute right-[2%] top-0 h-[38%] w-[38%] rounded-full bg-sage-soft/45" />
      <div className="absolute bottom-[10%] left-0 h-[22%] w-[22%] rounded-full bg-terracotta/20" />

      {/* Student illustration */}
      <svg viewBox="0 0 400 360" className="absolute inset-x-[10%] bottom-[2%] w-[80%]">
        <ellipse cx="200" cy="350" rx="170" ry="10" fill="#213147" opacity=".08" />
        {/* body */}
        <path d="M118 360c0-74 36-120 82-120s82 46 82 120Z" fill="#213147" />
        <path d="M178 244h44l-6 26h-32Z" fill="#E3AB98" />
        {/* head */}
        <circle cx="200" cy="198" r="44" fill="#E3AB98" />
        <path d="M156 192c0-34 20-52 46-52 30 0 44 22 42 46-12-14-30-20-52-18-14 1-26 10-36 24Z" fill="#151E2C" />
        <circle cx="185" cy="203" r="3.5" fill="#151E2C" />
        <circle cx="215" cy="203" r="3.5" fill="#151E2C" />
        <path d="M190 222c6 5 14 5 20 0" stroke="#995C48" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* laptop */}
        <path d="M70 288h260l18 54H52Z" fill="#FEFCFB" stroke="#E4DCD4" strokeWidth="2" />
        <rect x="186" y="300" width="28" height="4" rx="2" fill="#E4DCD4" />
      </svg>

      {/* Code editor window */}
      <div className="absolute left-[16%] top-[18%] w-[68%] overflow-hidden rounded-2xl border border-white/10 bg-navy shadow-[0_30px_60px_-25px_rgba(21,30,44,.6)]">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-peach" /><span className="h-2.5 w-2.5 rounded-full bg-sage-soft" /><span className="h-2.5 w-2.5 rounded-full bg-terracotta" />
          <span className="ml-3 text-[11px] font-medium text-white/60">BookingForm.jsx</span>
        </div>
        <div className="sv-code overflow-hidden whitespace-nowrap px-4 py-3 text-[10px] text-white/85 sm:text-xs">
          <p><span className="text-peach">export function</span> <span className="text-[#C9D1C8]">BookingForm</span>() {"{"}</p>
          <p className="pl-4"><span className="text-peach">const</span> [slot, setSlot] = <span className="text-[#C9D1C8]">useState</span>(&quot;&quot;);</p>
          <p className="pl-4 text-white/45">{"// validate, then POST /api/bookings"}</p>
          <p className="pl-4"><span className="text-peach">return</span> &lt;<span className="text-[#C9D1C8]">form</span> onSubmit={"{"}save{"}"}&gt;…</p>
          <p>{"}"}</p>
        </div>
      </div>

      {/* Floating cards */}
      <div className="absolute -left-1 top-[50%] rounded-2xl border border-sand bg-surface px-4 py-3 shadow-lg sm:left-0">
        <p className="text-2xl font-extrabold text-navy">10</p>
        <p className="text-xs font-semibold text-muted">Learning Stages</p>
      </div>
      <div className="absolute right-0 top-[58%] hidden items-center sm:flex gap-3 rounded-2xl border border-sand bg-surface px-4 py-3 shadow-lg">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-terracotta-dark text-white"><Sparkles size={17} /></span>
        <span><span className="block text-sm font-bold text-navy">Build Real Projects</span><span className="block text-xs text-muted">From brief to deployment</span></span>
      </div>
      <div className="absolute right-[6%] top-[4%] rounded-full border border-sand bg-surface px-3.5 py-2 text-xs font-bold text-navy shadow-md">Plan → Build → Test → Deploy</div>

      {/* Mini workflow */}
      <div className="absolute bottom-[4%] left-[8%] flex items-center gap-2 rounded-2xl border border-sand bg-surface/95 px-3 py-2.5 shadow-lg">
        {[{ icon: Layers, label: "Frontend", cls: "bg-peach text-navy" }, { icon: Server, label: "Backend", cls: "bg-navy text-white" }, { icon: Database, label: "Database", cls: "bg-sage text-ink" }].map((item, i) => (
          <span key={item.label} className="flex items-center gap-2">
            {i > 0 && <span className="h-px w-3 bg-[#A39C95]" />}
            <span className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-bold ${item.cls}`}><item.icon size={13} />{item.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Image for the "About StackVeya" section: a developer workspace with a wireframe, an ERD and a checklist. */
export function WorkspaceVisual() {
  return (
    <div className="relative mx-auto aspect-[6/5] w-full max-w-[560px]" aria-hidden="true">
      <div className="absolute inset-0 rounded-[2.5rem] bg-sage-soft/40" />
      <div className="absolute -right-4 -top-4 h-28 w-28 rounded-full bg-peach/70" />
      {/* Browser with wireframe */}
      <div className="absolute left-[7%] top-[9%] w-[64%] rounded-2xl border border-sand bg-surface p-3 shadow-xl">
        <div className="mb-3 flex gap-1.5"><span className="h-2 w-2 rounded-full bg-sand" /><span className="h-2 w-2 rounded-full bg-sand" /><span className="h-2 w-2 rounded-full bg-sand" /></div>
        <div className="h-4 w-1/2 rounded bg-navy/80" />
        <div className="mt-2 h-2 w-3/4 rounded bg-sand" />
        <div className="mt-1.5 h-2 w-2/3 rounded bg-sand" />
        <div className="mt-3 h-6 w-24 rounded-full bg-terracotta" />
        <div className="mt-4 grid grid-cols-3 gap-2">{[0, 1, 2].map(i => <div key={i} className="h-14 rounded-lg border border-sand bg-pale" />)}</div>
      </div>
      {/* ERD */}
      <div className="absolute bottom-[8%] right-[6%] w-[52%] rounded-2xl border border-sand bg-surface p-4 shadow-xl">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">ERD</p>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex-1 rounded-lg border border-sand text-[11px]"><div className="rounded-t-lg bg-navy px-2 py-1 font-bold text-white">students</div><div className="px-2 py-1 text-ink">id (PK)<br />name</div></div>
          <div className="h-px w-5 bg-terracotta" />
          <div className="flex-1 rounded-lg border border-sand text-[11px]"><div className="rounded-t-lg bg-terracotta-dark px-2 py-1 font-bold text-white">bookings</div><div className="px-2 py-1 text-ink">id (PK)<br />student_id (FK)</div></div>
        </div>
      </div>
      {/* Checklist */}
      <div className="absolute bottom-[14%] left-[4%] w-[40%] rounded-2xl border border-sand bg-surface p-4 shadow-xl">
        {["Requirements", "Wireframes", "API tested"].map((item, i) => (
          <p key={item} className="flex items-center gap-2 py-1 text-xs font-semibold text-navy">
            <span className={`grid h-4 w-4 place-items-center rounded ${i < 2 ? "bg-sage text-ink" : "border border-sand"}`}>{i < 2 ? "✓" : ""}</span>{item}
          </p>
        ))}
      </div>
    </div>
  );
}
