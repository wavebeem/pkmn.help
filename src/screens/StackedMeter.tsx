import { ReactNode } from "react";
import { customProperties } from "../misc/customProperties";
import styles from "./StackedMeter.module.css";

export type StackedMeterProps = {
  superEffective: number;
  effective: number;
  notVeryEffective: number;
};

export function StackedMeter({
  superEffective,
  effective,
  notVeryEffective,
}: StackedMeterProps): ReactNode {
  return (
    <div className={styles.root}>
      <div
        className={styles.fill}
        style={customProperties({ "--data-value": superEffective })}
        hidden={superEffective === 0}
      ></div>
      <div
        className={styles.fill}
        style={customProperties({ "--data-value": effective })}
        hidden={effective === 0}
      ></div>
      <div
        className={styles.fill}
        style={customProperties({ "--data-value": notVeryEffective })}
        hidden={notVeryEffective === 0}
      ></div>
    </div>
  );
}
