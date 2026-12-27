import { Str } from "../components/Str";
import { Fragment, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { FancyLink } from "../components/FancyLink";
import { Flex } from "../components/Flex";
import { PageTitle } from "../components/PageTitle";
import { RadioGroup } from "../components/RadioGroup";
import { Select } from "../components/Select";
import { getDesiredLanguage, isLang } from "../misc/detectLanguage";
import {
  formatLanguageCompletion,
  officialLanguages,
  showLang,
  unofficialLanguages,
} from "../misc/lang";
import versionsData from "../../data/versions.json" with { type: "json" };
import { pickTranslation } from "../misc/pickTranslation";
import { getVersionGroupName } from "../misc/versionGroup";
import { useSettings, updateSettings } from "../hooks/useSettings";

function formatOptgroupLabel(label: string) {
  return `— ${label} ————`;
}

export function ScreenSettings(): ReactNode {
  const { t, i18n } = useTranslation();
  const settings = useSettings();
  const autoLang = getDesiredLanguage() || "en";

  return (
    <main className="center content-wide">
      <Flex
        className="content-narrow"
        direction="column"
        gap="large"
        padding="large"
      >
        <PageTitle title={t("navigation.settings")} />

        <Flex direction="column" gap="large">
          <Select
            label={t("more.settings.language.label")}
            value={settings.language}
            helpText={
              <>
                Please{" "}
                <FancyLink to="/translation/">help me translate</FancyLink> this
                site. <span aria-hidden="true">🌎</span>
              </>
            }
            onChange={(event) => {
              updateSettings({ language: event.target.value });
              i18n.changeLanguage(settings.language);
            }}
          >
            <optgroup
              label={formatOptgroupLabel(t("more.settings.language.default"))}
            >
              <option value="">
                {`* ${showLang(autoLang)} (${formatLanguageCompletion(autoLang)})`}
              </option>
            </optgroup>
            <optgroup
              label={formatOptgroupLabel(t("more.settings.language.official"))}
            >
              {officialLanguages.map((lang) => {
                if (!isLang(lang)) {
                  throw new Error(`${lang} is not a valid language`);
                }
                return (
                  <option value={lang} key={lang}>
                    {`${showLang(lang)} (${formatLanguageCompletion(lang)})`}
                  </option>
                );
              })}
            </optgroup>
            <optgroup
              label={formatOptgroupLabel(
                t("more.settings.language.unofficial"),
              )}
            >
              {unofficialLanguages.map((lang) => {
                if (!isLang(lang)) {
                  throw new Error(`${lang} is not a valid language`);
                }
                return (
                  <option value={lang} key={lang}>
                    {`${showLang(lang)} (${formatLanguageCompletion(lang)})`}
                  </option>
                );
              })}
            </optgroup>
          </Select>

          <Select
            label={t("more.settings.versionGroup.label")}
            value={settings.versionGroup}
            helpText={<Str id="more.settings.versionGroup.help" />}
            onChange={(event) => {
              updateSettings({ versionGroup: event.target.value as any });
            }}
          >
            <option value="">
              {t("more.settings.versionGroup.values.all")}
            </option>
            {Object.entries(versionsData.generationsToVersionGroups)
              .toReversed()
              .map(([gen, vgs]) => {
                const groupLabel = pickTranslation(
                  (versionsData.generationNames as any)[gen],
                  settings.language,
                );
                return (
                  <Fragment key={gen}>
                    <optgroup label={formatOptgroupLabel(groupLabel)}>
                      {vgs.toReversed().map((vg) => {
                        const vgn = getVersionGroupName({
                          versionGroup: vg,
                          language: settings.language,
                          t,
                        });
                        return (
                          <option key={vg} value={vg}>
                            {vgn}
                          </option>
                        );
                      })}
                    </optgroup>
                  </Fragment>
                );
              })}
          </Select>

          <RadioGroup
            label={t("more.settings.theme.label")}
            value={settings.theme}
            helpText={t("more.settings.theme.help")}
            options={[
              {
                value: "auto",
                label: t(`more.settings.theme.values.auto`),
              },
              {
                value: "light",
                label: t(`more.settings.theme.values.light`),
              },
              {
                value: "dark",
                label: t(`more.settings.theme.values.dark`),
              },
              {
                value: "night",
                label: t(`more.settings.theme.values.night`),
              },
            ]}
            onChange={(option) => {
              updateSettings({ theme: option.value });
            }}
          />

          <RadioGroup
            label={t("more.settings.typeCount.label")}
            value={settings.typeCount}
            helpText={t("more.settings.typeCount.help")}
            onChange={(option) => {
              updateSettings({ typeCount: option.value });
            }}
            options={[
              {
                value: "2",
                label: t("more.settings.typeCount.values.2"),
              },
              {
                value: "3",
                label: t("more.settings.typeCount.values.3"),
              },
            ]}
          />

          <RadioGroup
            label={t("more.settings.battleVariant.label")}
            value={settings.battleVariant}
            helpText={t("more.settings.battleVariant.help")}
            onChange={(option) => {
              updateSettings({ battleVariant: option.value });
            }}
            options={[
              {
                value: "regular",
                label: t("more.settings.battleVariant.values.regular"),
              },
              {
                value: "inverse_battle",
                label: t("more.settings.battleVariant.values.inverse_battle"),
              },
            ]}
          />
        </Flex>
      </Flex>
    </main>
  );
}
