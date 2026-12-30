import PlantationActivity from './PlantationActivity';
import CleanupActivity from './CleanupActivity';

/**
 * Populates the rotating 360° 3D Eco-Globe with:
 * - TWO animated plantation pairs (front-left hero pair + opposite-side hillside pair)
 * - TWO animated stream cleanup pairs (front-right hero pair + upper river spring pair)
 * Total: 8 living articulated volunteers animated via THREE.AnimationMixer.
 */
export default function IslandCharacters() {
  return (
    <group name="island-characters">
      {/* Front-left hero plantation pair */}
      <PlantationActivity
        name="plantation-front"
        center={[-0.98, 1.12]}
        rotationY={0.18}
        shirt1="#e8b83a"
        shirt2="#70b9f0"
      />
      {/* Opposite-side hillside plantation pair (revealed smoothly as the globe rotates!) */}
      <PlantationActivity
        name="plantation-back"
        center={[-1.35, -1.05]}
        rotationY={Math.PI * 0.92}
        shirt1="#4e9e4a"
        shirt2="#f5f0e1"
      />

      {/* Front-right hero water cleanup pair */}
      <CleanupActivity
        name="cleanup-front"
        center={[1.42, 0.72]}
        rotationY={-0.25}
        shirt1="#f09a4a"
        shirt2="#2c8f78"
      />
      {/* Upper riverbank water cleanup pair (visible on side/back rotation!) */}
      <CleanupActivity
        name="cleanup-back"
        center={[0.02, -1.08]}
        rotationY={Math.PI * 0.65}
        shirt1="#48c460"
        shirt2="#2b7da8"
      />
    </group>
  );
}
