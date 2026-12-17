export type StackedMeterProps = {
  superEffective: number;
  effective: number;
  notVeryEffective: number;
};
import { customProperties } from "../misc/customProperties";
import styles from "./StackedMeter.module.css";

export function StackedMeter({
  superEffective,
  effective,
  notVeryEffective,
}: StackedMeterProps) {
  return (
    <div className={styles.root}>
      <div
        className={styles.fill}
        style={customProperties({ "--data-value": superEffective })}
      ></div>
      <div
        className={styles.fill}
        style={customProperties({ "--data-value": effective })}
      ></div>
      <div
        className={styles.fill}
        style={customProperties({ "--data-value": notVeryEffective })}
      ></div>
    </div>
  );
}
