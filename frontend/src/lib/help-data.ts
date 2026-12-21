export type HelpCategoryId =
  | 'account'
  | 'vehicles'
  | 'bookings'
  | 'estimates'
  | 'payments'
  | 'workshop-registration'
  | 'workshop-operations'
  | 'security';

export interface HelpCategoryMeta {
  id: HelpCategoryId;
  title: string;
  audience: 'Vehicle Owners' | 'Workshops' | 'Both';
  description: string;
  iconKey:
    | 'user'
    | 'car'
    | 'calendar'
    | 'file-check'
    | 'receipt'
    | 'store'
    | 'wrench'
    | 'shield';
}

export interface EnhancedFaqItem {
  id: string;
  group: 'Vehicle Owners' | 'Workshops';
  categoryId: HelpCategoryId;
  categoryLabel: string;
  question: string;
  answer: string;
}

export interface StepByStepGuide {
  id: string;
  audience: 'Vehicle Owners' | 'Workshops';
  categoryId: HelpCategoryId;
  title: string;
  summary: string;
  status: 'Interactive Preview' | 'Backend API Ready' | 'Scheduled';
  routeHref?: string;
  routeLabel?: string;
  steps: string[];
}

export const HELP_CATEGORIES: readonly HelpCategoryMeta[] = [
  {
    id: 'account',
    title: 'Account and Registration',
    audience: 'Both',
    description: 'Signing up, choosing your role, and managing profile preferences.',
    iconKey: 'user',
  },
  {
    id: 'vehicles',
    title: 'Vehicle Management',
    audience: 'Vehicle Owners',
    description: 'Adding vehicles, odometer details, and maintaining service records.',
    iconKey: 'car',
  },
  {
    id: 'bookings',
    title: 'Bookings and Appointments',
    audience: 'Both',
    description: 'Slot availability, double-booking protection, rescheduling, and cancellations.',
    iconKey: 'calendar',
  },
  {
    id: 'estimates',
    title: 'Repair Estimates and Approvals',
    audience: 'Both',
    description: 'Itemized quotes, version history (v1 → v2), and explicit approvals.',
    iconKey: 'file-check',
  },
  {
    id: 'payments',
    title: 'Payments and Invoices',
    audience: 'Both',
    description: 'Server-calculated invoice issuance and payment status tracking.',
    iconKey: 'receipt',
  },
  {
    id: 'workshop-registration',
    title: 'Workshop Registration',
    audience: 'Workshops',
    description: 'Onboarding independent garages, keeping your brand, and verification states.',
    iconKey: 'store',
  },
  {
    id: 'workshop-operations',
    title: 'Workshop Operations',
    audience: 'Workshops',
    description: 'Job cards, digital inspections, technician assignments, and lifecycle rules.',
    iconKey: 'wrench',
  },
  {
    id: 'security',
    title: 'Security and Privacy',
    audience: 'Both',
    description: 'Role-based access control, tenant isolation, and data handling rules.',
    iconKey: 'shield',
  },
] as const;

