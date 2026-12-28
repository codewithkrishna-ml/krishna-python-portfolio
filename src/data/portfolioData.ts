export type ProjectCategory = 'Finance' | 'Commerce' | 'Operations' | 'Learning' | 'Tools';

export interface VaultProject {
  id: number;
  title: string;
  category: ProjectCategory;
  description: string;
  repo: string;
  concepts: string[];
  architectureNote: string;
  forgePillarId: ForgePillarId;
  isRealWorldPick?: boolean;
  realWorldImpact?: string;
}

export type ForgePillarId = 'core' | 'data' | 'storage' | 'patterns';

export interface ForgePillar {
  id: ForgePillarId;
  index: string;
  title: string;
  summary: string;
  tools: string[];
  practiceRule: string;
  sampleSignature: string;
  relatedProjectIds: number[];
}

export const PORTFOLIO_IMAGES = {
  portrait: '/src/assets/images/krishna_studio_portrait_1797414887221.jpg',
  forge: '/src/assets/images/forge_architecture_visual_1797414887586.jpg',
  workspace: '/src/assets/images/vault_workspace_detail_1797414888674.jpg',
} as const;

export const SOCIAL_LINKS = {
  github: 'https://github.com/codewithkrishna-ml',
  linkedin: 'https://www.linkedin.com/in/krishna-raykwar-246b39445',
} as const;

