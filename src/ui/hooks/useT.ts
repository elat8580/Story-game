import { useCallback } from 'react';
import { translate } from '../../i18n';
import { DB } from '../../data/world';
import { useApp } from '../../store/appStore';

export function useT() {
  const lang = useApp((s) => s.save.settings.lang);
  return useCallback((key: string, params?: Record<string, string | number>) => translate(lang, key, params), [lang]);
}

/** Localised display name of any content id (character, item or scene). */
export function useName() {
  const t = useT();
  return useCallback(
    (id: string) => {
      if (DB.characters[id]) return t(`char.${id}.name`);
      if (DB.items[id]) return t(`item.${id}.name`);
      if (DB.scenes[id]) return t(`scene.${id}.name`);
      return id;
    },
    [t],
  );
}
