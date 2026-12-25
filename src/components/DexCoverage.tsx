import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { BattleVariant, partitionMatchups } from "../misc/data-matchups";
import {
  AbilityName,
  CoverageType,
  SpecialMove,
  Type,
} from "../misc/data-types";
import { VersionGroup } from "../misc/data-version-groups";
import { StackedMeter } from "../screens/StackedMeter";
import styles from "./DexCoverage.module.css";
import { FancyLink } from "./FancyLink";
import { Flex } from "./Flex";
import {
  IconEffective,
  IconNotVeryEffective,
  IconSuperEffective,
} from "./icons";
import { Spinner } from "./Spinner";
import { Str } from "./Str";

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
  const { i18n } = useTranslation();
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
      <StackedMeter
        superEffective={weak.length / total}
        effective={normal.length / total}
        notVeryEffective={resist.length / total}
      />
      <table className={styles.table}>
        <tbody>
          <tr>
            <td>
              <div className={styles.slice} data-type="primary" />
            </td>
            <td>
              <Flex gap="small" align="center">
                <IconSuperEffective size={16} />
                <FancyLink to={`/offense/coverage/weakness/?${params}`}>
                  <Str id={`general.matchupKeys.superEffective`} />
                </FancyLink>
              </Flex>
            </td>
            <td>{getPercent(weak.length)}%</td>
            <td>{weak.length.toLocaleString(i18n.languages)}</td>
          </tr>
          <tr>
            <td>
              <div className={styles.slice} data-type="secondary" />
            </td>
            <td>
              <Flex gap="small" align="center">
                <IconEffective size={16} />
                <FancyLink to={`/offense/coverage/normal/?${params}`}>
                  <Str id={`general.matchupKeys.effective`} />
                </FancyLink>
              </Flex>
            </td>
            <td>{getPercent(normal.length)}%</td>
            <td>{normal.length.toLocaleString(i18n.languages)}</td>
          </tr>
          <tr>
            <td>
              <div className={styles.slice} data-type="tertiary" />
            </td>
            <td>
              <Flex gap="small" align="center">
                <IconNotVeryEffective size={16} />
                <FancyLink to={`/offense/coverage/resistance/?${params}`}>
                  <Str id={`general.matchupKeys.notVeryEffective`} />
                </FancyLink>
              </Flex>
            </td>
            <td>{getPercent(resist.length)}%</td>
            <td>{resist.length.toLocaleString(i18n.languages)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