export const VAULT_PROJECTS: VaultProject[] = [
  {
    id: 1,
    title: 'Core Bank Account Management System',
    category: 'Finance',
    description: 'Encapsulation, account operations, and strict transaction checks.',
    repo: 'python-banking-system',
    concepts: ['Encapsulation', 'Balance Guards', 'Transaction History'],
    architectureNote: 'Protects account balances behind private attributes and validates every deposit or withdrawal before mutating state.',
    forgePillarId: 'patterns',
  },
  {
    id: 2,
    title: 'WealthMatrix Budget Tracker',
    category: 'Finance',
    description: 'Budget tracking and validation for personal spending workflows.',
    repo: 'wealthmatrix-budget-tracker',
    concepts: ['Category Aggregation', 'Input Validation', 'Threshold Alerts'],
    architectureNote: 'Separates expense entry validation from summary reporting so spending limits stay predictable across categories.',
    forgePillarId: 'data',
  },
  {
    id: 3,
    title: 'Insurance Claim Manager',
    category: 'Finance',
    description: 'Policy records, client mapping, and multi-step claim validation.',
    repo: 'insurance-claim-manager-oop',
    concepts: ['Entity Mapping', 'Claim Lifecycle', 'Status Transitions'],
    architectureNote: 'Models policyholders, active policies, and claim reviews as distinct classes with explicit transition rules.',
    forgePillarId: 'patterns',
  },
  {
    id: 4,
    title: 'ATM Transaction Simulator',
    category: 'Finance',
    description: 'PIN verification, balance checks, and session-safe transaction flows.',
    repo: 'atm-machine-simulator',
    concepts: ['PIN Authentication', 'Session Guard', 'Retry Limits'],
    architectureNote: 'Implements controlled menu dispatch with PIN attempt tracking and atomic balance updates.',
    forgePillarId: 'core',
  },
  {
    id: 5,
    title: 'Stock Market & Portfolio Simulator',
    category: 'Finance',
    description: 'Terminal-based equity portfolio tracking and trade execution simulation.',
    repo: '-python-trading-portfolio-simulator',
    concepts: ['Portfolio Valuation', 'Order Execution', 'Profit & Loss'],
    architectureNote: 'Tracks holdings, average buy price, and realized gains across simulated market price movements.',
    forgePillarId: 'data',
  },
  {
    id: 6,
    title: 'LogiMatrix Warehouse Management',
    category: 'Operations',
    description: 'Inventory records, supplier mapping, and low-stock alert workflows.',
    repo: 'logimatrix-warehouse-oop',
    concepts: ['Inventory Ledger', 'Supplier Relations', 'Reorder Alerts'],
    architectureNote: 'Coordinates SKU quantities, incoming shipments, and reorder thresholds inside a unified warehouse manager.',
    forgePillarId: 'core',
  },
  {
    id: 7,
    title: 'Cloud Kitchen & Restaurant Billing',
    category: 'Commerce',
    description: 'Order lifecycle stages, itemized billing, discounts, and tax calculations.',
    repo: 'cloud-kitchen-billing-oop',
    concepts: ['Order Pipeline', 'Tax Calculation', 'Receipt Formatting'],
    architectureNote: 'Decouples menu pricing from discount rules and tax computation to keep invoice generation deterministic.',
    forgePillarId: 'core',
  },
  {
    id: 8,
    title: 'Smart Parking & EV Charging',
    category: 'Operations',
    description: 'Parking bay allocation, EV charging slots, and real-time occupancy tracking.',
    repo: 'smart-parking-ev-charging-oop',
    concepts: ['Slot Allocation', 'Polymorphism', 'Duration Billing'],
    architectureNote: 'Distinguishes standard bays from EV charger bays while sharing a clean vehicle check-in/out interface.',
    forgePillarId: 'patterns',
  },
  {
    id: 9,
    title: 'E-Commerce Shopping Cart',
    category: 'Commerce',
    description: 'Product catalog browsing, cart updates, stock checks, and checkout.',
    repo: 'ecommerce-shopping-cart',
    concepts: ['Catalog Lookup', 'Stock Reservation', 'Cart State'],
    architectureNote: 'Verifies live inventory before adding line items and computes final totals cleanly at checkout.',
    forgePillarId: 'core',
  },
  {
    id: 10,
    title: 'Smart Vending Machine',
    category: 'Commerce',
    description: 'Product slot inventory, payment handling, and exact change simulation.',
    repo: 'smart-vending-machine',
    concepts: ['State Handling', 'Change Calculation', 'Slot Stock'],
    architectureNote: 'Prevents dispensing when stock is empty or inserted balance is insufficient, returning exact change.',
    forgePillarId: 'core',
  },
  {
    id: 11,
    title: 'GoRide Core',
    category: 'Operations',
    description: 'Ride-sharing dispatch workflows built around rider and vehicle objects.',
    repo: 'goride-core-oop',
    concepts: ['Composition', 'Driver Matching', 'Fare Estimation'],
    architectureNote: 'Connects Rider, Driver, and Trip objects through explicit dispatch states and distance-based fare math.',
    forgePillarId: 'patterns',
  },
  {
    id: 12,
    title: 'Digital Movie Ticket Booking',
    category: 'Commerce',
    description: 'Interactive theatre seat matrices and double-booking prevention.',
    repo: 'digital-movie-ticket-booking',
    concepts: ['2D Seat Matrix', 'Booking Validation', 'Showtime State'],
    architectureNote: 'Maintains seat availability maps per screening so occupied seats cannot be reserved twice.',
    forgePillarId: 'core',
  },
  {
    id: 13,
    title: 'Virtual Garage & Vehicle System',
    category: 'Operations',
    description: 'Vehicle hierarchies, garage capacity limits, and service history logs.',
    repo: 'virtual-garage-vehicle-system',
    concepts: ['Inheritance', 'Capacity Constraints', 'Service Logs'],
    architectureNote: 'Uses base Vehicle classes specialized by vehicle type while enforcing bay limits inside Garage.',
    forgePillarId: 'patterns',
  },
  {
    id: 14,
    title: 'University Management System',
    category: 'Learning',
    description: 'Structured records for students, faculty members, and academic courses.',
    repo: 'university-management-system-oop',
    concepts: ['Entity Relationships', 'Department Structure', 'Role Separation'],
    architectureNote: 'Organizes academic roles and course enrollments with clean lookup methods and duplicate guards.',
    forgePillarId: 'patterns',
  },
  {
    id: 15,
    title: 'LMS Course Manager',
    category: 'Learning',
    description: 'Course creation, module tracking, and student enrollment workflows.',
    repo: 'lms-course-manager-oop',
    concepts: ['Enrollment Rules', 'Course Registry', 'Completion State'],
    architectureNote: 'Tracks student enrollment caps and module completion flags across multiple active courses.',
    forgePillarId: 'core',
  },
  {
    id: 16,
    title: 'Learning Progress Tracker',
    category: 'Learning',
    description: 'Persistent study logs backed by structured CSV and JSON data handling.',
    repo: 'learning-progress-tracker-oop',
    concepts: ['CSV & JSON I/O', 'File Persistence', 'Progress Summaries'],
    architectureNote: 'Persists daily coding milestones to local files and reloads prior progress cleanly on startup.',
    forgePillarId: 'storage',
  },
  {
    id: 17,
    title: 'Student Performance Tracker',
    category: 'Learning',
    description: 'Structured grade analysis, averages, and academic performance reports.',
    repo: 'student-performance-tracker-',
    concepts: ['Score Aggregation', 'Grade Bands', 'Tabular Reporting'],
    architectureNote: 'Computes subject averages, class rankings, and clean formatted scorecards from student records.',
    forgePillarId: 'data',
  },
  {
    id: 18,
    title: 'Online Examination Simulator',
    category: 'Learning',
    description: 'Separate teacher question-bank setup and timed student exam workflows.',
    repo: '-online-exam-simulator',
    concepts: ['Role Workflows', 'Automated Grading', 'Question Bank'],
    architectureNote: 'Isolates exam authoring privileges from student attempt sessions and computes results automatically.',
    forgePillarId: 'core',
  },
  {
    id: 19,
    title: 'Hospital Database Simulator',
    category: 'Operations',
    description: 'Connected doctor schedules, patient records, and appointment booking.',
    repo: 'hospital-database-simulator',
    concepts: ['Relational Records', 'Appointment Slots', 'Patient History'],
    architectureNote: 'Links patient visits to assigned physicians while preventing overlapping appointment allocations.',
    forgePillarId: 'storage',
  },
  {
    id: 20,
    title: 'Recruitment & Job Portal',
    category: 'Operations',
    description: 'Candidate profiles, job listings, and recruiter application tracking.',
    repo: '-job-portal-simulator',
    concepts: ['Matching Logic', 'Application Pipeline', 'Dual Views'],
    architectureNote: 'Routes candidate applications to active job postings and tracks review stages per applicant.',
    forgePillarId: 'core',
  },
  {
    id: 21,
    title: 'Payroll & Attendance Tracker',
    category: 'Operations',
    description: 'Attendance logs, leave deductions, and automated salary calculations.',
    repo: 'payroll-attendance-system-oop',
    concepts: ['Attendance Logs', 'Payroll Math', 'Exception Handling'],
    architectureNote: 'Computes monthly net pay directly from verified attendance days and configured deduction rules.',
    forgePillarId: 'data',
  },
  {
    id: 22,
    title: 'School Library Management',
    category: 'Learning',
    description: 'Book catalog search, borrowing rules, returns, and shelf availability.',
    repo: 'school-library-management-system',
    concepts: ['Catalog Search', 'Issue & Return', 'Copy Tracking'],
    architectureNote: 'Tracks available vs. borrowed copy counts and enforces member borrowing limits.',
    forgePillarId: 'storage',
  },
  {
    id: 23,
    title: 'Library Management System (OOP)',
    category: 'Learning',
    description: 'Object-oriented book inventory, lending logs, and member records.',
    repo: '-library-management-system-oop',
    concepts: ['Class Collaboration', 'Member Ledgers', 'Due Validation'],
    architectureNote: 'Refactors library operations into clean Book, Member, and Library controller responsibilities.',
    forgePillarId: 'patterns',
  },
  {
    id: 24,
    title: 'Smart Chess Game',
    category: 'Tools',
    description: 'Turn-based chess rules engine paired with a clean desktop interface.',
    repo: 'smart-chess-game-oop',
    concepts: ['Board State', 'Move Validation', 'GUI Integration'],
    architectureNote: 'Separates legal move generation for each piece class from board rendering and turn management.',
    forgePillarId: 'patterns',
  },
  {
    id: 25,
    title: 'ShadowLock Credentials Vault',
    category: 'Tools',
    description: 'Local credential storage with password-strength validation checks.',
    repo: 'shadow-lock-vault',
    concepts: ['Regex Validation', 'JSON Storage', 'Strength Rules'],
    architectureNote: 'Evaluates password entropy against character rules before persisting structured vault entries.',
    forgePillarId: 'storage',
  },
  {
    id: 26,
    title: 'Python Calculator',
    category: 'Tools',
    description: 'Compact multi-operation arithmetic utility with safe division guards.',
    repo: 'Python-calculator',
    concepts: ['Function Dispatch', 'Zero-Division Guard', 'Clean CLI'],
    architectureNote: 'Demonstrates clean operator mapping and defensive input parsing for reliable arithmetic.',
    forgePillarId: 'core',
  },
];