export const ENHANCED_FAQ_ITEMS: readonly EnhancedFaqItem[] = [
  // 1. Account and Registration
  {
    id: 'acc-1',
    group: 'Vehicle Owners',
    categoryId: 'account',
    categoryLabel: 'Account and Registration',
    question: 'Do I need to install a mobile app to use ServiceLane?',
    answer:
      'No. ServiceLane is a responsive browser-based web application designed to work cleanly on phones, tablets, and desktops without installing a native app.',
  },
  {
    id: 'acc-2',
    group: 'Vehicle Owners',
    categoryId: 'account',
    categoryLabel: 'Account and Registration',
    question: 'How do I create a vehicle owner or workshop account?',
    answer:
      'Visit /register and select either Vehicle Owner or Workshop Owner. The frontend validates inputs with Zod; live account provisioning requires Supabase Auth environment keys to be connected on the backend.',
  },

  // 2. Vehicle Management
  {
    id: 'veh-1',
    group: 'Vehicle Owners',
    categoryId: 'vehicles',
    categoryLabel: 'Vehicle Management',
    question: 'What details can I store for each vehicle?',
    answer:
      'Inside Customer Garage → Vehicles, you can store registration plate, make, model, manufacturing year, fuel type (Petrol, Diesel, CNG, Electric, Hybrid, Other), and optional odometer reading.',
  },
  {
    id: 'veh-2',
    group: 'Vehicle Owners',
    categoryId: 'vehicles',
    categoryLabel: 'Vehicle Management',
    question: 'Can other customers or workshops view my private vehicle list?',
    answer:
      'No. On the backend API (/api/v1/vehicles), every query is scoped strictly to the authenticated customerProfileId so only you can view, edit, or archive your vehicles.',
  },

  // 3. Bookings and Appointments
  {
    id: 'bk-1',
    group: 'Vehicle Owners',
    categoryId: 'bookings',
    categoryLabel: 'Bookings and Appointments',
    question: 'How does ServiceLane prevent double-booking?',
    answer:
      'Appointment creation and rescheduling run inside PostgreSQL Serializable transactions on the backend (POST /api/v1/appointments), validating overlapping bookings against each branch’s slotCapacity.',
  },
  {
    id: 'bk-2',
    group: 'Vehicle Owners',
    categoryId: 'bookings',
    categoryLabel: 'Bookings and Appointments',
    question: 'Can I reschedule or cancel an appointment?',
    answer:
      'Yes, before vehicle check-in. Once a workshop checks the vehicle in and opens a job card, cancellation and rescheduling are blocked server-side to keep bay records consistent.',
  },
  {
    id: 'bk-3',
    group: 'Vehicle Owners',
    categoryId: 'bookings',
    categoryLabel: 'Bookings and Appointments',
    question: 'Are the workshops and reviews shown right now live?',
    answer:
      'During this preview stage, workshop listings, quotes, and booking previews are explicitly labeled as demonstration data until live PostgreSQL and Supabase credentials are connected.',
  },

  // 4. Repair Estimates and Approvals
  {
    id: 'est-1',
    group: 'Vehicle Owners',
    categoryId: 'estimates',
    categoryLabel: 'Repair Estimates and Approvals',
    question: 'Do I have to approve repairs before the workshop begins work?',
    answer:
      'Yes. ServiceLane is designed around explicit, versioned digital approvals. If additional issues are found mid-job, the workshop creates a new estimate version for you to approve or decline.',
  },
  {
    id: 'est-2',
    group: 'Workshops',
    categoryId: 'estimates',
    categoryLabel: 'Repair Estimates and Approvals',
    question: 'What happens when a workshop revises an already-sent estimate?',
    answer:
      'The backend creates a new immutable version (for example, v1 → v2) and marks the previous version as SUPERSEDED. Prior approval records and version history are preserved for audit clarity.',
  },

  // 5. Payments and Invoices
  {
    id: 'pay-1',
    group: 'Vehicle Owners',
    categoryId: 'payments',
    categoryLabel: 'Payments and Invoices',
    question: 'Are estimate and invoice totals calculated in the browser?',
    answer:
      'No. All line-item subtotals, discounts, taxes, and grand totals are computed and validated strictly on the backend using fixed-precision Decimal columns in PostgreSQL.',
  },
  {
    id: 'pay-2',
    group: 'Workshops',
    categoryId: 'payments',
    categoryLabel: 'Payments and Invoices',
    question: 'Does ServiceLane currently include a live online payment gateway?',
    answer:
      'Live online card/UPI checkout is out of MVP scope. Currently, the backend issues invoices from approved estimates and tracks manual payment statuses (Unpaid, Partially Paid, Paid, Refunded, Void).',
  },

  // 6. Workshop Registration
  {
    id: 'wreg-1',
    group: 'Workshops',
    categoryId: 'workshop-registration',
    categoryLabel: 'Workshop Registration',
    question: 'Do independent workshops keep their own identity and pricing?',
    answer:
      'Yes. Unlike pure aggregator networks that hide garages behind one brand, ServiceLane showcases each independent workshop’s own profile, specialties, hours, and transparent service catalog.',
  },
  {
    id: 'wreg-2',
    group: 'Workshops',
    categoryId: 'workshop-registration',
    categoryLabel: 'Workshop Registration',
    question: 'What status does a newly registered workshop receive?',
    answer:
      'In the database schema, new workshops start in PENDING_VERIFICATION status before transitioning to ACTIVE once verified.',
  },

  // 7. Workshop Operations
  {
    id: 'wops-1',
    group: 'Workshops',
    categoryId: 'workshop-operations',
    categoryLabel: 'Workshop Operations',
    question: 'Can repair job cards jump directly from Open to Delivered?',
    answer:
      'No. The backend enforces an explicit repair lifecycle state machine (OPEN → INSPECTING → ESTIMATE_PENDING → APPROVED → IN_PROGRESS → QUALITY_CHECK → READY_FOR_PICKUP → DELIVERED).',
  },
  {
    id: 'wops-2',
    group: 'Workshops',
    categoryId: 'workshop-operations',
    categoryLabel: 'Workshop Operations',
    question: 'Can technicians submit inspection photos from a tablet?',
    answer:
      'Yes. The inspection bay checklist supports touch-friendly ratings (PASS, ATTENTION, URGENT) and validates JPEG, PNG, or WebP files up to 5 MB. Private signed object storage URLs connect in deployment setup.',
  },

  // 8. Security and Privacy
  {
    id: 'sec-1',
    group: 'Workshops',
    categoryId: 'security',
    categoryLabel: 'Security and Privacy',
    question: 'Can technicians be restricted from viewing workshop financial settings?',
    answer:
      'Yes. Backend role guards (WorkshopMemberGuard + @WorkshopRoles) restrict financial settings, revenue summary reports, and invoice/estimate endpoints away from the TECHNICIAN role.',
  },
  {
    id: 'sec-2',
    group: 'Workshops',
    categoryId: 'security',
    categoryLabel: 'Security and Privacy',
    question: 'How does ServiceLane prevent cross-workshop data access?',
    answer:
      'The backend never trusts a frontend-supplied workshopId for authorization. It derives tenant access strictly from verified active staff_members records in PostgreSQL.',
  },
];

