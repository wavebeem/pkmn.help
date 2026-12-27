import { clsx } from "clsx";
import { ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import * as v from "valibot";
import { Card } from "../components/Card";
import {
  CheckboxGroup,
  CheckboxGroupOption,
} from "../components/CheckboxGroup";
import { ClearChoices } from "../components/ClearChoices";
import { CopyButton } from "../components/CopyButton";
import { DexCoverage } from "../components/DexCoverage";
import { FancyLink } from "../components/FancyLink";
import { FancyText } from "../components/FancyText";
import { Flex } from "../components/Flex";
import { Matchups } from "../components/Matchups";
import { MultiTypeSelector } from "../components/MultiTypeSelector";
import { PageTitle } from "../components/PageTitle";
import { PlainBadge } from "../components/PlainBadge";
import { Str } from "../components/Str";
import { IconEdit, IconSettings } from "../components/icons";
import { useAppContext } from "../hooks/useAppContext";
import { useGeneration } from "../hooks/useGeneration";
import { useSearch } from "../hooks/useSearch";
import { useSettings } from "../hooks/useSettings";
import { createStorage } from "../hooks/useStorage";
import { useVersionGroupName } from "../hooks/useVersionGroupName";
import { compare } from "../misc/compare";
import {
  AbilityName,
  SpecialMove,
  Type,
  abilitySchema,
  hasAbilities,
  isAbility,
  isSpecialMove,
  removeInvalidOffenseTypesForGeneration,
  specialMoveSchema,
  splitTokens,
  typesFromString,
} from "../misc/data-types";
import styles from "./ScreenOffense.module.css";

const store = createStorage({
  key: "offense",
  storage: "session",
  schema: v.object({
    types: v.fallback(v.optional(v.array(v.enum(Type)), []), []),
    specialMoves: v.fallback(v.optional(v.array(specialMoveSchema), []), []),
    abilities: v.fallback(v.optional(v.array(abilitySchema), []), []),
  }),
});

export type ScreenOffenseProps = {
  mode: "combination" | "single";
};

export function ScreenOffense({ mode }: ScreenOffenseProps): ReactNode {
  const typeLimit = Infinity;

  const settings = useSettings();

  const { coverageTypes, fallbackCoverageTypes, isLoading } = useAppContext();
  const generation = useGeneration();
  const { t, i18n } = useTranslation();
  const search = useSearch();
  const navigate = useNavigate();
  const location = useLocation();
  const { types: offenseTypes, specialMoves, abilities } = store.useStorage();
  const versionGroupName = useVersionGroupName();

  useEffect(() => {
    store.update({ types: store.get().types.slice(-typeLimit) });
  }, [typeLimit]);

  useEffect(() => {
    if (!location.search) {
      return;
    }
    if (search.has("types")) {
      store.update({ types: typesFromString(search.get("types") || "") });
    }
    if (search.has("moves")) {
      store.update({
        specialMoves: splitTokens(search.get("moves") || "").filter(
          isSpecialMove,
        ),
      });
    }
    if (search.has("abilities")) {
      store.update({
        abilities: splitTokens(search.get("abilities") || "").filter(isAbility),
      });
    }
    navigate({ ...location, search: "" }, { replace: true });
  }, [search, location]);

  useEffect(() => {
    store.update({
      types: removeInvalidOffenseTypesForGeneration(
        generation,
        store.get().types,
      ),
    });
  }, [generation]);

  const listLength = coverageTypes?.length ?? 0;
  const listLengthFormatted = listLength.toLocaleString(i18n.languages);

  const specialMovesOptions: CheckboxGroupOption<SpecialMove>[] = [
    {
      id: "thousand_arrows",
      name: t(`offense.specialMoves.names.thousand_arrows`),
    },
    {
      id: "freeze-dry",
      name: t(`offense.specialMoves.names.freeze-dry`),
    },
    {
      id: "flying_press",
      name: t(`offense.specialMoves.names.flying_press`),
    },
  ] as const;
  specialMovesOptions.sort((a, b) => {
    return compare(a.name, b.name);
  });

  const abilitiesOptions: CheckboxGroupOption<AbilityName>[] = [
    {
      id: "tinted_lens",
      name: t(`defense.abilityNames.tinted_lens`),
    },
    { id: "scrappy", name: t(`defense.abilityNames.scrappy`) },
  ] as const;
  abilitiesOptions.sort((a, b) => {
    return compare(a.name, b.name);
  });

  function resetOffense(): void {
    store.update({ types: [], abilities: [], specialMoves: [] });
    navigate({ ...location, search: "" }, { replace: true });
  }

  useEffect(() => {
    if (!hasAbilities(settings.versionGroup)) {
      store.update({ abilities: [] });
    }
  }, [settings.versionGroup]);

  const permalink = new URL(window.location.href);
  if (offenseTypes.length > 0) {
    permalink.searchParams.set("types", offenseTypes.join(" "));
  }
  if (abilities.length > 0) {
    permalink.searchParams.set("abilities", abilities.join(" "));
  }
  if (specialMoves.length > 0) {
    permalink.searchParams.set("moves", specialMoves.join(" "));
  }

  return (
    <main className={clsx(styles.root, "content-wide center")}>
      <PageTitle
        title={
          mode === "single"
            ? t("offense.mode.single")
            : t("offense.mode.combination")
        }
      />

      <Flex direction="column" gap="xlarge">
        <Flex direction="column" gap="medium">
          <FancyText tag="h2" fontSize="large" fontWeight="medium">
            <Str id="offense.chooseTypes" />
          </FancyText>
          <MultiTypeSelector
            versionGroup={settings.versionGroup}
            value={offenseTypes}
            onChange={(types) => store.update({ types })}
            limit={typeLimit}
          />
        </Flex>
        <Flex direction="column" gap="small">
          <FancyText tag="h2" fontSize="large" fontWeight="medium">
            <Str id="offense.specialMoves.choose" />
          </FancyText>
          <CheckboxGroup
            options={specialMovesOptions}
            value={specialMoves}
            onChange={(specialMoves) => {
              store.update({ specialMoves });
            }}
          />
        </Flex>
        {hasAbilities(settings.versionGroup) && (
          <Flex direction="column" gap="small">
            <FancyText tag="h2" fontSize="large" fontWeight="medium">
              <Str id="offense.abilities.choose" />
            </FancyText>
            <CheckboxGroup
              options={abilitiesOptions}
              value={abilities}
              onChange={(abilities) => {
                store.update({ abilities });
              }}
            />
          </Flex>
        )}

        <Flex direction="column" gap="small">
          <Flex gap="medium" wrap>
            <CopyButton text={permalink.href}>
              <Str id="general.copyLink" />
            </CopyButton>
            <ClearChoices onClick={resetOffense} />
          </Flex>
        </Flex>
      </Flex>
      <Flex direction="column" gap="large">
        <Flex hidden={settings.battleVariant !== "inverse_battle"}>
          <PlainBadge>
            <Str id="more.settings.battleVariant.values.inverse_battle" />
          </PlainBadge>
        </Flex>
        <Matchups
          battleVariant={settings.battleVariant}
          kind={
            mode === "combination" ? "offense-combination" : "offense-single"
          }
          versionGroup={settings.versionGroup}
          types={offenseTypes}
          ability="none"
          teraType={Type.none}
          specialMoves={specialMoves}
          offenseAbilities={abilities}
        />

        <Flex flex="auto" />

        <Flex direction="column" gap="small">
          <FancyText tag="h2" fontSize="large" fontWeight="medium">
            <Str id="offense.coverage.heading" />
          </FancyText>
          <Flex direction="row" align="center" gap="medium">
            <FancyLink to="/settings/">
              <Flex gap="small" align="center">
                <IconSettings size={16} />
                <FancyText tag="span" fontSize="medium" fontWeight="medium">
                  {versionGroupName}
                </FancyText>
              </Flex>
            </FancyLink>
          </Flex>
          <Card size="small">
            <Flex direction="column" gap="large">
              <DexCoverage
                battleVariant={settings.battleVariant}
                versionGroup={settings.versionGroup}
                coverageTypes={coverageTypes ?? fallbackCoverageTypes}
                types={offenseTypes}
                isLoading={isLoading}
                offenseAbilities={abilities}
                specialMoves={specialMoves}
              />
            </Flex>
          </Card>
          <Flex direction="row" align="center" gap="medium" justify="flex-end">
            <FancyLink to="/offense/coverage/">
              <Flex gap="small" align="center">
                <IconEdit size={16} />
                <FancyText tag="span" fontSize="small">
                  <Str id="offense.coverage.edit" />{" "}
                  <span>({listLengthFormatted})</span>
                </FancyText>
              </Flex>
            </FancyLink>
            <FancyText tag="div" fontWeight="medium"></FancyText>
          </Flex>
        </Flex>
      </Flex>
    </main>
  );
}