export const FORGE_PILLARS: ForgePillar[] = [
  {
    id: 'core',
    index: '01',
    title: 'Core Systems',
    summary: 'Structuring real-world workflows into predictable Python modules, clean functions, and defensive control flow.',
    tools: ['Python 3', 'Object-Oriented Design', 'SQL Fundamentals', 'Exception Handling'],
    practiceRule: 'Keep every method responsible for one state transition and reject invalid inputs before mutating state.',
    sampleSignature: 'def process_order(self, order_id: str) -> OrderReceipt:',
    relatedProjectIds: [4, 6, 7, 9, 10, 12, 15, 18, 20, 26],
  },
  {
    id: 'data',
    index: '02',
    title: 'Data Workflows',
    summary: 'Transforming raw records into structured tables, summary metrics, and validated calculations.',
    tools: ['Pandas', 'NumPy', 'Tabular Aggregation', 'Numeric Validation'],
    practiceRule: 'Validate record schemas at entry so downstream averages, balances, and totals stay trustworthy.',
    sampleSignature: 'summary = df.groupby("category")["amount"].agg(["sum", "mean"])',
    relatedProjectIds: [2, 5, 17, 21],
  },
  {
    id: 'storage',
    index: '03',
    title: 'Storage & Persistence',
    summary: 'Saving and reloading application state reliably across sessions with structured file formats.',
    tools: ['JSON', 'CSV', 'File I/O', 'Schema Validation'],
    practiceRule: 'Handle missing files, corrupt rows, and atomic writes gracefully instead of assuming clean disk state.',
    sampleSignature: 'with open(path, "w", encoding="utf-8") as f: json.dump(payload, f, indent=2)',
    relatedProjectIds: [16, 19, 22, 25],
  },
  {
    id: 'patterns',
    index: '04',
    title: 'Design Patterns',
    summary: 'Modeling domain entities so systems remain readable, testable, and easy to extend as requirements grow.',
    tools: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Composition & Regex'],
    practiceRule: 'Prefer composition for collaborating entities and guard internal state behind clear public methods.',
    sampleSignature: 'class CheckingAccount(BankAccount): # overrides withdraw with overdraft rule',
    relatedProjectIds: [1, 3, 8, 11, 13, 14, 23, 24],
  },
];