export const HELP_GUIDES: readonly StepByStepGuide[] = [
  // Vehicle Owners (6 guides)
  {
    id: 'owner-vehicles',
    audience: 'Vehicle Owners',
    categoryId: 'vehicles',
    title: 'How to register and manage a vehicle',
    summary: 'Add your plate, make, model, fuel type, and odometer reading inside your Garage.',
    status: 'Interactive Preview',
    routeHref: '/garage/vehicles',
    routeLabel: 'Open Vehicles',
    steps: [
      'Open Customer Garage → Vehicles.',
      'Select Add Vehicle and enter your registration plate, make, model, year, and fuel type.',
      'Optionally add your current odometer reading in km.',
      'Save to keep future bookings and service history linked to that vehicle.',
    ],
  },
  {
    id: 'owner-find-workshop',
    audience: 'Vehicle Owners',
    categoryId: 'bookings',
    title: 'How to find a suitable workshop',
    summary: 'Filter independent garages by location, service category, or interactive map view.',
    status: 'Interactive Preview',
    routeHref: '/workshops',
    routeLabel: 'Browse Workshops',
    steps: [
      'Open Workshops from the top navigation or hero search bar.',
      'Enter a city, area, or workshop name and optionally pick a service category.',
      'Switch between List and Map views (MapLibre GL JS + OpenStreetMap).',
      'Open a workshop profile to review offered services and operating hours.',
    ],
  },
  {
    id: 'owner-booking',
    audience: 'Vehicle Owners',
    categoryId: 'bookings',
    title: 'How to create a booking',
    summary: 'Reserve a time slot through the 3-step booking flow with conflict protection.',
    status: 'Backend API Ready',
    routeHref: '/garage/bookings',
    routeLabel: 'Open Bookings',
    steps: [
      'Go to Customer Garage → Bookings.',
      'Choose your workshop and service category.',
      'Pick a preferred date and available time slot.',
      'Confirm the summary. Live API enforcement prevents concurrent double-booking.',
    ],
  },
  {
    id: 'owner-estimates',
    audience: 'Vehicle Owners',
    categoryId: 'estimates',
    title: 'How to review and approve repair estimates',
    summary: 'Inspect itemized parts, labor, and taxes before authorizing work.',
    status: 'Scheduled',
    routeHref: '/garage/estimates',
    routeLabel: 'View Estimates Page',
    steps: [
      'Open Customer Garage → Estimates once a workshop sends an estimate version.',
      'Review separated parts, labor, consumables, and tax lines.',
      'Check linked inspection findings and note the version number (v1, v2, etc.).',
      'Full live customer approval controls connect once backend auth is enabled.',
    ],
  },
  {
    id: 'owner-repairs',
    audience: 'Vehicle Owners',
    categoryId: 'workshop-operations',
    title: 'How to monitor repair progress',
    summary: 'Follow status transitions from check-in through quality check to pickup.',
    status: 'Scheduled',
    routeHref: '/garage/repairs',
    routeLabel: 'View Repairs Page',
    steps: [
      'Open Customer Garage → Repairs to check active job status milestones.',
      'Backend enforces valid state transitions (Open → Inspecting → In Progress → Ready).',
      'Live Socket.IO push updates connect once staging credentials are configured.',
    ],
  },
  {
    id: 'owner-invoices',
    audience: 'Vehicle Owners',
    categoryId: 'payments',
    title: 'How to access invoices',
    summary: 'Review issued invoices and payment statuses linked to your completed jobs.',
    status: 'Scheduled',
    routeHref: '/garage/estimates',
    routeLabel: 'Open Estimates & Invoices',
    steps: [
      'Invoices are generated server-side from the latest approved estimate version.',
      'Track payment status (Unpaid, Partially Paid, Paid).',
      'Dedicated printable customer invoice view is scheduled for a future milestone.',
    ],
  },

  // Workshops (6 guides)
  {
    id: 'shop-register',
    audience: 'Workshops',
    categoryId: 'workshop-registration',
    title: 'How to register a workshop',
    summary: 'Onboard an independent garage owner account through the registration flow.',
    status: 'Backend API Ready',
    routeHref: '/register',
    routeLabel: 'Open Register',
    steps: [
      'Open /register and select Workshop Owner.',
      'Enter your full name, business email, and password (Zod-validated).',
      'New workshop profiles start as PENDING_VERIFICATION until reviewed.',
    ],
  },
  {
    id: 'shop-settings',
    audience: 'Workshops',
    categoryId: 'workshop-registration',
    title: 'How to configure services and pricing',
    summary: 'Manage workshop profile details, tax info, and service catalog (Owner only).',
    status: 'Backend API Ready',
    routeHref: '/workshop/settings',
    routeLabel: 'Open Settings',
    steps: [
      'Open Workshop Portal → Settings as a WORKSHOP_OWNER.',
      'Backend endpoint PATCH /api/v1/workshop/settings blocks non-owner roles with 403.',
      'Interactive catalog & pricing UI forms are scheduled to connect to live auth.',
    ],
  },
  {
    id: 'shop-appointments',
    audience: 'Workshops',
    categoryId: 'bookings',
    title: 'How to manage appointments',
    summary: 'Review booked bays and convert arriving vehicles into digital job cards.',
    status: 'Scheduled',
    routeHref: '/workshop/appointments',
    routeLabel: 'Open Appointments',
    steps: [
      'Open Workshop Portal → Appointments to review daily bookings.',
      'Checking in a vehicle updates the appointment to CHECKED_IN and links a JobCard.',
      'Interactive live queue connects once PostgreSQL and Supabase Auth are configured.',
    ],
  },
  {
    id: 'shop-job-cards',
    audience: 'Workshops',
    categoryId: 'workshop-operations',
    title: 'How to create digital job cards',
    summary: 'Capture complaints, odometer readings, and technician assignments.',
    status: 'Backend API Ready',
    routeHref: '/workshop/job-cards',
    routeLabel: 'Open Job Cards',
    steps: [
      'Advisors and owners call POST /api/v1/workshop/job-cards with complaint & vehicle ID.',
      'Technicians only see job cards assigned directly to them.',
      'Every job card creation writes an audit log entry.',
    ],
  },
  {
    id: 'shop-estimates',
    audience: 'Workshops',
    categoryId: 'estimates',
    title: 'How to submit repair estimates',
    summary: 'Build itemized estimates with server-side math and immutable versioning.',
    status: 'Interactive Preview',
    routeHref: '/workshop/estimates',
    routeLabel: 'Open Estimate Builder',
    steps: [
      'Open Workshop Portal → Estimates.',
      'Add separated PART, LABOR, CONSUMABLE, or DISCOUNT rows with tax rates.',
      'Sending a revision creates a new version (v1 → v2) and marks the prior SUPERSEDED.',
      'Final totals are always recalculated server-side before saving.',
    ],
  },
  {
    id: 'shop-progress',
    audience: 'Workshops',
    categoryId: 'workshop-operations',
    title: 'How to update repair progress',
    summary: 'Run bay inspections and advance job cards strictly along valid statuses.',
    status: 'Interactive Preview',
    routeHref: '/workshop/inspections',
    routeLabel: 'Open Inspections',
    steps: [
      'Open Workshop Portal → Inspections on a tablet or desktop browser.',
      'Mark checklist items PASS, ATTENTION, or URGENT with notes and photo evidence.',
      'Advance status via PATCH /api/v1/workshop/job-cards/:id/status.',
      'Invalid transitions (such as OPEN → DELIVERED) are rejected automatically.',
    ],
  },
];
