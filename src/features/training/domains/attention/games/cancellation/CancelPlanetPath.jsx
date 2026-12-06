import React from 'react';
import PlanetPath, { BAND_SIGIL, atlasUrl } from '../../../../shared/PlanetPath/PlanetPath.jsx';

export { BAND_SIGIL, atlasUrl };

/**
 * Cancellation shares the simplified 5-column 3D Warm-Beige level grid
 * while keeping its exported constants for Cancellation's own world reviews.
 */
export default function CancelPlanetPath(props) {
  return <PlanetPath {...props} />;
}