export const ENGINEERING_STEPS = [
  {
    num: '01',
    title: 'Start with the problem',
    body: 'Break a real-world workflow into small steps, identify the entities involved, and define what a valid outcome looks like.',
  },
  {
    num: '02',
    title: 'Build clear systems',
    body: 'Use Python classes, focused functions, and explicit validation so an application stays readable as features grow.',
  },
  {
    num: '03',
    title: 'Test the edge cases',
    body: 'Account for empty inputs, negative numbers, duplicate actions, and missing files before trusting any result.',
  },
] as const;

export const CRAFT_PRINCIPLES = [
  {
    num: '01',
    title: 'Clarity over cleverness',
    body: 'Readable names and simple structure make the intent obvious to the next person reading the file.',
  },
  {
    num: '02',
    title: 'Structure before scale',
    body: 'Organize responsibilities early so new features have a clear, predictable place to live.',
  },
  {
    num: '03',
    title: 'Expect the unexpected',
    body: 'Validate inputs and design for invalid states instead of assuming every action will be ideal.',
  },
] as const;

export const REAL_WORLD_PICKS: { projectId: number; whyItMatters: string }[] = [
  {
    projectId: 1,
    whyItMatters:
      'Models real financial ledger invariants: protects private account balances via encapsulation and rejects invalid withdrawals before state ever mutates.',
  },
  {
    projectId: 8,
    whyItMatters:
      'Solves modern urban EV infrastructure allocation by separating standard bays from EV chargers while sharing a clean vehicle check-in/out interface.',
  },
  {
    projectId: 19,
    whyItMatters:
      'Prevents overlapping doctor appointments and organizes relational patient visit histories—a core workflow in every clinic software stack.',
  },
  {
    projectId: 6,
    whyItMatters:
      'Tracks warehouse SKUs, supplier mappings, and automated low-stock reorder alerts before inventory runs dry.',
  },
  {
    projectId: 25,
    whyItMatters:
      'Enforces practical personal security hygiene with Regex password-entropy auditing prior to structured local credential storage.',
  },
];
