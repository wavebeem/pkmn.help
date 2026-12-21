import styles from "./Meter.module.css";
import { clamp } from "../misc/clamp";
import { customProperties } from "../misc/customProperties";
import { ReactNode } from "react";

export interface MeterProps {
  value: number;
  max: number;
  color?: string;
  trackAlpha?: number;
}

export function Meter({
  value,
  max,
  color = "var(--color-tertiary)",
  trackAlpha = 0.2,
}: MeterProps): ReactNode {
  const fillPercent = max > 0 ? clamp((value / max) * 100, 0, 100) : 0;
  let trackGap = "var(--padding0)";
  if (fillPercent === 0 || fillPercent === 100) {
    trackGap = "0px";
  }
  const vars = customProperties({
    "--meter-color": color,
    "--meter-fill-width": fillPercent + "%",
    "--meter-track-alpha": trackAlpha,
    "--meter-track-gap": trackGap,
  });
  return (
    <div className={styles.root} style={vars}>
      <div className={styles.fill} data-percent={fillPercent}></div>
      <div className={styles.track} data-percent={100 - fillPercent}></div>
    </div>
  );
}
