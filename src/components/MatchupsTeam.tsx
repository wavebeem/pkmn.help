import { clsx } from "clsx";
import { Fragment, ReactNode, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { clamp } from "../misc/clamp";
import { BattleVariant, matchupFor } from "../misc/data-matchups";
import { AbilityName, Type, typesForVersionGroup } from "../misc/data-types";
import { VersionGroup } from "../misc/data-version-groups";
import { useBrowserSize } from "../misc/useBrowserSize";
import { Badge } from "./Badge";
import { CollapsibleSection } from "./CollapsibleSection";
import { EffectivenessSymbol } from "./EffectivenessSymbol";
import { MatchupKey, matchupKeys } from "../misc/data-matchups";
import styles from "./MatchupsTeam.module.css";

function toMatchupKey(eff: number): MatchupKey {
  let snapped = 0;
  if (eff > 0) {
    // Neareset power of two
    snapped = 2 ** Math.round(Math.log2(eff));
    // Nobody cares about triple effectiveness really
    snapped = clamp(snapped, 1 / 4, 4);
  }
  if (snapped === 4) return "extremelyEffective";
  if (snapped === 2) return "superEffective";
  if (snapped === 1) return "effective";
  if (snapped === 1 / 2) return "notVeryEffective";
  if (snapped === 1 / 4) return "mostlyIneffective";
  if (snapped === 0) return "hasNoEffect";
  throw new Error("invalid effectiveness");
}

export interface MatchupsTeamProps {
  battleVariant: BattleVariant;
  versionGroup: VersionGroup;
  typesList: Type[][];
  teraTypes: Type[];
  abilityList: AbilityName[];
}

export function MatchupsTeam({
  battleVariant,
  versionGroup,
  typesList,
  teraTypes,
  abilityList,
}: MatchupsTeamProps): ReactNode {
  const { t } = useTranslation();
  const generationTypes = typesForVersionGroup(versionGroup);

  const rows = generationTypes.map((genType) => {
    const counts: Record<MatchupKey, number> = {
      extremelyEffective: 0,
      superEffective: 0,
      effective: 0,
      notVeryEffective: 0,
      mostlyIneffective: 0,
      hasNoEffect: 0,
    };

    for (const [typeIndex, types] of typesList.entries()) {
      const eff = matchupFor({
        battleVariant,
        versionGroup,
        defenseTypes: types,
        offenseType: genType,
        defenseTeraType: teraTypes[typeIndex],
        abilityName: abilityList[typeIndex],
        offenseAbilityName: "none",
      });
      counts[toMatchupKey(eff)]++;
    }

    return { type: genType, counts };
  });

  function updateScrollInfo(root: HTMLDivElement): void {
    const { scrollLeft, scrollWidth, clientWidth, dataset } = root;
    dataset.scrollStart = String(scrollLeft === 0);
    dataset.scrollEnd = String(scrollLeft + clientWidth === scrollWidth);
  }

  // Subscribe to browser size changes so that this component re-renders when
  // the browser is resized. We also need to update the table on any render too,
  // since that might change the size of the table.
  const _size = useBrowserSize();

  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wrapperRef.current) {
      updateScrollInfo(wrapperRef.current);
    }
  });

  return (
    <div className={styles.root}>
      <div
        className={clsx(
          styles.tableWrapperWrapper,
          "focus-simple",
          "tabular-nums",
        )}
      >
        <div
          className={clsx(styles.tableWrapper, "focus-none")}
          tabIndex={0}
          ref={wrapperRef}
          onScroll={(event) => {
            updateScrollInfo(event.currentTarget);
          }}
        >
          <table>
            <thead>
              <tr>
                <th className={styles.thCorner}>{t("defense.team.type")}</th>
                {matchupKeys.map((key) => (
                  <th key={key} className={styles.thTop}>
                    <EffectivenessSymbol value={key} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ type, counts }) => (
                <tr key={type}>
                  <th className={styles.thLeft}>
                    <Badge type={type} size="small" variant="ghost" />
                  </th>
                  {matchupKeys.map((key) => {
                    const count = counts[key];
                    return (
                      <td key={key} className={styles.td} data-count={count}>
                        {count === 0 ? "-" : count}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <CollapsibleSection
        heading={t("general.symbolDefinitions.heading")}
        size="small"
      >
        <dl className={styles.symbolMeanings}>
          {matchupKeys.map((key) => (
            <Fragment key={key}>
              <dt>
                <EffectivenessSymbol value={key} />
              </dt>
              <dd>{t(`general.symbolDefinitions.${key}`)}</dd>
            </Fragment>
          ))}
        </dl>
      </CollapsibleSection>
    </div>
  );
}
