import { Str } from "../components/Str";
import { clsx } from "clsx";
import { Fragment, ReactNode, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { useSessionStorage } from "usehooks-ts";
import { ClearChoices } from "../components/ClearChoices";
import { CopyButton } from "../components/CopyButton";
import { FancyText } from "../components/FancyText";
import { Flex } from "../components/Flex";
import { Matchups } from "../components/Matchups";
import { MultiTypeSelector } from "../components/MultiTypeSelector";
import { PageTitle } from "../components/PageTitle";
import { Select } from "../components/Select";
import { SelectDivider } from "../components/SelectDivider";
import { useSearch } from "../hooks/useSearch";
import { useTypeCount } from "../hooks/useTypeCount";
import {
  AbilityName,
  Type,
  abilities,
  abilityNameFromString,
  types as allTypes,
  hasAbilities,
  hasTeraTypes,
  typesFromString,
} from "../misc/data-types";
import styles from "./ScreenDefense.module.css";
import { useBattleVariant } from "../hooks/useBattleVariant";
import { PlainBadge } from "../components/PlainBadge";
import { useVersionGroup } from "../hooks/useVersionGroup";

export function ScreenDefense(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [typeCount] = useTypeCount();
  const search = useSearch();
  const [battleVariant] = useBattleVariant();

  const [types, setTypes] = useSessionStorage<Type[]>("defense.types", []);
  const [teraType, setTeraType] = useSessionStorage<Type>(
    "defense.teraType",
    Type.none,
  );
  const [ability, setAbility] = useSessionStorage<AbilityName>(
    "defense.ability",
    "none",
  );

  useEffect(() => {
    setTypes((types) => types.slice(0, Number(typeCount)));
  }, [typeCount]);

  useEffect(() => {
    if (!location.search) {
      return;
    }
    if (search.has("types")) {
      setTypes(
        typesFromString(search.get("types") || "normal").slice(
          0,
          Number(typeCount),
        ),
      );
    }
    if (search.has("tera_type")) {
      setTeraType(typesFromString(search.get("tera_type") || "none")[0]);
    }
    if (search.has("ability")) {
      setAbility(abilityNameFromString(search.get("ability") || undefined));
    }
    navigate({ ...location, search: "" }, { replace: true });
  }, [search, location]);

  const permalink = new URL(window.location.href);
  {
    const typesSet = [...new Set(types)];
    if (typesSet.length >= 0) {
      permalink.searchParams.set("types", typesSet.join(" "));
    }
    if (ability) {
      permalink.searchParams.set("ability", ability);
    }
    if (teraType) {
      permalink.searchParams.set("tera_type", teraType);
    }
  }

  // Sort names alphabetically and remove "none" since we put that first
  // manually and add a divider after it
  const sortedAbilityNames = strongKeys(abilities)
    .filter((name) => {
      return !(name === "none" || name === "scrappy" || name === "tinted_lens");
    })
    .sort((a, b) => {
      const ta = t(`defense.abilityNames.${a}`);
      const tb = t(`defense.abilityNames.${b}`);
      return ta.localeCompare(tb);
    });

  const resetDefense = useCallback((): void => {
    setTypes([]);
    setTeraType(Type.none);
    setAbility("none");
    navigate({ ...location, search: "" }, { replace: true });
  }, [setTypes, setTeraType, setAbility, navigate, location]);

  const [versionGroup] = useVersionGroup();

  useEffect(() => {
    if (!hasAbilities(versionGroup)) {
      setAbility("none");
    }
    if (!hasTeraTypes(versionGroup)) {
      setTeraType("none");
    }
  }, [versionGroup]);

  return (
    <main className={clsx(styles.root, "content-wide center")}>
      <PageTitle title={t("defense.mode.solo")} />

      <Flex direction="column" gap="xlarge">
        <Flex direction="column" gap="medium">
          <FancyText tag="h2" fontSize="large" fontWeight="medium">
            <Str id="defense.chooseTypes" />
          </FancyText>
          <MultiTypeSelector
            hideStellar
            versionGroup={versionGroup}
            value={types}
            onChange={setTypes}
            limit={Number(typeCount)}
          />
        </Flex>

        <Flex direction="column" gap="large">
          <div className={styles.selectGroup}>
            {hasAbilities(versionGroup) && (
              <Select
                label={t("defense.chooseAbility")}
                value={ability}
                onChange={(event) => {
                  setAbility(abilityNameFromString(event.target.value));
                }}
              >
                <option value="">{t("defense.abilityNames.none")}</option>
                <SelectDivider />
                {sortedAbilityNames.map((name) => {
                  return (
                    <option key={name} value={name}>
                      {t(`defense.abilityNames.${name}`)}
                    </option>
                  );
                })}
              </Select>
            )}

            {hasTeraTypes(versionGroup) && (
              <Select
                label={t("defense.chooseTeraType")}
                value={teraType}
                onChange={(event) => {
                  setTeraType(typesFromString(event.target.value)[0]);
                }}
              >
                <option value="">{t("types.none")}</option>
                <SelectDivider />
                {allTypes.flatMap((name) => {
                  return (
                    <Fragment key={name}>
                      {name === "fire" || name === "stellar" ? (
                        <SelectDivider />
                      ) : null}
                      <option value={name}>{t(`types.${name}`)}</option>
                    </Fragment>
                  );
                })}
              </Select>
            )}
          </div>
        </Flex>

        <Flex gap="medium" wrap>
          <CopyButton text={permalink.href}>
            <Str id="general.copyLink" />
          </CopyButton>
          <ClearChoices onClick={resetDefense} />
        </Flex>
      </Flex>

      <Flex direction="column" gap="large">
        <Flex hidden={battleVariant !== "inverse_battle"}>
          <PlainBadge>
            <Str id="more.settings.battleVariant.values.inverse_battle" />
          </PlainBadge>
        </Flex>

        <Matchups
          kind="defense"
          battleVariant={battleVariant}
          versionGroup={versionGroup}
          types={types}
          ability={ability}
          teraType={teraType}
          offenseAbilities={[]}
          specialMoves={[]}
        />
      </Flex>
    </main>
  );
}

function strongKeys<TObject extends object>(
  object: TObject,
): (keyof TObject)[] {
  return Object.keys(object) as any;
}
