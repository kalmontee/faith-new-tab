import { Suspense, Fragment } from 'react';
import { m } from 'framer-motion';

import { resolveModules } from '@/shared/lib/module-registry';
import { useSettingsStore } from '@/shared/store/settings-store';
import { cardVariants, useEntranceAnimation } from './entrance';

export function ModuleRenderer() {
  const moduleStates = useSettingsStore((s) => s.moduleStates);
  const shouldAnimate = useEntranceAnimation();
  const modules = resolveModules(moduleStates).filter((mod) => mod.enabled);

  return (
    <Fragment>
      {modules.map((mod, index) => (
        <Suspense key={mod.id} fallback={null}>
          <m.div
            style={{ gridArea: mod.gridArea }}
            custom={index}
            initial={shouldAnimate ? 'hidden' : false}
            animate="visible"
            variants={cardVariants}
          >
            <mod.component />
          </m.div>
        </Suspense>
      ))}
    </Fragment>
  );
}
