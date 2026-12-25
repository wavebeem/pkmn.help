import { Str } from "./Str";
import { clsx } from "clsx";
import { MouseEvent, ReactNode, useCallback } from "react";
import { NavLink } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import { FancyText } from "./FancyText";
import styles from "./PageNav.module.css";
import {
  IconAbout,
  IconDefenseSolo,
  IconDefenseTeam,
  IconOffenseDual,
  IconOffenseSingle,
  IconPokedex,
  IconSettings,
} from "./icons";

export type PageNavProps = {
  position: "left" | "right";
};

export function PageNav({ position }: PageNavProps): ReactNode {
  const tabClass = clsx(styles.tab, "active-darken-background focus-toggle");
  const { needsAppUpdate, closeMenu } = useAppContext();

  const onNavLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.currentTarget.getAttribute("aria-current") === "page") {
        closeMenu();
      }
    },
    [closeMenu],
  );

  return (
    <nav className={styles.tabBar} data-position={position}>
      <FancyText
        tag="span"
        className={styles.tabSection}
        fontWidth="condensed"
        allCaps
      >
        <Str id="navigation.offense" />
      </FancyText>
      <NavLink
        onClick={onNavLinkClick}
        className={tabClass}
        end
        to="/offense/single/"
      >
        <IconOffenseSingle size={24} />
        <span className={styles.label}>
          <Str id="offense.mode.single" />
        </span>
      </NavLink>
      <NavLink
        onClick={onNavLinkClick}
        className={tabClass}
        end
        to="/offense/dual/"
      >
        <IconOffenseDual size={24} />
        <span className={styles.label}>
          <Str id="offense.mode.combination" />
        </span>
      </NavLink>
      <FancyText
        tag="span"
        className={styles.tabSection}
        fontWidth="condensed"
        allCaps
      >
        <Str id="navigation.defense" />
      </FancyText>
      <NavLink
        onClick={onNavLinkClick}
        className={tabClass}
        end
        to="/defense/solo/"
      >
        <IconDefenseSolo size={24} />
        <span className={styles.label}>
          <Str id="defense.mode.solo" />
        </span>
      </NavLink>
      <NavLink
        onClick={onNavLinkClick}
        className={tabClass}
        end
        to="/defense/team/"
      >
        <IconDefenseTeam size={24} />
        <span className={styles.label}>
          <Str id="defense.mode.team" />
        </span>
      </NavLink>
      <FancyText
        tag="span"
        className={styles.tabSection}
        fontWidth="condensed"
        allCaps
      >
        <Str id="navigation.other" />
      </FancyText>
      <NavLink onClick={onNavLinkClick} className={tabClass} end to="/pokedex/">
        <IconPokedex size={24} />
        <span className={styles.label}>
          <Str id="navigation.pokedex" />
        </span>
      </NavLink>
      <NavLink
        onClick={onNavLinkClick}
        className={tabClass}
        end
        to="/settings/"
      >
        <IconSettings size={24} />
        <span className={styles.label}>
          <Str id="navigation.settings" />
        </span>
      </NavLink>
      <NavLink
        onClick={onNavLinkClick}
        className={clsx(tabClass, needsAppUpdate && styles.pleaseUpdate)}
        end
        to="/about/"
      >
        <IconAbout size={24} />
        <span className={styles.label}>
          <Str id="navigation.about" />
        </span>
      </NavLink>
    </nav>
  );
}
