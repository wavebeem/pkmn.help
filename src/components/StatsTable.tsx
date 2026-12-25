import { Str } from "./Str";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { typeColor } from "../misc/colors";
import { Pokemon, Type } from "../misc/data-types";
import { FancyText } from "./FancyText";
import { Meter } from "./Meter";
import styles from "./StatsTable.module.css";

const statMax = 255;

export interface StatsTableProps {
  pokemon: Pokemon;
}

export function StatsTable({ pokemon }: StatsTableProps): ReactNode {
  const { hp, attack, defense, spAttack, spDefense, speed } = pokemon;
  const total = hp + attack + defense + spAttack + spDefense + speed;
  const { t } = useTranslation();
  return (
    <div className={styles.root}>
      <FancyText
        tag="div"
        fontSize="small"
        title={t("pokedex.stats.hpLong")}
        aria-label={t("pokedex.stats.hpLong")}
      >
        <Str id="pokedex.stats.hp" />
      </FancyText>
      <FancyText
        tag="div"
        textAlign="right"
        fontWeight="medium"
        fontSize="small"
      >
        {hp}
      </FancyText>
      <Meter max={statMax} value={hp} color={typeColor(Type.fire)} />

      <FancyText
        tag="div"
        fontSize="small"
        title={t("pokedex.stats.attackLong")}
        aria-label={t("pokedex.stats.attackLong")}
      >
        <Str id="pokedex.stats.attack" />
      </FancyText>
      <FancyText
        tag="div"
        textAlign="right"
        fontWeight="medium"
        fontSize="small"
      >
        {attack}
      </FancyText>
      <Meter max={statMax} value={attack} color={typeColor(Type.fighting)} />

      <FancyText
        tag="div"
        fontSize="small"
        title={t("pokedex.stats.defenseLong")}
        aria-label={t("pokedex.stats.defenseLong")}
      >
        <Str id="pokedex.stats.defense" />
      </FancyText>
      <FancyText
        tag="div"
        textAlign="right"
        fontWeight="medium"
        fontSize="small"
      >
        {defense}
      </FancyText>
      <Meter max={statMax} value={defense} color={typeColor(Type.electric)} />

      <FancyText
        tag="div"
        fontSize="small"
        title={t("pokedex.stats.specialAttackLong")}
        aria-label={t("pokedex.stats.specialAttackLong")}
      >
        <Str id="pokedex.stats.specialAttack" />
      </FancyText>
      <FancyText
        tag="div"
        textAlign="right"
        fontWeight="medium"
        fontSize="small"
      >
        {spAttack}
      </FancyText>
      <Meter max={statMax} value={spAttack} color={typeColor(Type.grass)} />

      <FancyText
        tag="div"
        fontSize="small"
        title={t("pokedex.stats.specialDefenseLong")}
        aria-label={t("pokedex.stats.specialDefenseLong")}
      >
        <Str id="pokedex.stats.specialDefense" />
      </FancyText>
      <FancyText
        tag="div"
        textAlign="right"
        fontWeight="medium"
        fontSize="small"
      >
        {spDefense}
      </FancyText>
      <Meter max={statMax} value={spDefense} color={typeColor(Type.water)} />

      <FancyText
        tag="div"
        fontSize="small"
        title={t("pokedex.stats.speedLong")}
        aria-label={t("pokedex.stats.speedLong")}
      >
        <Str id="pokedex.stats.speed" />
      </FancyText>
      <FancyText
        tag="div"
        textAlign="right"
        fontWeight="medium"
        fontSize="small"
      >
        {speed}
      </FancyText>
      <Meter max={statMax} value={speed} color={typeColor(Type.poison)} />

      <FancyText
        tag="div"
        fontSize="small"
        title={t("pokedex.stats.totalLong")}
        aria-label={t("pokedex.stats.totalLong")}
      >
        <Str id="pokedex.stats.total" />
      </FancyText>
      <FancyText
        tag="div"
        textAlign="right"
        fontWeight="medium"
        fontSize="small"
      >
        {total}
      </FancyText>
      <Meter max={statMax} value={0} trackAlpha={0} />
    </div>
  );
}
