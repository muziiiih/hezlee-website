"use client";

import { usePathname } from "next/navigation";

export default function FloatingLeavesLayer() {
  const pathname = usePathname();
  // Login and Register already have their own dedicated petals layer
  if (pathname === "/login" || pathname === "/register") return null;

  return (
    <div className="hz-global-leaves" aria-hidden="true">
      <span className="hz-leaf hz-gl1" />
      <span className="hz-leaf hz-gl2" />
      <span className="hz-leaf hz-gl3" />
      <span className="hz-leaf hz-gl4" />
      <span className="hz-leaf hz-gl5" />
      <span className="hz-leaf hz-gl6" />
      <span className="hz-leaf hz-gl7" />
      <span className="hz-leaf hz-gl8" />
      <span className="hz-petal hz-gp1" />
      <span className="hz-petal hz-gp2" />
      <span className="hz-petal hz-gp3" />
      <span className="hz-petal hz-gp4" />
      <span className="hz-petal hz-gp5" />
      <span className="hz-petal hz-gp6" />
    </div>
  );
}
