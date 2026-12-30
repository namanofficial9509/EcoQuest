import * as THREE from 'three';

/**
 * Articulated stylized 3D human character rig builder + keyframe AnimationClip
 * generator powered by THREE.AnimationMixer.
 *
 * Every volunteer has full hierarchical joints (hips → spine → chest → neck → head,
 * shoulders → upperArms → forearms → hands, thighs → shins → feet) so body, arms,
 * hands, and head visibly participate in planting, watering, bending, and cleanup!
 */

export interface VolunteerStyle {
  name: string;
  skin: string;
  shirt: string;
  pants: string;
  shoes: string;
  hair: string;
  gloves?: string;
  hasCap?: boolean;
  capColor?: string;
  hasBackpack?: boolean;
  backpackColor?: string;
  hasPonytail?: boolean;
  scale?: number;
}

export interface VolunteerRig {
  root: THREE.Group;
  leftHandSocket: THREE.Group;
  rightHandSocket: THREE.Group;
}

/** Smooth capsule-like limb helper with rounded joint spheres so bends stay seamless. */
function makeLimb(
  length: number,
  radiusTop: number,
  radiusBottom: number,
  color: string,
  roughness = 0.72
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 10);
  const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = -length * 0.5;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeJointSphere(radius: number, color: string): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 10, 8),
    new THREE.MeshStandardMaterial({ color, roughness: 0.72 })
  );
  mesh.castShadow = true;
  return mesh;
}

export function buildVolunteerRig(style: VolunteerStyle): VolunteerRig {
  const root = new THREE.Group();
  root.name = style.name;
  const s = style.scale ?? 1;
  root.scale.setScalar(s);

  // Pelvis / Hips pivot
  const hips = new THREE.Group();
  hips.name = 'hips';
  hips.position.set(0, 0.42, 0);
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.088, 0.05, 6, 12),
    new THREE.MeshStandardMaterial({ color: style.pants, roughness: 0.82 })
  );
  pelvisMesh.rotation.z = Math.PI / 2;
  pelvisMesh.scale.set(1, 1, 0.78);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Spine → Torso
  const spine = new THREE.Group();
  spine.name = 'spine';
  spine.position.set(0, 0.04, 0);
  hips.add(spine);

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.095, 0.14, 8, 14),
    new THREE.MeshStandardMaterial({ color: style.shirt, roughness: 0.78 })
  );
  torso.position.set(0, 0.14, 0);
  torso.scale.set(1.12, 1, 0.76);
  torso.castShadow = true;
  torso.receiveShadow = true;
  spine.add(torso);

  // Optional hiking backpack (matches the male planter in the reference!)
  if (style.hasBackpack) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.21, 0.09),
      new THREE.MeshStandardMaterial({ color: style.backpackColor ?? '#3b4f56', roughness: 0.85 })
    );
    pack.position.set(0, 0.15, -0.095);
    pack.castShadow = true;
    spine.add(pack);
    const packTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.16, 8),
      new THREE.MeshStandardMaterial({ color: '#2b3d42', roughness: 0.85 })
    );
    packTop.rotation.z = Math.PI / 2;
    packTop.position.set(0, 0.245, -0.095);
    spine.add(packTop);
  }

  // Head & Neck
  const neck = new THREE.Group();
  neck.name = 'neck';
  neck.position.set(0, 0.285, 0);
  spine.add(neck);

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.042, 0.06, 8),
    new THREE.MeshStandardMaterial({ color: style.skin, roughness: 0.65 })
  );
  neckMesh.position.y = 0.025;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(0, 0.075, 0.005);
  neck.add(head);

  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 16, 14),
    new THREE.MeshStandardMaterial({ color: style.skin, roughness: 0.62 })
  );
  headMesh.position.y = 0.055;
  headMesh.scale.set(0.95, 1.06, 0.98);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Hair cap
  const hairMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.091, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    new THREE.MeshStandardMaterial({ color: style.hair, roughness: 0.88 })
  );
  hairMesh.position.set(0, 0.068, -0.01);
  hairMesh.rotation.x = -0.22;
  hairMesh.castShadow = true;
  head.add(hairMesh);

  if (style.hasPonytail) {
    const tail = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.024, 0.07, 4, 8),
      new THREE.MeshStandardMaterial({ color: style.hair, roughness: 0.88 })
    );
    tail.position.set(0, 0.05, -0.095);
    tail.rotation.x = 0.7;
    head.add(tail);
  }

  if (style.hasCap) {
    const capColor = style.capColor ?? '#375a7f';
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.094, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.82 })
    );
    dome.position.set(0, 0.075, 0);
    head.add(dome);
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.088, 0.014, 12, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
      new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.82 })
    );
    brim.position.set(0, 0.078, 0.052);
    brim.rotation.x = 0.14;
    head.add(brim);
  }

  // Arms helper
  const makeArm = (side: -1 | 1, prefix: string) => {
    const upper = new THREE.Group();
    upper.name = `${prefix}UpperArm`;
    upper.position.set(side * 0.125, 0.245, 0);
    spine.add(upper);

    upper.add(makeJointSphere(0.036, style.shirt));
    upper.add(makeLimb(0.15, 0.034, 0.029, style.shirt));

    const lower = new THREE.Group();
    lower.name = `${prefix}Forearm`;
    lower.position.set(0, -0.15, 0);
    upper.add(lower);

    lower.add(makeJointSphere(0.028, style.skin));
    lower.add(makeLimb(0.145, 0.027, 0.022, style.skin, 0.65));

    const handSocket = new THREE.Group();
    handSocket.name = `${prefix}Hand`;
    handSocket.position.set(0, -0.15, 0);
    lower.add(handSocket);

    const handMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 8, 8),
      new THREE.MeshStandardMaterial({ color: style.gloves ?? style.skin, roughness: 0.65 })
    );
    handSocket.add(handMesh);

    return handSocket;
  };

  const leftHandSocket = makeArm(-1, 'left');
  const rightHandSocket = makeArm(1, 'right');

  // Legs helper
  const makeLeg = (side: -1 | 1, prefix: string) => {
    const thigh = new THREE.Group();
    thigh.name = `${prefix}Thigh`;
    thigh.position.set(side * 0.062, -0.02, 0);
    hips.add(thigh);

    thigh.add(makeJointSphere(0.044, style.pants));
    thigh.add(makeLimb(0.21, 0.044, 0.036, style.pants, 0.84));

    const shin = new THREE.Group();
    shin.name = `${prefix}Shin`;
    shin.position.set(0, -0.21, 0);
    thigh.add(shin);

    shin.add(makeJointSphere(0.035, style.pants));
    shin.add(makeLimb(0.19, 0.034, 0.028, style.pants, 0.84));

    const foot = new THREE.Group();
    foot.name = `${prefix}Foot`;
    foot.position.set(0, -0.195, 0.026);
    shin.add(foot);

    const shoe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.048, 5, 8),
      new THREE.MeshStandardMaterial({ color: style.shoes, roughness: 0.8 })
    );
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1, 1, 0.72);
    shoe.castShadow = true;
    foot.add(shoe);
  };

  makeLeg(-1, 'left');
  makeLeg(1, 'right');

  return { root, leftHandSocket, rightHandSocket };
}

