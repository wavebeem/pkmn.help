import { Str } from "./Str";
import { clsx } from "clsx";
import { Fragment, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "usehooks-ts";
import {
  BattleVariant,
  defensiveMatchups,
  effectivenessToMatchupKey,
  GroupedMatchups,
  matchupKeys,
  matchupKeyToEffectiveness,
  offensiveMatchups,
} from "../misc/data-matchups";
import { AbilityName, SpecialMove, Type } from "../misc/data-types";
import { VersionGroup } from "../misc/data-version-groups";
import { Badge } from "./Badge";
import { Card } from "./Card";
import { CollapsibleSection } from "./CollapsibleSection";
import { CollapsibleSectionContainer } from "./CollapsibleSectionContainer";
import { EffectivenessSymbol } from "./EffectivenessSymbol";
import { EmptyState } from "./EmptyState";
import { FancyText } from "./FancyText";
import { Flex } from "./Flex";
import { IconAdd } from "./icons";
import styles from "./Matchups.module.css";
import { Meter } from "./Meter";
import { PlainBadge } from "./PlainBadge";

interface MatchupsProps {
  kind: "offense-single" | "offense-combination" | "defense";
  battleVariant: BattleVariant;
  versionGroup: VersionGroup;
  types: Type[];
  teraType: Type;
  ability: AbilityName;
  offenseAbilities: readonly AbilityName[];
  specialMoves: readonly SpecialMove[];
}

export function Matchups({
  battleVariant,
  kind,
  versionGroup,
  types,
  teraType,
  ability,
  specialMoves,
  offenseAbilities,
}: MatchupsProps): ReactNode {
  const { t, i18n } = useTranslation();
  let matchups: GroupedMatchups;
  if (kind === "offense-single" || kind === "offense-combination") {
    matchups = offensiveMatchups({
      battleVariant,
      versionGroup,
      offenseTypes: types,
      specialMoves,
      offenseAbilities,
      kind: kind === "offense-combination" ? "combination" : "single",
    });
    if (types.includes(Type.stellar)) {
      matchups.matchups.unshift({
        types: [Type.stellar],
        // generation,
        effectiveness: 2,
        formName: "stellar",
      });
    }
  } else {
    matchups = defensiveMatchups({
      battleVariant,
      versionGroup,
      defenseTypes: types,
      defenseTeraType: teraType,
      abilityName: ability,
    });
  }
  const grouped = matchups.groupByEffectiveness();
  const effs = [4, 2, 1, 0.5, 0.25, 0] as const;

  function getPercent(count: number, total: number): string {
    const value = Number(((count / total || 0) * 100).toFixed(1));
    return value.toLocaleString(i18n.languages);
  }

  const isLarge = useMediaQuery("(width >= 60rem)");

  if (kind === "offense-combination") {
    return (
      <div id={`matchup-offense`}>
        <Flex direction="column" gap="xlarge">
          <Flex direction="column" gap="small">
            <FancyText tag="h2" fontWeight="medium" fontSize="large">
              <Str id="offense.matchups.summary.heading" />
            </FancyText>

            <Card size="small">
              <table className={styles.offenseSummary}>
                <tbody>
                  {matchupKeys.map((m, i) => {
                    const eff = matchupKeyToEffectiveness(m);
                    return (
                      <tr key={i}>
                        <td
                          className={styles.tableIcon}
                          aria-label={t(`general.matchupKeys.${m}`)}
                          title={t(`general.matchupKeys.${m}`)}
                        >
                          <Flex align="center" justify="flex-start">
                            <EffectivenessSymbol value={m} />
                          </Flex>
                        </td>

                        <td aria-hidden="true">
                          <Meter
                            value={matchups.typesFor(eff).length}
                            max={matchups.matchups.length}
                            trackAlpha={0.1}
                          />
                        </td>
                        <td className={styles.tableNumber}>
                          {getPercent(
                            matchups.typesFor(eff).length,
                            matchups.matchups.length,
                          )}
                          %
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
            <FancyText tag="div" fontSize="small" textAlign="right">
              <Str id="offense.matchups.summary.combinations.heading" />
              <span>{` (${matchups.matchups.length})`}</span>
            </FancyText>
          </Flex>

          <Flex direction="column" gap="small">
            <FancyText tag="h2" fontWeight="medium" fontSize="large">
              <Str id="offense.matchups.types.heading" />
            </FancyText>
            <CollapsibleSectionContainer>
              {effs.map((eff, i) => {
                const list = matchups.matchups.filter(
                  (m) => m.effectiveness === eff,
                );
                const effCat = effectivenessToMatchupKey(eff);
                return (
                  <CollapsibleSection
                    size="small"
                    // Ensure the open/closed state doesn't bleed over from
                    // different groups
                    key={`${eff}-${i}`}
                    heading={
                      <Flex>
                        <Flex gap="medium">
                          <EffectivenessSymbol value={effCat} />
                          <Str id={`general.matchupKeys.${effCat}`} />{" "}
                        </Flex>
                        <div>&nbsp;&nbsp;</div>
                        <Flex flex="auto" />
                        <div>{matchups.typesFor(eff).length}</div>
                        <div>&nbsp;&nbsp;</div>
                      </Flex>
                    }
                  >
                    {list.length === 0 && (
                      <EmptyState>
                        <Str id="offense.matchups.summary.combinations.empty" />
                      </EmptyState>
                    )}
                    <div className={clsx(styles.grid)} data-kind={kind}>
                      {list.map((x) => {
                        if (x.formName === "stellar") {
                          return (
                            <>
                              <PlainBadge key="form-tera" width="regular">
                                <Str id="offense.teraPokemon" />
                              </PlainBadge>
                              <div />
                              <div />
                            </>
                          );
                        }
                        return x.types.map((t, i) => {
                          return (
                            <Fragment key={i}>
                              {i > 0 ? <IconAdd size={16} /> : null}
                              <Badge
                                size="small"
                                key={`type-${t}`}
                                type={t}
                                variant="ghost"
                              />
                            </Fragment>
                          );
                        });
                      })}
                    </div>
                  </CollapsibleSection>
                );
              })}
            </CollapsibleSectionContainer>
          </Flex>
        </Flex>
      </div>
    );
  }

  return (
    <div id={kind === "offense-single" ? "matchup-offense" : "matchup-defense"}>
      <Flex direction="column" gap="xlarge">
        {grouped.map((list, i) => {
          if (list.length === 0) {
            return null;
          }
          const eff = list[0].effectiveness;
          const effCat = effectivenessToMatchupKey(eff);
          return (
            <Flex direction="column" gap="medium" key={i}>
              <FancyText tag="h2" fontWeight="medium" fontSize="large">
                <Flex gap="small" align="center">
                  <EffectivenessSymbol value={effCat} />
                  <Str id={`general.matchupKeys.${effCat}`} />{" "}
                </Flex>
              </FancyText>
              <div
                className={clsx(styles.grid)}
                data-kind={kind}
                data-large={isLarge}
              >
                {list.map((x) => {
                  if (x.formName === "stellar") {
                    return (
                      <PlainBadge key="form-tera" width="full">
                        <Str id="offense.teraPokemon" />
                      </PlainBadge>
                    );
                  }
                  const displayTypes =
                    kind === "offense-single" ? x.types.slice(0, 1) : x.types;
                  return displayTypes.map((t) => {
                    if (isLarge) {
                      return <Badge key={`type-${t}`} type={t} />;
                    }
                    return (
                      <Badge
                        key={`type-${t}`}
                        type={t}
                        size="small"
                        variant="ghost"
                      />
                    );
                  });
                })}
              </div>
            </Flex>
          );
        })}
      </Flex>
    </div>
  );
}
