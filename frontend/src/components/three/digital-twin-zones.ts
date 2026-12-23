export type DigitalTwinZoneId =
  | 'overview'
  | 'led-matrix'
  | 'brakes'
  | 'telemetry'
  | 'chassis';

export interface DigitalTwinZone {
  id: DigitalTwinZoneId;
  code: string;
  label: string;
  shortLabel: string;
  status: 'PASS' | 'ATTENTION' | 'INFO';
  summary: string;
  specs: { label: string; value: string }[];
  highlights: string[];
  cameraOffset: [number, number, number];
  targetOffset: [number, number, number];
  highlightNodes: string[];
}

export const DIGITAL_TWIN_ZONES: readonly DigitalTwinZone[] = [
  {
    id: 'overview',
    code: '00',
    label: 'Full Vehicle Overview',
    shortLabel: 'Overview',
    status: 'INFO',
    summary:
      'Complete 3D digital twin exported from Blender with layered wireframe scan meshes, exterior aero assemblies, and mapped inspection callouts.',
    specs: [
      { label: 'Format', value: 'glTF 2.0 (.glb)' },
      { label: 'Mesh Nodes', value: '31 Named Assemblies' },
      { label: 'Materials', value: '63 PBR + Clearcoat' },
    ],
    highlights: [
      'Real-time PBR metallic paint & clearcoat shaders',
      'Toggleable X-ray wireframe and floating 3D callouts',
      'Orbit, zoom, and pan from any studio angle',
    ],
    cameraOffset: [4.4, 2.05, 4.9],
    targetOffset: [0.05, 0.72, 0.15],
    highlightNodes: [],
  },
  {
    id: 'led-matrix',
    code: '01',
    label: 'LED Matrix & Front Fascia',
    shortLabel: 'LED Matrix',
    status: 'PASS',
    summary:
      'Front illumination array and fascia mesh highlighted by the cyan scan wireframe. Tracks projector alignment, lens clarity, and grille sensor clearance.',
    specs: [
      { label: 'Beam Alignment', value: 'Within Spec' },
      { label: 'Lens Clarity', value: '98% Optimal' },
      { label: 'Mesh Layer', value: 'DT_Wireframe_FrontFascia' },
    ],
    highlights: [
      'Adaptive matrix LED projector housing check',
      'Front fascia aero & grille sensor integrity',
      'Thermal and moisture seal verification',
    ],
    cameraOffset: [2.25, 1.45, 4.2],
    targetOffset: [0.22, 0.76, 1.85],
    highlightNodes: [
      'DT_Wireframe_FrontFascia',
      'DT_Callout_01_LED_Anchor',
      'DT_Callout_01_LED_Label',
      'DT_Callout_01_LED_Leader',
      'DT_Callout_01_LED_Tip',
      'Exterior_Lighting_Assembly',
    ],
  },
  {
    id: 'brakes',
    code: '02',
    label: 'Brake System & Calipers',
    shortLabel: 'Brakes',
    status: 'ATTENTION',
    summary:
      'Front wheel-arch wireframe overlay isolating the ventilated rotor, red brake caliper, and pad wear zone for instant advisor-to-owner visual reviews.',
    specs: [
      { label: 'Front Pad Depth', value: '4.2 mm (Plan Soon)' },
      { label: 'Rotor Surface', value: 'Even Wear' },
      { label: 'Mesh Layer', value: 'DT_Wireframe_FrontBrake' },
    ],
    highlights: [
      'Caliper slide-pin & hydraulic line inspection',
      'Ventilated rotor thickness & heat-spotting check',
      'Direct photo-backed estimate mapping in ServiceLane',
    ],
    cameraOffset: [3.1, 0.92, 2.35],
    targetOffset: [0.75, 0.34, 1.38],
    highlightNodes: [
      'DT_Wireframe_FrontBrake',
      'DT_Outline_FrontWheelArch',
      'DT_Callout_02_BRAKE_Anchor',
      'DT_Callout_02_BRAKE_Label',
      'DT_Callout_02_BRAKE_Leader',
      'DT_Callout_02_BRAKE_Tip',
      'Mechanical_Brake_Calipers',
      'Wheel_FL',
    ],
  },
  {
    id: 'telemetry',
    code: '03',
    label: 'Telemetry & Cabin X-Ray',
    shortLabel: 'Telemetry',
    status: 'PASS',
    summary:
      'Translucent cabin window frame and roofline contour outlining the cockpit, steering assembly, and connected diagnostic telemetry path.',
    specs: [
      { label: 'OBD-II Link', value: 'Ready' },
      { label: 'Active Faults', value: '0 Codes' },
      { label: 'Mesh Layer', value: 'DT_Xray_Window_Frame' },
    ],
    highlights: [
      'Cabin greenhouse x-ray frame overlay',
      'Steering wheel & instrument console visibility',
      'Links digital inspection history to vehicle VIN',
    ],
    cameraOffset: [3.3, 2.0, 1.45],
    targetOffset: [0.25, 1.0, 0.3],
    highlightNodes: [
      'DT_Xray_Window_Frame',
      'DT_Outline_Roofline',
      'DT_Callout_03_TELEM_Anchor',
      'DT_Callout_03_TELEM_Label',
      'DT_Callout_03_TELEM_Leader',
      'DT_Callout_03_TELEM_Tip',
      'Steering_Wheel',
    ],
  },
  {
    id: 'chassis',
    code: '04',
    label: 'Chassis, Aero & Rear Profile',
    shortLabel: 'Chassis & Aero',
    status: 'PASS',
    summary:
      'Low three-quarter perspective showcasing the shoulder line, carbon aero trim, suspension assembly, and rear lighting architecture.',
    specs: [
      { label: 'Suspension', value: 'No Leaks Detected' },
      { label: 'Aero Trim', value: 'Carbon Composite' },
      { label: 'Mesh Layer', value: 'Mechanical_Chassis' },
    ],
    highlights: [
      'Side shoulder & hood contour wireframe guides',
      'Rear alloy & brake caliper clearance check',
      'Supports exploded assembly inspection mode',
    ],
    cameraOffset: [-4.2, 1.45, -4.1],
    targetOffset: [0, 0.6, -0.35],
    highlightNodes: [
      'DT_Outline_Shoulder',
      'DT_Outline_HoodCrease',
      'Exterior_Carbon_Aero',
      'Mechanical_Chassis_And_Suspension',
    ],
  },
] as const;

export const DIGITAL_TWIN_NODE_GROUPS = [
  {
    category: 'Digital Twin Overlays',
    nodes: [
      'DT_Wireframe_FrontFascia',
      'DT_Wireframe_FrontBrake',
      'DT_Xray_Window_Frame',
      'DT_Outline_FrontWheelArch',
      'DT_Outline_HoodCrease',
      'DT_Outline_Roofline',
      'DT_Outline_Shoulder',
    ],
  },
  {
    category: '3D Callout Assemblies',
    nodes: [
      'DT_Callout_01_LED_*',
      'DT_Callout_02_BRAKE_*',
      'DT_Callout_03_TELEM_*',
    ],
  },
  {
    category: 'Body & Exterior',
    nodes: [
      'Body',
      'Exterior_Carbon_Aero',
      'Exterior_Grille_And_Trim',
      'Exterior_Lighting_Assembly',
      'Exterior_Mirrors',
    ],
  },
  {
    category: 'Mechanical & Wheels',
    nodes: [
      'Wheel_FL / Wheel_FR',
      'Wheel_RL / Wheel_RR',
      'Steering_Wheel',
      'Mechanical_Brake_Calipers',
      'Mechanical_Chassis_And_Suspension',
    ],
  },
] as const;
