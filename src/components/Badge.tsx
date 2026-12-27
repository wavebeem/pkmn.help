import { ReactNode } from "react";
import { typeColor, typeColorBG } from "../misc/colors";
import { customProperties } from "../misc/customProperties";
import { Type } from "../misc/data-types";
import styles from "./Badge.module.css";
import { Str } from "./Str";
import { TypeIcon } from "./TypeIcon";

interface BadgeProps {
  type: Type;
  size?: "small" | "medium";
  variant?: "regular" | "ghost";
}

export function Badge({
  type,
  size = "medium",
  variant = "regular",
}: BadgeProps): ReactNode {
  return (
    <div
      className={styles.badge}
      data-type={type}
      data-size={size}
      data-variant={variant}
      style={customProperties({
        "--type-color": typeColor(type),
        "--type-color-bg": typeColorBG(type),
      })}
    >
      <TypeIcon type={type} size={size === "small" ? 16 : 24} />
      <div className={styles.label}>
        <Str id={`types.${type}`} />
      </div>
    </div>
  );
}
