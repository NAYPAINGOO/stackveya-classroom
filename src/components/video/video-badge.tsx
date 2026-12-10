const styles = { video: "bg-teal-100 text-teal-900", link: "bg-amber-100 text-amber-900", "coming-soon": "bg-peach text-navy" } as const;
const labels = { video: "Verified video", link: "Video link (needs review)", "coming-soon": "Video coming soon" } as const;
export function VideoStateBadge({ state, className = "" }: { state: keyof typeof styles; className?: string }) {
  return <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${styles[state]} ${className}`}>{labels[state]}</span>;
}
