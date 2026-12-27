import { Generation } from "../misc/data-generations";
import { useSettings } from "./useSettings";
import { versionGroupToGeneration } from "../misc/versionGroupToGeneration";

export function useGeneration(): Generation {
  const settings = useSettings();
  return versionGroupToGeneration(settings.versionGroup);
}
