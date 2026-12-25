import { Str } from "./Str";
import { ReactNode } from "react";
import { Button } from "./Button";
import { IconReset } from "./icons";

export interface ClearChoicesProps {
  onClick: () => void;
}

export function ClearChoices({ onClick }: ClearChoicesProps): ReactNode {
  return (
    <Button type="button" size="small" variant="outlined" onClick={onClick}>
      <IconReset size={16} />
      <Str id="general.clearChoices" />
    </Button>
  );
}
