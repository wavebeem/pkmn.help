import { Str } from "../components/Str";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { FancyText } from "../components/FancyText";
import { Flex } from "../components/Flex";
import { PageTitle } from "../components/PageTitle";
import { Section } from "../components/Section";
import styles from "./ScreenPokedexHelp.module.css";

export function ScreenPokedexHelp(): ReactNode {
  const { t } = useTranslation();
  return (
    <main className="center content-wide">
      <Flex flex="auto" padding="medium" />
      <Flex flex="auto" padding="small" />
      <Flex
        className="content-narrow"
        direction="column"
        gap="xlarge"
        padding="large"
      >
        <Flex direction="column" gap="large">
          <PageTitle title={t("pokedexHelp.title")} />

          <Section
            heading={
              <FancyText tag="h2" fontSize="large" fontWeight="medium">
                <Str id="pokedexHelp.searchByName.heading" />
              </FancyText>
            }
          >
            <FancyText tag="p">
              <Str id="pokedexHelp.searchByName.description" />
            </FancyText>
          </Section>
        </Flex>

        <Section
          heading={
            <FancyText tag="h2" fontSize="large" fontWeight="medium">
              <Str id="pokedexHelp.searchByNumber.heading" />
            </FancyText>
          }
        >
          <FancyText tag="p">
            <Str id="pokedexHelp.searchByNumber.description" />
          </FancyText>
        </Section>

        <Section
          heading={
            <FancyText tag="h2" fontSize="large" fontWeight="medium">
              <Str id="pokedexHelp.searchByType.heading" />
            </FancyText>
          }
        >
          <FancyText tag="p">
            <Str id="pokedexHelp.searchByType.description" />
          </FancyText>

          <FancyText tag="p">
            <code className={styles.code}>
              <Str id="pokedexHelp.searchExamples.type.query" />
            </code>
          </FancyText>
          <FancyText tag="p">
            <Str id="pokedexHelp.searchExamples.type.description" />
          </FancyText>

          <FancyText tag="p">
            <code className={styles.code}>
              <Str id="pokedexHelp.searchExamples.doubleType.query" />
            </code>
          </FancyText>
          <FancyText tag="p">
            <Str id="pokedexHelp.searchExamples.doubleType.description" />
          </FancyText>

          <FancyText tag="p">
            <code className={styles.code}>
              <Str id="pokedexHelp.searchExamples.singleType.query" />
            </code>
          </FancyText>
          <FancyText tag="p">
            <Str id="pokedexHelp.searchExamples.singleType.description" />
          </FancyText>
        </Section>
      </Flex>
    </main>
  );
}
