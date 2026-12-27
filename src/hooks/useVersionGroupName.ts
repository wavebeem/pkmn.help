import { useTranslation } from "react-i18next";
import { getVersionGroupName } from "../misc/versionGroup";
import { useSettings } from "./useSettings";

export function useVersionGroupName(): string {
  const settings = useSettings();
  const { t } = useTranslation();
  return getVersionGroupName({
    versionGroup: settings.versionGroup,
    language: settings.language,
    t,
  });
}
