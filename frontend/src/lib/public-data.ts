export interface PublicServiceCategory {
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  typicalDuration: string;
  inclusions: string[];
  image: string;
  imageAlt: string;
  recommendedInterval: string;
}

export interface PublicWorkshop {
  slug: string;
  name: string;
  area: string;
  city: string;
  address: string;
  hours: string;
  services: string[]; // matches service category slugs
  specialties: string[];
  image: string;
  imageAlt: string;
  summary: string;
  isDemoListing: true;
  startingNote: string;
  lat: number;
  lng: number;
}

export interface InspectionZone {
  id: string;
  label: string;
  status: 'PASS' | 'ATTENTION' | 'URGENT';
  measurement: string;
  summary: string;
  xPercent: number;
  yPercent: number;
}

export interface DemoTestimonial {
  id: string;
  author: string;
  context: string;
  quote: string;
}

export interface MaintenanceGuide {
  slug: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
  tips: string[];
}

export interface FaqItem {
  id: string;
  group: 'Vehicle Owners' | 'Workshops';
  question: string;
  answer: string;
}

export const SERVICE_CATEGORIES: readonly PublicServiceCategory[] = [
  {
    slug: 'periodic-maintenance',
    title: 'Periodic Maintenance',
    shortDescription: 'Oil, filters, fluids, and multi-point health checks aligned to your schedule.',
    fullDescription:
      'Scheduled servicing keeps engine wear low, fuel efficiency steady, and warranties intact. ServiceLane workshops document every filter, fluid level, and visual check inside a digital report.',
    typicalDuration: '3–4 hrs',
    recommendedInterval: 'Every 10,000 km or 12 months',
    image: '/images/workshop-bay.jpg',
    imageAlt: 'Clean independent automotive workshop bay with hydraulic lifts',
    inclusions: [
      'Engine oil & oil filter replacement',
      'Air & cabin filter inspection / cleaning',
      'Coolant, brake & windshield fluid top-up',
      'Battery health & charging check',
      'Digital multi-point inspection report',
    ],
  },
  {
    slug: 'brake-service',
    title: 'Brake Service & Safety',
    shortDescription: 'Pad thickness measurements, rotor inspection, caliper service, and fluid bleed.',
    fullDescription:
      'Brake recommendations should always be backed by measurements and photos—never guesswork. Technicians log remaining pad thickness and rotor condition before preparing your estimate.',
    typicalDuration: '2–3 hrs',
    recommendedInterval: 'Inspect every 10,000 km',
    image: '/images/service-brakes.jpg',
    imageAlt: 'Close-up of a ventilated brake disc rotor and precision caliper',
    inclusions: [
      'Front & rear brake pad thickness measurement',
      'Rotor/drum wear and scoring inspection',
      'Caliper slide pin cleaning & lubrication',
      'Brake fluid moisture check / bleed',
      'Road test confirmation',
    ],
  },
  {
    slug: 'ac-cooling',
    title: 'AC & Cabin Cooling',
    shortDescription: 'Vent temperature checks, leak detection, condenser cleaning, and gas recharge.',
    fullDescription:
      'Restore crisp cabin cooling and airflow by diagnosing compressor pressure, cabin filter restriction, and refrigerant leaks before replacing parts unnecessarily.',
    typicalDuration: '2–4 hrs',
    recommendedInterval: 'Annually before summer',
    image: '/images/inspection-tablet.jpg',
    imageAlt: 'Technician reviewing vehicle diagnostics on a tablet next to an engine bay',
    inclusions: [
      'Vent outlet temperature & pressure test',
      'Cabin pollen filter inspection / replacement',
      'Condenser fin cleaning',
      'Refrigerant leak inspection & top-up',
      'Blower motor & evaporator odor check',
    ],
  },
  {
    slug: 'diagnostics',
    title: 'Engine & Diagnostics',
    shortDescription: 'Warning-light scanning, sensor checks, misfire tracing, and electrical health.',
    fullDescription:
      'Structured diagnostic scans turn cryptic dashboard warning lights into clear, prioritized fault findings tied to photo or screenshot evidence.',
    typicalDuration: '1–3 hrs',
    recommendedInterval: 'As needed / warning light active',
    image: '/images/inspection-tablet.jpg',
    imageAlt: 'Diagnostic tablet interface beside modern car engine bay',
    inclusions: [
      'OBD-II fault code read & freeze-frame review',
      'Live sensor data sanity checks',
      'Battery, alternator & starter load test',
      'Wiring & ground visual inspection',
      'Written diagnostic summary before repair',
    ],
  },
  {
    slug: 'tyres-alignment',
    title: 'Tyres & Wheel Alignment',
    shortDescription: 'Tread depth logging, wheel balancing, rotation, and 3D alignment checks.',
    fullDescription:
      'Uneven wear tells the story of suspension geometry and pressure habits. Workshops capture tread depth across all four tyres so you know when to rotate or replace.',
    typicalDuration: '1–2 hrs',
    recommendedInterval: 'Every 5,000–10,000 km',
    image: '/images/service-brakes.jpg',
    imageAlt: 'Precision automotive wheel hub and brake assembly',
    inclusions: [
      'Four-corner tread depth & sidewall check',
      'Wheel balancing & weight calibration',
      'Tyre rotation pattern execution',
      'Camber, caster & toe alignment check',
      'Valve stem & spare tyre pressure check',
    ],
  },
  {
    slug: 'suspension-steering',
    title: 'Suspension & Steering',
    shortDescription: 'Struts, control-arm bushings, tie rods, and noise/vibration root-cause checks.',
    fullDescription:
      'Clunks over bumps and vague steering feel erode ride confidence. Technicians document worn bushings, leaking dampers, and loose joints clearly during lift inspection.',
    typicalDuration: '2–5 hrs',
    recommendedInterval: 'Inspect every 15,000–20,000 km',
    image: '/images/workshop-bay.jpg',
    imageAlt: 'Automotive service lift bay ready for undercarriage inspection',
    inclusions: [
      'Shock absorber & strut leak inspection',
      'Lower arm bushings & ball-joint play check',
      'Tie-rod ends & steering rack boot review',
      'Mount & link-rod noise diagnosis',
      'Post-repair alignment recommendation',
    ],
  },
];