/** Build a smooth looping QuaternionKeyframeTrack for an Euler XYZ sequence. */
function rotTrack(
  nodeName: string,
  times: number[],
  eulers: Array<[number, number, number]>
): THREE.QuaternionKeyframeTrack {
  const values: number[] = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler(0, 0, 0, 'XYZ');
  for (const [x, y, z] of eulers) {
    e.set(x, y, z);
    q.setFromEuler(e);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
}

/** Animation Clip 1: Kneeling male planter digging, placing soil, and patting around sapling. */
export function createPlanterDigClip(): THREE.AnimationClip {
  const times = [0, 0.9, 1.8, 2.7, 3.6];
  const tracks: THREE.KeyframeTrack[] = [
    // Low kneeling stance grounded cleanly on terrain
    new THREE.VectorKeyframeTrack(
      'hips.position',
      times,
      [
        0, 0.23, 0,
        0, 0.22, 0.02,
        0, 0.23, 0.01,
        0, 0.22, 0.02,
        0, 0.23, 0,
      ]
    ),
    rotTrack('spine', times, [
      [0.42, 0, 0],
      [0.58, -0.06, 0],
      [0.36, 0.04, 0],
      [0.54, 0.05, 0],
      [0.42, 0, 0],
    ]),
    rotTrack('head', times, [
      [0.24, 0, 0],
      [0.36, -0.08, 0],
      [0.14, 0.08, 0],
      [0.32, 0.05, 0],
      [0.24, 0, 0],
    ]),
    // Legs folded naturally in kneel
    rotTrack('leftThigh', times, [
      [-1.35, 0.14, 0], [-1.35, 0.14, 0], [-1.35, 0.14, 0], [-1.35, 0.14, 0], [-1.35, 0.14, 0],
    ]),
    rotTrack('leftShin', times, [
      [1.82, 0, 0], [1.82, 0, 0], [1.82, 0, 0], [1.82, 0, 0], [1.82, 0, 0],
    ]),
    rotTrack('rightThigh', times, [
      [-0.65, -0.1, 0], [-0.65, -0.1, 0], [-0.65, -0.1, 0], [-0.65, -0.1, 0], [-0.65, -0.1, 0],
    ]),
    rotTrack('rightShin', times, [
      [1.55, 0, 0], [1.55, 0, 0], [1.55, 0, 0], [1.55, 0, 0], [1.55, 0, 0],
    ]),
    // Right arm scooping soil with trowel
    rotTrack('rightUpperArm', times, [
      [-0.95, 0.18, -0.12],
      [-1.32, 0.05, -0.08],
      [-0.82, 0.25, -0.18],
      [-1.24, 0.08, -0.10],
      [-0.95, 0.18, -0.12],
    ]),
    rotTrack('rightForearm', times, [
      [-0.62, 0, 0],
      [-0.35, 0, 0],
      [-0.95, 0, 0],
      [-0.45, 0, 0],
      [-0.62, 0, 0],
    ]),
    // Left arm steadying sapling base
    rotTrack('leftUpperArm', times, [
      [-1.02, -0.22, 0.12],
      [-1.12, -0.15, 0.08],
      [-0.96, -0.24, 0.12],
      [-1.14, -0.18, 0.1],
      [-1.02, -0.22, 0.12],
    ]),
    rotTrack('leftForearm', times, [
      [-0.48, 0, 0],
      [-0.68, 0, 0],
      [-0.42, 0, 0],
      [-0.66, 0, 0],
      [-0.48, 0, 0],
    ]),
  ];
  return new THREE.AnimationClip('PlanterDig', 3.6, tracks);
}

/** Animation Clip 2: Kneeling assistant planter gently watering / firming roots around sapling. */
export function createPlanterAssistClip(): THREE.AnimationClip {
  const times = [0, 1.1, 2.2, 3.3, 4.4];
  const tracks: THREE.KeyframeTrack[] = [
    new THREE.VectorKeyframeTrack(
      'hips.position',
      times,
      [
        0, 0.21, 0,
        0, 0.22, 0.01,
        0, 0.21, 0.02,
        0, 0.22, 0,
        0, 0.21, 0,
      ]
    ),
    rotTrack('spine', times, [
      [0.38, 0.05, 0],
      [0.52, -0.05, 0],
      [0.44, -0.08, 0],
      [0.32, 0.08, 0],
      [0.38, 0.05, 0],
    ]),
    rotTrack('head', times, [
      [0.18, -0.06, 0],
      [0.28, 0.08, 0],
      [0.22, 0.02, 0],
      [0.08, -0.14, 0],
      [0.18, -0.06, 0],
    ]),
    rotTrack('leftThigh', times, [
      [-1.45, 0.1, 0], [-1.45, 0.1, 0], [-1.45, 0.1, 0], [-1.45, 0.1, 0], [-1.45, 0.1, 0],
    ]),
    rotTrack('leftShin', times, [
      [1.92, 0, 0], [1.92, 0, 0], [1.92, 0, 0], [1.92, 0, 0], [1.92, 0, 0],
    ]),
    rotTrack('rightThigh', times, [
      [-1.4, -0.1, 0], [-1.4, -0.1, 0], [-1.4, -0.1, 0], [-1.4, -0.1, 0], [-1.4, -0.1, 0],
    ]),
    rotTrack('rightShin', times, [
      [1.88, 0, 0], [1.88, 0, 0], [1.88, 0, 0], [1.88, 0, 0], [1.88, 0, 0],
    ]),
    // Pouring motion with right hand watering can / soil press
    rotTrack('rightUpperArm', times, [
      [-0.86, 0.12, -0.1],
      [-1.25, 0.05, -0.12],
      [-1.18, -0.08, -0.15],
      [-0.78, 0.16, -0.1],
      [-0.86, 0.12, -0.1],
    ]),
    rotTrack('rightForearm', times, [
      [-0.55, 0, 0],
      [-0.78, 0, 0.25],
      [-0.84, 0, 0.3],
      [-0.45, 0, 0],
      [-0.55, 0, 0],
    ]),
    rotTrack('leftUpperArm', times, [
      [-0.92, -0.16, 0.1],
      [-1.08, -0.1, 0.08],
      [-1.15, -0.18, 0.12],
      [-0.88, -0.2, 0.1],
      [-0.92, -0.16, 0.1],
    ]),
    rotTrack('leftForearm', times, [
      [-0.52, 0, 0],
      [-0.65, 0, 0],
      [-0.42, 0, 0],
      [-0.55, 0, 0],
      [-0.52, 0, 0],
    ]),
  ];
  return new THREE.AnimationClip('PlanterAssist', 4.4, tracks);
}

/** Animation Clip 3: Cleanup volunteer bending toward the river, grabbing litter, dropping into bag. */
export function createCleanupPickClip(): THREE.AnimationClip {
  const times = [0, 1.0, 2.0, 3.0, 4.0];
  const tracks: THREE.KeyframeTrack[] = [
    new THREE.VectorKeyframeTrack(
      'hips.position',
      times,
      [
        0, 0.42, 0,
        0, 0.36, 0.02,
        0, 0.41, 0,
        0, 0.42, -0.01,
        0, 0.42, 0,
      ]
    ),
    // Bend forward, rise, turn toward partner's garbage bag, return
    rotTrack('spine', times, [
      [0.14, 0, 0],
      [0.86, -0.12, 0],
      [0.24, 0.45, 0],
      [0.18, 0.72, 0],
      [0.14, 0, 0],
    ]),
    rotTrack('head', times, [
      [0.1, 0, 0],
      [0.24, 0, 0],
      [0.08, -0.12, 0],
      [0.1, -0.1, 0],
      [0.1, 0, 0],
    ]),
    rotTrack('leftThigh', times, [
      [-0.12, 0, 0], [-0.42, 0, 0], [-0.14, 0, 0], [-0.1, 0, 0], [-0.12, 0, 0],
    ]),
    rotTrack('leftShin', times, [
      [0.18, 0, 0], [0.52, 0, 0], [0.22, 0, 0], [0.14, 0, 0], [0.18, 0, 0],
    ]),
    rotTrack('rightThigh', times, [
      [0.08, 0, 0], [-0.28, 0, 0], [0.06, 0, 0], [0.08, 0, 0], [0.08, 0, 0],
    ]),
    rotTrack('rightShin', times, [
      [0.1, 0, 0], [0.38, 0, 0], [0.12, 0, 0], [0.1, 0, 0], [0.1, 0, 0],
    ]),
    // Right arm reaches down to pick up plastic bottle, lifts, drops into bag
    rotTrack('rightUpperArm', times, [
      [-0.45, 0, -0.1],
      [-1.42, 0.12, -0.05],
      [-1.12, 0.28, -0.16],
      [-0.95, 0.42, -0.2],
      [-0.45, 0, -0.1],
    ]),
    rotTrack('rightForearm', times, [
      [-0.42, 0, 0],
      [-0.18, 0, 0],
      [-0.85, 0, 0],
      [-0.36, 0, 0],
      [-0.42, 0, 0],
    ]),
    rotTrack('leftUpperArm', times, [
      [-0.2, 0, 0.18],
      [-0.1, 0, 0.28],
      [-0.32, 0, 0.18],
      [-0.26, 0, 0.18],
      [-0.2, 0, 0.18],
    ]),
    rotTrack('leftForearm', times, [
      [-0.3, 0, 0], [-0.45, 0, 0], [-0.35, 0, 0], [-0.3, 0, 0], [-0.3, 0, 0],
    ]),
  ];
  return new THREE.AnimationClip('CleanupPick', 4.0, tracks);
}

/** Animation Clip 4: Cleanup volunteer holding the garbage bag open and assisting partner. */
export function createCleanupHoldBagClip(): THREE.AnimationClip {
  const times = [0, 1.3, 2.6, 3.9];
  const tracks: THREE.KeyframeTrack[] = [
    new THREE.VectorKeyframeTrack(
      'hips.position',
      times,
      [
        0, 0.42, 0,
        0, 0.415, 0,
        0, 0.42, 0,
        0, 0.42, 0,
      ]
    ),
    rotTrack('spine', times, [
      [0.08, -0.06, 0],
      [0.14, 0.08, 0],
      [0.18, 0.02, 0],
      [0.08, -0.06, 0],
    ]),
    rotTrack('head', times, [
      [0.06, 0.1, 0],
      [0.14, -0.08, 0],
      [0.2, -0.04, 0],
      [0.06, 0.1, 0],
    ]),
    // Both arms holding heavy dark bag steady, slightly swinging when litter drops in
    rotTrack('leftUpperArm', times, [
      [-0.78, -0.18, 0.15],
      [-0.86, -0.14, 0.12],
      [-0.72, -0.18, 0.16],
      [-0.78, -0.18, 0.15],
    ]),
    rotTrack('leftForearm', times, [
      [-0.65, 0, 0], [-0.72, 0, 0], [-0.58, 0, 0], [-0.65, 0, 0],
    ]),
    rotTrack('rightUpperArm', times, [
      [-0.72, 0.22, -0.12],
      [-0.8, 0.18, -0.1],
      [-0.92, 0.14, -0.12],
      [-0.72, 0.22, -0.12],
    ]),
    rotTrack('rightForearm', times, [
      [-0.58, 0, 0], [-0.64, 0, 0], [-0.76, 0, 0], [-0.58, 0, 0],
    ]),
  ];
  return new THREE.AnimationClip('CleanupHoldBag', 3.9, tracks);
}
