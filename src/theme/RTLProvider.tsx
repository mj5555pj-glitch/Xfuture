import { ReactNode } from 'react';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';

// Create Emotion cache for Right-To-Left (RTL) layout
const cacheRtl = createCache({
  key: 'muirtl',
  stylisPlugins: [prefixer, rtlPlugin],
});

interface RTLProviderProps {
  children: ReactNode;
}

/**
 * RTLProvider injects the stylis-plugin-rtl into Emotion,
 * allowing Material UI to correctly flip components for RTL layouts.
 */
export function RTLProvider({ children }: RTLProviderProps) {
  return (
    <CacheProvider value={cacheRtl}>
      {children}
    </CacheProvider>
  );
}