export const DEMO_WORKSHOPS: readonly PublicWorkshop[] = [
  {
    slug: 'apex-independent-garage',
    name: 'Apex Independent Garage',
    area: 'Indiranagar',
    city: 'Bengaluru',
    address: '100 Feet Road Service Lane, Indiranagar, Bengaluru',
    hours: 'Mon–Sat · 9:00 AM – 7:00 PM',
    services: ['periodic-maintenance', 'brake-service', 'diagnostics', 'suspension-steering'],
    specialties: ['German & Japanese Multi-Brand', 'Digital Inspections', 'Brake Systems'],
    image: '/images/workshop-bay.jpg',
    imageAlt: 'Apex Independent Garage clean multi-bay workshop interior',
    summary:
      'Demonstration listing illustrating a structured 4-bay independent workshop focused on transparent brake, suspension, and periodic maintenance work.',
    isDemoListing: true,
    startingNote: 'Itemized estimate shared after intake inspection',
    lat: 12.9719,
    lng: 77.6412,
  },
  {
    slug: 'meridian-auto-craft',
    name: 'Meridian Auto Craft',
    area: 'Baner',
    city: 'Pune',
    address: 'High Street Service Road, Baner, Pune',
    hours: 'Mon–Sat · 9:30 AM – 7:30 PM',
    services: ['periodic-maintenance', 'ac-cooling', 'diagnostics', 'tyres-alignment'],
    specialties: ['AC & Thermal Diagnostics', 'SUVs & Crossovers', 'Electrical Faults'],
    image: '/images/inspection-tablet.jpg',
    imageAlt: 'Meridian Auto Craft diagnostic inspection workflow',
    summary:
      'Demonstration listing representing a tech-forward multi-brand garage specializing in diagnostics, climate control, and scheduled family vehicle care.',
    isDemoListing: true,
    startingNote: 'Upfront labor breakdown before repair begins',
    lat: 18.559,
    lng: 73.7868,
  },
  {
    slug: 'atelier-torque-works',
    name: 'Atelier Torque Works',
    area: 'Andheri West',
    city: 'Mumbai',
    address: 'Veera Desai Industrial Estate, Andheri West, Mumbai',
    hours: 'Tue–Sun · 9:00 AM – 6:30 PM',
    services: ['brake-service', 'suspension-steering', 'tyres-alignment', 'periodic-maintenance'],
    specialties: ['Precision Alignment', 'Brake Overhauls', 'Performance Maintenance'],
    image: '/images/service-brakes.jpg',
    imageAlt: 'Atelier Torque Works precision brake service bay',
    summary:
      'Demonstration listing showcasing a specialist independent workshop highlighting brake, suspension, and wheel-alignment transparency.',
    isDemoListing: true,
    startingNote: 'Photo-backed measurements included on safety items',
    lat: 19.1363,
    lng: 72.8277,
  },
];

