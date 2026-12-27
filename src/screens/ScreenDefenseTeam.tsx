import { clsx } from "clsx";
import { Fragment, ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import * as v from "valibot";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ClearChoices } from "../components/ClearChoices";
import { CopyButton } from "../components/CopyButton";
import { FancyText } from "../components/FancyText";
import { Flex } from "../components/Flex";
import { IconButton } from "../components/IconButton";
import { IconAdd, IconEdit, IconRemove } from "../components/icons";
import { MatchupsTeam } from "../components/MatchupsTeam";
import { MultiTypeSelector } from "../components/MultiTypeSelector";
import { PageTitle } from "../components/PageTitle";
import { PlainBadge } from "../components/PlainBadge";
import { Select } from "../components/Select";
import { SelectDivider } from "../components/SelectDivider";
import { Str } from "../components/Str";
import { useGeneration } from "../hooks/useGeneration";
import { useSearch } from "../hooks/useSearch";
import { useSettings } from "../hooks/useSettings";
import { createStorage } from "../hooks/useStorage";
import {
  Type,
  abilities,
  abilityNameFromString,
  abilitySchema,
  getTypeEmoji,
  hasAbilities,
  hasTeraTypes,
  normalizeTypes,
  removeInvalidDefenseTypesForGeneration,
  typeSchema,
  typesFromString,
  typesWithoutNone,
} from "../misc/data-types";
import styles from "./ScreenDefenseTeam.module.css";

const memberSchema = v.object({
  types: v.fallback(v.optional(v.array(typeSchema), []), []),
  teraType: v.fallback(v.optional(typeSchema, Type.none), Type.none),
  ability: v.fallback(v.optional(abilitySchema, "none"), "none"),
});

type Member = v.InferOutput<typeof memberSchema>;

const store = createStorage({
  key: "defenseTeam",
  storage: "session",
  schema: v.object({
    members: v.fallback(v.optional(v.array(memberSchema), []), []),
  }),
});

function newMember(types: Type[] = []): Member {
  return { types, teraType: Type.none, ability: "none" };
}

function mapMembers(fn: (member: Member, index: number) => Member): void {
  store.update({ members: store.get().members.map(fn) });
}

function updateMemberAt(index: number, patch: Partial<Member>): void {
  mapMembers((member, i) => (i === index ? { ...member, ...patch } : member));
}

