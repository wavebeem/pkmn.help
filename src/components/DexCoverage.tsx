import { useTranslation } from "react-i18next";
import { BattleVariant, partitionMatchups } from "../misc/data-matchups";
import {
  AbilityName,
  CoverageType,
  SpecialMove,
  Type,
} from "../misc/data-types";
import styles from "./DexCoverage.module.css";
import { FancyLink } from "./FancyLink";
import { FancyText } from "./FancyText";
import { Flex } from "./Flex";
import { Meter } from "./Meter";
import { Spinner } from "./Spinner";
import { ReactNode } from "react";
import { VersionGroup } from "../misc/data-version-groups";
import {
  IconEffective,
  IconNotVeryEffective,
  IconSuperEffective,
} from "./icons";

interface DexCoverageProps {
  battleVariant: BattleVariant;
  versionGroup: VersionGroup;
  coverageTypes: CoverageType[];
  types: Type[];
  isLoading: boolean;
  offenseAbilities: AbilityName[];
  specialMoves: SpecialMove[];
}

export function DexCoverage({
  battleVariant,
  versionGroup,
  coverageTypes,
  types,
  isLoading,
  offenseAbilities,
  specialMoves,
}: DexCoverageProps): ReactNode {
  const { t, i18n } = useTranslation();
  const {
    resistance: resist,
    normal,
    weakness: weak,
  } = partitionMatchups({
    battleVariant,
    coverageTypes,
    types,
    versionGroup,
    offenseAbilities,
    specialMoves,
  });
  const total = coverageTypes.length;

  function getPercent(count: number): string {
    const value = Number(((count / total || 0) * 100).toFixed(1));
    return value.toLocaleString(i18n.languages);
  }

  const params = new URLSearchParams({
    types: types.join(" "),
  });
  if (specialMoves.length > 0) {
    params.set("moves", specialMoves.join(" "));
  }
  if (offenseAbilities.length > 0) {
    params.set("abilities", offenseAbilities.join(" "));
  }

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <div className={styles.root}>
      <table className={styles.table}>
        <tr>
          <td>
            <FancyLink
              outlined
              iconOnly
              to={`/offense/coverage/weakness/?${params}`}
              aria-label={t(`general.matchupKeys.superEffective`)}
              title={t(`general.matchupKeys.superEffective`)}
            >
              <Flex inline gap="small" align="center">
                <IconSuperEffective />
              </Flex>
            </FancyLink>
          </td>
          <td>
            <Meter
              value={weak.length}
              max={total}
              background="var(--color-bg-base)"
            />
          </td>
          <td>{getPercent(weak.length)}%</td>
          <td>{weak.length.toLocaleString(i18n.languages)}</td>
        </tr>
        <tr>
          <td>
            <FancyLink
              outlined
              iconOnly
              to={`/offense/coverage/normal/?${params}`}
              aria-label={t(`general.matchupKeys.effective`)}
              title={t(`general.matchupKeys.effective`)}
            >
              <Flex inline gap="small" align="center">
                <IconEffective />
              </Flex>
            </FancyLink>
          </td>
          <td>
            <Meter
              value={normal.length}
              max={total}
              background="var(--color-bg-base)"
            />
          </td>
          <td>{getPercent(normal.length)}%</td>
          <td>{normal.length.toLocaleString(i18n.languages)}</td>
        </tr>
        <tr>
          <td>
            <FancyLink
              outlined
              iconOnly
              to={`/offense/coverage/resistance/?${params}`}
              aria-label={t(`general.matchupKeys.notVeryEffective`)}
              title={t(`general.matchupKeys.notVeryEffective`)}
            >
              <Flex inline gap="small" align="center">
                <IconNotVeryEffective />
              </Flex>
            </FancyLink>
          </td>
          <td>
            <Meter
              value={resist.length}
              max={total}
              background="var(--color-bg-base)"
            />
          </td>
          <td>{getPercent(resist.length)}%</td>
          <td>{resist.length.toLocaleString(i18n.languages)}</td>
        </tr>
      </table>
    </div>
  );
}
