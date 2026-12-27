import { clsx } from "clsx";
import { Fragment, ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import * as v from "valibot";
import { ClearChoices } from "../components/ClearChoices";
import { CopyButton } from "../components/CopyButton";
import { FancyText } from "../components/FancyText";
import { Flex } from "../components/Flex";
import { Matchups } from "../components/Matchups";
import { MultiTypeSelector } from "../components/MultiTypeSelector";
import { PageTitle } from "../components/PageTitle";
import { PlainBadge } from "../components/PlainBadge";
import { Select } from "../components/Select";
import { SelectDivider } from "../components/SelectDivider";
import { Str } from "../components/Str";
import { useSearch } from "../hooks/useSearch";
import { useSettings } from "../hooks/useSettings";
import { createStorage } from "../hooks/useStorage";
import {
  Type,
  abilities,
  abilityNameFromString,
  abilitySchema,
  types as allTypes,
  getTypeEmoji,
  hasAbilities,
  hasTeraTypes,
  typeSchema,
  typesFromString,
} from "../misc/data-types";
import styles from "./ScreenDefense.module.css";

const store = createStorage({
  key: "defense",
  storage: "session",
  schema: v.object({
    types: v.fallback(v.optional(v.array(typeSchema), []), []),
    teraType: v.fallback(v.optional(typeSchema, Type.none), Type.none),
    ability: v.fallback(v.optional(abilitySchema, "none"), "none"),
  }),
});

export function ScreenDefense(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const settings = useSettings();
  const search = useSearch();

  const { types, teraType, ability } = store.useStorage();

  useEffect(() => {
    store.update({
      types: store.get().types.slice(0, Number(settings.typeCount)),
    });
  }, [settings.typeCount]);

  useEffect(() => {
    if (!location.search) {
      return;
    }
    if (search.has("types")) {
      const raw = search.get("types");
      store.update({
        types: raw
          ? typesFromString(raw).slice(0, Number(settings.typeCount))
          : [],
      });
    }
    if (search.has("tera_type")) {
      store.update({
        teraType:
          typesFromString(search.get("tera_type") || "none")[0] ?? Type.none,
      });
    }
    if (search.has("ability")) {
      store.update({
        ability: abilityNameFromString(search.get("ability") || undefined),
      });
    }
    navigate({ ...location, search: "" }, { replace: true });
  }, [search, location]);

  const permalink = new URL(window.location.href);
  {
    permalink.searchParams.set("types", [...new Set(types)].join(" "));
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

  function resetDefense(): void {
    store.update({ types: [], teraType: Type.none, ability: "none" });
    navigate({ ...location, search: "" }, { replace: true });
  }

  useEffect(() => {
    if (!hasAbilities(settings.versionGroup)) {
      store.update({ ability: "none" });
    }
    if (!hasTeraTypes(settings.versionGroup)) {
      store.update({ teraType: Type.none });
    }
  }, [settings.versionGroup]);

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
            versionGroup={settings.versionGroup}
            value={types}
            onChange={(types) => {
              store.update({ types });
            }}
            limit={Number(settings.typeCount)}
          />
        </Flex>

        <Flex direction="column" gap="large">
          <div className={styles.selectGroup}>
            {hasAbilities(settings.versionGroup) && (
              <Select
                label={t("defense.chooseAbility")}
                value={ability}
                onChange={(event) => {
                  store.update({
                    ability: abilityNameFromString(event.target.value),
                  });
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

            {hasTeraTypes(settings.versionGroup) && (
              <Select
                label={t("defense.chooseTeraType")}
                value={teraType}
                onChange={(event) => {
                  store.update({
                    teraType:
                      typesFromString(event.target.value)[0] ?? Type.none,
                  });
                }}
              >
                <option value="">{t("types.none")}</option>
                <SelectDivider />
                {allTypes.flatMap((name) => {
                  return (
                    <Fragment key={name}>
                      {/* Add dividers before these types, to ease reading */}
                      {name === "fire" || name === "stellar" ? (
                        <SelectDivider />
                      ) : null}
                      <option
                        value={name}
                      >{`${t(`types.${name}`)} ${getTypeEmoji(name)}`}</option>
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
        <Flex hidden={settings.battleVariant !== "inverse_battle"}>
          <PlainBadge>
            <Str id="more.settings.battleVariant.values.inverse_battle" />
          </PlainBadge>
        </Flex>

        <Matchups
          kind="defense"
          battleVariant={settings.battleVariant}
          versionGroup={settings.versionGroup}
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
