"use client";

const px = { sm: 20, md: 32, lg: 44 };

export default function Spinner({ size = "md", label }: { size?: "sm" | "md" | "lg"; label?: string }) {
  return (
    <span className="flex items-center gap-3" role="status">
      <span className="spin" style={{ width: px[size], height: px[size], display: "inline-block" }} />
      {label && <span className="mute">{label}</span>}
    </span>
  );
}