export function ScreenDefenseTeam(): ReactNode {
  const settings = useSettings();
  const generation = useGeneration();
  const { t } = useTranslation();
  const search = useSearch();
  const navigate = useNavigate();
  const location = useLocation();
  const { members } = store.useStorage();
  const [teamIndex, setTeamIndex] = useState(-1);

  useEffect(() => {
    mapMembers((member) => ({
      ...member,
      types: member.types.slice(0, Number(settings.typeCount)),
    }));
  }, [settings.typeCount]);

  useEffect(() => {
    if (!location.search) {
      return;
    }
    const parseTypes = (str: string): Type[] =>
      typesFromString(str).slice(0, Number(settings.typeCount));
    let next = store.get().members;
    if (search.has("types")) {
      next = search.getAll("types").map((str) => newMember(parseTypes(str)));
    }
    if (search.has("add_types")) {
      next = [...next, newMember(parseTypes(search.get("add_types") || ""))];
    }
    if (search.has("tera")) {
      const teras = search.getAll("tera");
      next = next.map((member, i) => ({
        ...member,
        teraType: typesFromString(teras[i] || "none")[0] ?? Type.none,
      }));
    }
    if (search.has("abilities")) {
      const names = (search.get("abilities") || "")
        .split(/\s+/)
        .filter(Boolean);
      next = next.map((member, i) => ({
        ...member,
        ability: abilityNameFromString(names[i]) || "none",
      }));
    }
    store.update({ members: next });
    navigate({ ...location, search: "" }, { replace: true });
  }, [search, location]);

  useEffect(() => {
    mapMembers((member) => ({
      ...member,
      types: removeInvalidDefenseTypesForGeneration(generation, member.types),
    }));
  }, [generation]);

  useEffect(() => {
    if (!hasAbilities(settings.versionGroup)) {
      mapMembers((member) => ({ ...member, ability: "none" }));
    }
    if (!hasTeraTypes(settings.versionGroup)) {
      mapMembers((member) => ({ ...member, teraType: Type.none }));
    }
  }, [settings.versionGroup]);

  function resetTeam(): void {
    store.update({ members: [] });
    setTeamIndex(-1);
    navigate({ ...location, search: "" }, { replace: true });
  }

  const teamTypes = members.map((member) => member.types);
  const teamTeraTypes = members.map((member) => member.teraType);
  const teamAbilities = members.map((member) => member.ability);

  const permalink = new URL(window.location.href);
  {
    for (const member of members) {
      permalink.searchParams.append("types", member.types.join(" "));
      permalink.searchParams.append("tera", member.teraType);
    }
    if (members.length > 0) {
      permalink.searchParams.append("abilities", teamAbilities.join(" "));
    }
  }

  // Sort names alphabetically and remove "none" since we put that first
  // manually and add a divider after it
  const sortedAbilityNames = Object.keys(abilities)
    .filter((name) => name !== "none")
    .sort((a, b) => {
      const ta = t(`defense.abilityNames.${a}`);
      const tb = t(`defense.abilityNames.${b}`);
      return ta.localeCompare(tb);
    });

  return (
    <main className={clsx(styles.root, "content-wide center")}>
      <PageTitle title={t("defense.mode.team")} />

      <Flex direction="column" gap="xlarge">
        <Flex direction="column" gap="large">
          <Flex direction="column" gap="medium">
            <FancyText tag="h2" fontSize="large" fontWeight="medium">
              <Str id="defense.team.heading" />
            </FancyText>
            <Flex direction="column" gap="medium">
              {members.map(({ types, teraType, ability }, typeIndex) => {
                const name = String(typeIndex + 1);
                return (
                  <Card key={typeIndex} size="small">
                    <div className={styles.teamRow}>
                      <FancyText
                        tag="div"
                        fontWeight="medium"
                        tabularNums
                        className={styles.teamRowNumber}
                      >
                        #{name}
                      </FancyText>
                      <Flex wrap gap="small" className={styles.teamRowBadges}>
                        {types.length === 0 ? (
                          <PlainBadge>
                            <Str id="types.none" />
                          </PlainBadge>
                        ) : (
                          types.map((t) => <Badge key={t} type={t} />)
                        )}
                      </Flex>
                      <Flex gap="small" className={styles.teamRowIcons}>
                        <IconButton
                          title={t("defense.team.edit")}
                          aria-label={t("defense.team.edit")}
                          aria-pressed={typeIndex === teamIndex}
                          onClick={() => {
                            if (typeIndex === teamIndex) {
                              setTeamIndex(-1);
                            } else {
                              setTeamIndex(typeIndex);
                            }
                          }}
                        >
                          <IconEdit size={24} />
                        </IconButton>
                        <IconButton
                          title={t("defense.team.remove")}
                          aria-label={t("defense.team.remove")}
                          onClick={() => {
                            setTeamIndex(-1);
                            store.update({
                              members: members.filter(
                                (_, i) => i !== typeIndex,
                              ),
                            });
                          }}
                        >
                          <IconRemove size={24} />
                        </IconButton>
                      </Flex>
                    </div>
                    <Flex
                      hidden={typeIndex !== teamIndex}
                      direction="column"
                      gap="large"
                    >
                      <Flex direction="column" gap="medium">
                        <FancyText
                          tag="h3"
                          fontSize="large"
                          fontWeight="normal"
                          fontWidth="condensed"
                        >
                          <Str id="defense.chooseTypes" />
                        </FancyText>
                        <MultiTypeSelector
                          hideStellar
                          versionGroup={settings.versionGroup}
                          value={types}
                          onChange={(newTypes) => {
                            updateMemberAt(typeIndex, {
                              types: normalizeTypes(newTypes),
                            });
                          }}
                          limit={Number(settings.typeCount)}
                        />
                      </Flex>

                      {hasAbilities(settings.versionGroup) && (
                        <Select
                          label={t("defense.chooseAbility")}
                          value={ability}
                          onChange={(event) => {
                            const ability = abilityNameFromString(
                              event.target.value,
                            );
                            if (!ability) {
                              return;
                            }
                            updateMemberAt(typeIndex, { ability });
                          }}
                        >
                          <option value="">
                            {t("defense.abilityNames.none")}
                          </option>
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
                            const type = typesFromString(event.target.value)[0];
                            if (!type) {
                              return;
                            }
                            updateMemberAt(typeIndex, { teraType: type });
                          }}
                        >
                          <option value={Type.none}>{t("types.none")}</option>
                          <SelectDivider />

                          {typesWithoutNone.map((name) => {
                            return (
                              <Fragment key={name}>
                                {/* Add dividers before these types, to ease reading */}
                                {name === "fire" || name === "stellar" ? (
                                  <SelectDivider />
                                ) : null}
                                <option value={name}>
                                  {`${t(`types.${name}`)} ${getTypeEmoji(name)}`}
                                </option>
                              </Fragment>
                            );
                          })}
                        </Select>
                      )}
                    </Flex>
                  </Card>
                );
              })}
            </Flex>
          </Flex>
          <Flex>
            <Button
              variant="filled"
              onClick={() => {
                store.update({ members: [...members, newMember()] });
                setTeamIndex(members.length);
              }}
            >
              <IconAdd size={24} />
              <Str id="defense.team.add" />
            </Button>
          </Flex>
        </Flex>

        <Flex gap="medium" wrap>
          <CopyButton text={permalink.href}>
            <Str id="general.copyLink" />
          </CopyButton>
          <ClearChoices onClick={resetTeam} />
        </Flex>
      </Flex>

      <Flex direction="column" gap="xlarge">
        <Flex direction="column" gap="medium">
          <Flex hidden={settings.battleVariant !== "inverse_battle"}>
            <PlainBadge>
              <Str id="more.settings.battleVariant.values.inverse_battle" />
            </PlainBadge>
          </Flex>

          <FancyText tag="h2" fontSize="large" fontWeight="medium">
            <Str id="defense.team.tableHeading" />
          </FancyText>
          <MatchupsTeam
            battleVariant={settings.battleVariant}
            versionGroup={settings.versionGroup}
            typesList={teamTypes}
            teraTypes={teamTeraTypes}
            abilityList={teamAbilities}
          />
        </Flex>
      </Flex>
    </main>
  );
}