export const INSPECTION_ZONES: readonly InspectionZone[] = [
  {
    id: 'tyres',
    label: 'Rear Tyres',
    status: 'URGENT',
    measurement: '2.1 mm inner tread',
    summary:
      'Inner shoulder wear indicates possible toe misalignment. Replace rear pair and perform 4-wheel alignment.',
    xPercent: 20,
    yPercent: 60,
  },
  {
    id: 'ac',
    label: 'AC & Cabin',
    status: 'PASS',
    measurement: '7.2°C vent output',
    summary: 'Strong airflow and cooling recovery. Cabin filter clean with light dust.',
    xPercent: 32,
    yPercent: 37,
  },
  {
    id: 'brakes',
    label: 'Front Brakes',
    status: 'ATTENTION',
    measurement: '3.4 mm pad remaining',
    summary:
      'Rotors are smooth with light lip wear. Front pads have roughly 3,000–4,000 km remaining—plan replacement soon.',
    xPercent: 43,
    yPercent: 67,
  },
  {
    id: 'battery',
    label: 'Battery',
    status: 'PASS',
    measurement: '12.6V resting · 91% health',
    summary: 'Terminals clean and secure. Alternator charging output stable under cabin load.',
    xPercent: 52,
    yPercent: 43,
  },
  {
    id: 'engine',
    label: 'Engine & Fluids',
    status: 'PASS',
    measurement: 'Oil level full · Coolant clean',
    summary:
      'No visible seepage around valve cover or hoses. Next oil change due at scheduled interval.',
    xPercent: 69,
    yPercent: 47,
  },
];

export const DEMO_TESTIMONIALS: readonly DemoTestimonial[] = [
  {
    id: 'demo-1',
    author: 'Sample Customer A',
    context: 'Compact SUV Owner · Demonstration Quote',
    quote:
      'Seeing the actual brake-pad thickness photo right beside the line-item estimate made it easy to approve the job without second-guessing.',
  },
  {
    id: 'demo-2',
    author: 'Sample Workshop Owner B',
    context: '6-Bay Independent Garage · Demonstration Quote',
    quote:
      'Our advisors stopped chasing verbal approvals on the phone, and our technicians finally have clean digital job cards without clutter.',
  },
  {
    id: 'demo-3',
    author: 'Sample Customer C',
    context: 'Hatchback Owner · Demonstration Quote',
    quote:
      'Every estimate version stays documented in one place, so there are zero surprise items when I pick up the car.',
  },
];

export const MAINTENANCE_GUIDES: readonly MaintenanceGuide[] = [
  {
    slug: 'when-to-replace-brake-pads',
    category: 'Safety',
    readTime: '3 min read',
    title: 'When do brake pads actually need replacement?',
    excerpt:
      'Understanding millimeter measurements helps you separate urgent safety repairs from maintenance you can schedule next month.',
    tips: [
      'New pads typically start around 10–12 mm.',
      'Below 4 mm is the right window to plan replacement.',
      'Under 2.5 mm risks rotor scoring and reduced stopping margin.',
    ],
  },
  {
    slug: 'reading-a-service-estimate',
    category: 'Transparency',
    readTime: '4 min read',
    title: 'How to read an itemized repair estimate clearly',
    excerpt:
      'Look for separated parts, labor, consumables, and tax lines—plus a clear version number whenever scope changes mid-repair.',
    tips: [
      'Ask for parts and labor to appear on separate lines.',
      'Confirm whether additional findings generate a fresh approval request.',
      'Keep approved versions stored alongside your vehicle history.',
    ],
  },
  {
    slug: 'preventing-uneven-tyre-wear',
    category: 'Maintenance',
    readTime: '3 min read',
    title: 'Spot suspension issues early through tyre wear',
    excerpt:
      'Inner-edge, outer-edge, and center wear each point to a different pressure or alignment fix that saves money long term.',
    tips: [
      'Center wear often signals over-inflation over time.',
      'Edge wear on both sides points to under-inflation.',
      'Single-shoulder wear usually calls for an alignment & bushing check.',
    ],
  },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-1',
    group: 'Vehicle Owners',
    question: 'Do I have to approve repairs before the workshop begins work?',
    answer:
      'Yes. ServiceLane is designed around explicit, versioned digital approvals. If additional issues are discovered mid-job, the workshop creates a new estimate version for you to approve or decline.',
  },
  {
    id: 'faq-2',
    group: 'Vehicle Owners',
    question: 'Are the workshops and reviews shown right now live?',
    answer:
      'During this frontend milestone, workshop listings and customer quotes are explicitly labeled as demonstration data. Live backend discovery, bookings, and verified reviews connect in Phases 04–06.',
  },
  {
    id: 'faq-3',
    group: 'Vehicle Owners',
    question: 'Do I need to install a mobile app to use ServiceLane?',
    answer:
      'No. ServiceLane is a responsive browser-based web application designed to work cleanly on phones, tablets, and desktops.',
  },
  {
    id: 'faq-4',
    group: 'Workshops',
    question: 'Can technicians be restricted from viewing workshop financial settings?',
    answer:
      'Yes. ServiceLane enforces role-based access control separating Workshop Owners, Service Advisors, and Technicians—so bay staff focus on inspections and work orders without seeing financial settings.',
  },
  {
    id: 'faq-5',
    group: 'Workshops',
    question: 'Do independent workshops keep their own identity and pricing?',
    answer:
      'Yes. Unlike pure aggregator networks that hide garages behind a single brand, ServiceLane highlights each independent workshop profile, service list, and transparent pricing.',
  },
];
