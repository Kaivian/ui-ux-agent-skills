import { Suspense, lazy, useState } from 'react';
import type { OklchPrismProps } from './OklchPrismCanvas';
import { WebGLErrorBoundary, detectWebGL } from './webglSupport';

const OklchPrismCanvas = lazy(() => import('./OklchPrismCanvas'));

export function OklchPrism3D(props: OklchPrismProps) {
  const [webglReady] = useState(() => detectWebGL());

  const fallback = (
    <div className="lab-prism-fallback">
      <div className="lab-prism-ring" aria-hidden="true">
        <div className="lab-prism-core" />
      </div>
    </div>
  );

  return (
    <div className="lab-prism-stage" data-cursor="orbit">
      {webglReady ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <OklchPrismCanvas {...props} />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        fallback
      )}
      <div className="lab-prism-caption">
        <span>OKLCH Material Prism</span>
        <span>Accent {props.accentHex}</span>
      </div>
    </div>
  );
}
