import { useTranslation } from "react-i18next";
import { useSettings } from "./useSettings";

export function useComputedLanguage(): string {
  const { i18n } = useTranslation();
  const settings = useSettings();
  return settings.language || i18n.language;
}
