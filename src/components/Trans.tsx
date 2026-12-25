import type { ReactElement, ReactNode } from "react";
import { Trans as I18nextTrans, useTranslation } from "react-i18next";
import styles from "./Trans.module.css";
import type enJson from "../../public/locales/en.json";
import type { Paths } from "type-fest";

export type TranslationKey = Paths<
  typeof enJson,
  {
    leavesOnly: true;
    // depth: 5;
  }
>;

type TransProps = {
  k: TranslationKey;
  values?: Record<string, string | number>;
  components?: Record<string, ReactElement>;
};

export function Trans({ k, values, components }: TransProps): ReactNode {
  const { t } = useTranslation();
  // Add a wrapper element so that translation extensions and browser features
  // that replace plain text nodes with <font> tags don't crash the DOM API when
  // replaceChild tries to run on a mutated DOM.
  return (
    <span className={styles.root}>
      {components ? (
        <I18nextTrans i18nKey={k} values={values} components={components} />
      ) : (
        t(k, values)
      )}
    </span>
  );
}
