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
import { EffectivenessSymbol } from "./EffectivenessSymbol";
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
      <Flex direction="column" gap="large">
        <Flex direction="column" gap="small">
          <Meter
            value={weak.length}
            max={total}
            background="var(--color-bg-base)"
          />
          <Flex gap="medium">
            <span>{getPercent(weak.length)}% </span>
            <FancyLink
              underline="always"
              to={`/offense/coverage/weakness/?${params}`}
            >
              <Flex inline gap="small" align="center">
                <IconSuperEffective width={16} height={16} />
                <span>{t(`general.matchupKeys.superEffective`)}</span>
              </Flex>
            </FancyLink>
            <Flex flex="auto" />
            <FancyText tag="div" textAlign="right">
              ({weak.length.toLocaleString(i18n.languages)})
            </FancyText>
          </Flex>
        </Flex>

        <Flex direction="column" gap="small">
          <Meter
            value={normal.length}
            max={total}
            background="var(--color-bg-base)"
          />
          <Flex gap="medium">
            <Flex gap="medium">
              {getPercent(normal.length)}%{" "}
              <FancyLink
                underline="always"
                to={`/offense/coverage/normal/?${params}`}
              >
                <Flex inline gap="small" align="center">
                  <IconEffective width={16} height={16} />
                  <span>{t(`general.matchupKeys.effective`)}</span>
                </Flex>
              </FancyLink>
            </Flex>
            <Flex flex="auto" />
            <FancyText tag="div" textAlign="right">
              ({normal.length.toLocaleString(i18n.languages)})
            </FancyText>
          </Flex>
        </Flex>

        <Flex direction="column" gap="small">
          <Meter
            value={resist.length}
            max={total}
            background="var(--color-bg-base)"
          />
          <Flex gap="medium">
            <Flex gap="medium">
              {getPercent(resist.length)}%{" "}
              <FancyLink
                underline="always"
                to={`/offense/coverage/resistance/?${params}`}
              >
                <Flex inline gap="small" align="center">
                  <IconNotVeryEffective width={16} height={16} />
                  <span>{t(`general.matchupKeys.notVeryEffective`)}</span>
                </Flex>
              </FancyLink>
            </Flex>
            <Flex flex="auto" />
            <FancyText tag="div" textAlign="right">
              ({resist.length.toLocaleString(i18n.languages)})
            </FancyText>
          </Flex>
        </Flex>
      </Flex>
    </div>
  );
}
