import { ReactNode } from "react";
import { MatchupKey } from "../misc/data-matchups";
import {
  IconImmune,
  IconNeutral,
  IconResist,
  IconResist2,
  IconWeak,
  IconWeak2,
} from "./icons";

export function EffectivenessSymbol({
  value,
}: {
  value: MatchupKey;
}): ReactNode {
  switch (value) {
    default:
      return "???";
    case "extremelyEffective":
      return <IconWeak2 />;
    case "superEffective":
      return <IconWeak />;
    case "effective":
      return <IconNeutral />;
    case "notVeryEffective":
      return <IconResist />;
    case "mostlyIneffective":
      return <IconResist2 />;
    case "hasNoEffect":
      return <IconImmune />;
  }
}
