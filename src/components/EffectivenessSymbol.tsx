import { ReactNode } from "react";
import { MatchupKey } from "../misc/data-matchups";
import {
  IconHasNoEffect,
  IconEffective,
  IconNotVeryEffective,
  IconMostlyIneffective,
  IconSuperEffective,
  IconExtremelyEffective,
} from "./icons";
import { assertNever } from "../misc/assertNever";

export function EffectivenessSymbol({
  value,
}: {
  value: MatchupKey;
}): ReactNode {
  switch (value) {
    default:
      return assertNever(value);
    case "extremelyEffective":
      return <IconExtremelyEffective />;
    case "superEffective":
      return <IconSuperEffective />;
    case "effective":
      return <IconEffective />;
    case "notVeryEffective":
      return <IconNotVeryEffective />;
    case "mostlyIneffective":
      return <IconMostlyIneffective />;
    case "hasNoEffect":
      return <IconHasNoEffect />;
  }
}
