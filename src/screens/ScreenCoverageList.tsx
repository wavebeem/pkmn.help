import { Str } from "../components/Str";
import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { FancyLink } from "../components/FancyLink";
import { FancyText } from "../components/FancyText";
import { Flex } from "../components/Flex";
import { PageTitle } from "../components/PageTitle";
import { Paginator } from "../components/Paginator";
import { PlainBadge } from "../components/PlainBadge";
import { useAppContext } from "../hooks/useAppContext";
import { useBattleVariant } from "../hooks/useBattleVariant";
import { useSearch } from "../hooks/useSearch";
import { useVersionGroup } from "../hooks/useVersionGroup";
import { MatchupKey, partitionMatchups } from "../misc/data-matchups";
import {
  AbilityName,
  SpecialMove,
  splitTokens,
  typesFromString,
} from "../misc/data-types";
import { formatMonsterNumber } from "../misc/formatMonsterNumber";
import styles from "./ScreenCoverageList.module.css";

interface CoverageListProps {
  mode: "weakness" | "resistance" | "normal";
}

export function ScreenCoverageList({ mode }: CoverageListProps): ReactNode {
  const { coverageTypes } = useAppContext();
  const [versionGroup] = useVersionGroup();
  const [battleVariant] = useBattleVariant();
  const { t } = useTranslation();
  const search = useSearch();
  const [page, setPage] = useState(0);
  const types = typesFromString(search.get("types") || "");
  const abilities: AbilityName[] = splitTokens(
    search.get("abilities") || "",
  ) as any;
  const moves: SpecialMove[] = splitTokens(search.get("moves") || "") as any;
  const partitionedMatchups = partitionMatchups({
    battleVariant,
    coverageTypes,
    types,
    versionGroup,
    offenseAbilities: abilities,
    specialMoves: moves,
  });
  const items = partitionedMatchups[mode];
  const matchup: MatchupKey =
    mode === "weakness"
      ? "superEffective"
      : mode === "normal"
        ? "effective"
        : "notVeryEffective";
  return (
    <main className="center content-wide">
      <Flex
        className="content-narrow"
        direction="column"
        gap="large"
        padding="large"
      >
        <PageTitle title={t(`general.matchupKeys.${matchup}`)} />

        {types.length > 0 && (
          <Flex wrap gap="medium">
            {types.map((t) => (
              <Badge key={t} type={t} size="medium" />
            ))}
          </Flex>
        )}

        {abilities.length > 0 && (
          <Flex wrap gap="medium">
            {abilities.map((ability) => (
              <PlainBadge key={ability}>
                <Str id={`defense.abilityNames.${ability}`} />
              </PlainBadge>
            ))}
          </Flex>
        )}

        {moves.length > 0 && (
          <Flex wrap gap="medium">
            {moves.map((move) => (
              <PlainBadge key={move}>
                <Str id={`offense.specialMoves.names.${move}`} />
              </PlainBadge>
            ))}
          </Flex>
        )}

        <Paginator
          setPage={setPage}
          currentPage={page}
          pageSize={12}
          emptyState={
            <EmptyState>
              <Str id="offense.coverageList.empty" />
            </EmptyState>
          }
          items={items}
          renderPage={(items) => {
            return (
              <Flex direction="column">
                {items.map(({ number, name, types }, i) => {
                  const dexParams = new URLSearchParams({
                    q: number,
                    page: "1",
                  });
                  const dexLink = `/pokedex/?${dexParams}`;
                  return (
                    <div key={i} className={styles.dexItem}>
                      <Flex direction="column">
                        <FancyText
                          tag="div"
                          fontWeight="medium"
                          fontSize="large"
                        >
                          <FancyLink underline="never" to={dexLink}>
                            {name}
                          </FancyLink>
                        </FancyText>
                        <FancyText tag="div" color="secondary" fontSize="small">
                          {formatMonsterNumber(Number(number))}
                        </FancyText>
                      </Flex>
                      <Flex
                        wrap
                        gap="small"
                        justify="flex-start"
                        align="center"
                      >
                        {types.map((t) => (
                          <Badge key={t} type={t} size="small" />
                        ))}
                      </Flex>
                    </div>
                  );
                })}
              </Flex>
            );
          }}
        />
      </Flex>
    </main>
  );
}
