import type { ReactElement, ReactNode } from "react";
import { Trans as I18nextTrans, useTranslation } from "react-i18next";
import styles from "./Str.module.css";

type TransProps = {
  id: string;
  values?: Record<string, string | number>;
  components?: Record<string, ReactElement>;
};

export function Str({ id, values, components }: TransProps): ReactNode {
  const { t } = useTranslation();
  // Add a wrapper element so that translation extensions and browser features
  // that replace plain text nodes with <font> tags don't crash the DOM API when
  // replaceChild tries to run on a mutated DOM.
  return (
    <span className={styles.root}>
      {components ? (
        <I18nextTrans i18nKey={id} values={values} components={components} />
      ) : (
        t(id, values)
      )}
    </span>
  );
}
