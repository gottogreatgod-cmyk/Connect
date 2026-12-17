// Generated client projection. No credentials, source paths or operator records.
globalThis.SV_CATALOG = {
 "digest": "bb77271682dde95c51e9f0251e274728228c01eedd3e75ba5bf05ce253c9ccea",
 "groups": [
  {
   "id": "visibility",
   "title": "Discovery & growth"
  },
  {
   "id": "website",
   "title": "Websites & customer experience"
  },
  {
   "id": "sales",
   "title": "Sales & customer relationships"
  },
  {
   "id": "messaging",
   "title": "Messaging & AI assistance"
  },
  {
   "id": "commerce",
   "title": "Orders, stock & bookings"
  },
  {
   "id": "members",
   "title": "Memberships & access"
  },
  {
   "id": "team",
   "title": "People & finance"
  },
  {
   "id": "automation",
   "title": "Data & automation"
  },
  {
   "id": "care",
   "title": "Security & ongoing care"
  }
 ],
 "presets": [
  {
   "id": "restaurant",
   "label": "Restaurants & cafés",
   "capabilities": [
    "website",
    "restaurant-menu",
    "pickup-delivery",
    "table-reservations",
    "email-marketing",
    "analytics"
   ]
  },
  {
   "id": "fitness",
   "label": "Gyms & membership clubs",
   "capabilities": [
    "website",
    "memberships",
    "classes",
    "check-in",
    "member-mobile",
    "voice-receptionist"
   ]
  },
  {
   "id": "furniture",
   "label": "Furniture & cabinet workshops",
   "capabilities": [
    "website",
    "furniture-workshop",
    "quotes",
    "crm",
    "invoicing"
   ]
  },
  {
   "id": "retail",
   "label": "Retail & ecommerce",
   "capabilities": [
    "website",
    "ecommerce",
    "point-of-sale",
    "inventory",
    "email-marketing",
    "analytics"
   ]
  },
  {
   "id": "beauty",
   "label": "Beauty & wellness",
   "capabilities": [
    "website",
    "appointments",
    "sms-marketing",
    "crm",
    "reputation"
   ]
  },
  {
   "id": "services",
   "label": "Professional services",
   "capabilities": [
    "website",
    "online-intake",
    "crm",
    "quotes",
    "appointments",
    "transactional-email"
   ]
  },
  {
   "id": "trades",
   "label": "Trades & field services",
   "capabilities": [
    "website",
    "field-service",
    "quotes",
    "crm",
    "invoicing"
   ]
  },
  {
   "id": "health",
   "label": "Clinics & care providers",
   "capabilities": [
    "website",
    "appointments",
    "online-intake",
    "human-handoff",
    "access-security"
   ]
  },
  {
   "id": "accommodation",
   "label": "Accommodation & property",
   "capabilities": [
    "website",
    "online-intake",
    "crm",
    "transactional-email",
    "human-handoff"
   ]
  },
  {
   "id": "education",
   "label": "Education & training",
   "capabilities": [
    "website",
    "classes",
    "online-intake",
    "customer-portal",
    "email-marketing"
   ]
  },
  {
   "id": "events",
   "label": "Events & venues",
   "capabilities": [
    "website",
    "online-intake",
    "check-in",
    "email-marketing",
    "analytics"
   ]
  },
  {
   "id": "nonprofit",
   "label": "Nonprofits & communities",
   "capabilities": [
    "website",
    "online-intake",
    "memberships",
    "email-marketing",
    "consent"
   ]
  },
  {
   "id": "general",
   "label": "Any other business",
   "capabilities": [
    "public-research",
    "website",
    "online-intake",
    "crm",
    "analytics",
    "monitoring"
   ]
  }
 ],
 "items": [
  {
   "id": "access-security",
   "group": "care",
   "title": "Permissions & security hardening",
   "summary": "Restrict access by role and improve the agreed security controls.",
   "unit": "Review/remediate up to three roles, secrets configuration and one security checklist.",
   "inputs": [
    "The current users, up to three roles and their necessary permissions.",
    "Authentication/session/secret configuration and sensitive data boundaries.",
    "Representative forbidden actions, recovery access and an owner who approves changes."
   ],
   "check": "Test tenant isolation, session recovery, secret handling and offboarding.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 590,
   "monthly": false,
   "consult": false,
   "keywords": [
    "security",
    "permission*",
    "2fa",
    "two factor",
    "passwords",
    "saugum*",
    "teisiu valdym*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "access-review",
     "title": "Access and security reviews"
    },
    {
     "kind": "pack",
     "id": "compliance-workspace",
     "title": "Compliance obligations"
    },
    {
     "kind": "pack",
     "id": "risk-register",
     "title": "Risk register"
    },
    {
     "kind": "pack",
     "id": "security-events",
     "title": "Security events"
    }
   ],
   "skills": []
  },
  {
   "id": "accessibility",
   "group": "website",
   "title": "Accessibility & usability improvements",
   "summary": "Make core tasks easier to complete on phones and assistive technology.",
   "unit": "A defined remediation batch on up to five page templates: keyboard, labels, focus and contrast.",
   "inputs": [
    "The page templates and customer journeys in the remediation batch.",
    "Known barriers, keyboard use cases and any prior accessibility findings.",
    "The intended acceptance checks and who can test with relevant assistive technology."
   ],
   "check": "Test keyboard, labels, contrast and representative customer journeys; record remaining issues.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 390,
   "monthly": false,
   "consult": false,
   "keywords": [
    "accessibility",
    "accessible",
    "wcag",
    "prieinamum*",
    "neigaliesiems"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "accessibility-review",
     "title": "Accessibility review"
    }
   ],
   "skills": [
    "Technical QA"
   ]
  },
  {
   "id": "accounting",
   "group": "team",
   "title": "Accounting system integration",
   "summary": "Keep agreed sales, payments and finance records reconciled with accounting.",
   "unit": "One accounting provider and legal entity, agreed account mappings and a sample reconciliation.",
   "inputs": [
    "One accounting provider and legal entity with accountant-approved mappings.",
    "Accounts, tax codes, invoice/payment/correction triggers and direction of sync.",
    "A sample reconciliation, access permissions and rollback/failure responsibilities."
   ],
   "check": "Accountant approves mapping and tax treatment; verify duplicate and correction handling.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 1490,
   "monthly": false,
   "consult": true,
   "keywords": [
    "accounting",
    "bookkeeping",
    "accountant*",
    "xero",
    "quickbooks",
    "buhalter*",
    "apskait*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "accounting",
     "title": "Bookkeeping journal"
    },
    {
     "kind": "pack",
     "id": "cash-flow",
     "title": "Cash-flow scenarios"
    },
    {
     "kind": "pack",
     "id": "fx-exposure",
     "title": "Foreign-currency exposures"
    },
    {
     "kind": "pack",
     "id": "tax-workspace",
     "title": "Tax obligations workspace"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "advertising",
   "group": "visibility",
   "title": "Advertising & campaign operations",
   "summary": "Connect approved offers, audience plans, landing pages and conversion reporting.",
   "unit": "One advertising account, one campaign, two ad groups and one launch check.",
   "inputs": [
    "The correct advertising account, billing owner and approved spending limit.",
    "One offer, audience/location, landing page and approved creative claims.",
    "Agreed conversion events, consent configuration and who can approve launch."
   ],
   "check": "Owner approves account, budget, creative and tracking; verify spend limits before activation.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 690,
   "monthly": false,
   "consult": false,
   "keywords": [
    "ads",
    "advert*",
    "ad campaign*",
    "google ads",
    "facebook ads",
    "meta ads",
    "ppc",
    "reklam*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "ad-campaigns",
     "title": "Advertising plans and spend"
    }
   ],
   "skills": []
  },
  {
   "id": "ai-budgets",
   "group": "messaging",
   "title": "AI, messaging & usage controls",
   "summary": "Keep AI requests and communications within approved limits.",
   "unit": "One provider budget, per-tenant quotas, usage records and tested stop rules.",
   "inputs": [
    "The provider accounts, project/workspace identifiers and allowed usage units.",
    "Hard quotas, spend ceilings, reset periods and who may approve an increase.",
    "Usage evidence, stop/failure rules and the customer-visible billing boundaries."
   ],
   "check": "Test per-client budgets, alerts, exhaustion behavior and usage reconciliation.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 290,
   "monthly": false,
   "consult": true,
   "keywords": [
    "ai budget*",
    "usage limit*",
    "spending limit*",
    "ai cost*",
    "ai spend*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "ai-budgets",
     "title": "AI and messaging spending budgets"
    }
   ],
   "skills": []
  },
  {
   "id": "analytics",
   "group": "automation",
   "title": "Attribution & reporting dashboard",
   "summary": "Show dated enquiry and conversion evidence alongside known measurement gaps.",
   "unit": "One standard dashboard, up to five metrics and three agreed conversion events.",
   "inputs": [
    "The correct owner-authorized GA4/GSC properties or dated exports.",
    "Up to five dashboard metrics and three agreed conversion events.",
    "Consent choices, periods, currency/time zone and how genuine enquiries are identified."
   ],
   "check": "Verify consent, event mapping, conversion tests and reporting windows.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 290,
   "monthly": false,
   "consult": false,
   "keywords": [
    "analytics",
    "report*",
    "dashboard*",
    "attribution",
    "statistik*",
    "ataskait*",
    "analitik*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "site-analytics",
     "title": "First-party site analytics"
    },
    {
     "kind": "pack",
     "id": "sustainability-records",
     "title": "Sustainability records"
    }
   ],
   "skills": [
    "Outcome Review"
   ]
  },
  {
   "id": "appointments",
   "group": "commerce",
   "title": "Appointments & calendar booking",
   "summary": "Let customers request or reserve a supported service time.",
   "unit": "One supported availability/calendar connector for up to three staff calendars.",
   "inputs": [
    "The chosen supported calendar and up to three staff calendars.",
    "Services, durations, availability, time zones and cancellation rules.",
    "Resource/conflict rules, reminders and the owner of calendar corrections."
   ],
   "check": "Test resource availability, time zones, double booking, cancellation and staff changes.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 690,
   "monthly": false,
   "consult": false,
   "keywords": [
    "appointment*",
    "calendar booking*",
    "online calendar",
    "vizit*",
    "konsultacij*",
    "laiko rezervac*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "appointments",
     "title": "Appointments and booking"
    },
    {
     "kind": "provider",
     "id": "cal-com",
     "title": "Cal.com"
    }
   ],
   "skills": []
  },
  {
   "id": "back-office-ai",
   "group": "messaging",
   "title": "Back-office AI assistant",
   "summary": "Prepare summaries, classify requests and draft routine internal work.",
   "unit": "Existing assistant, one business data source, three bounded tools, approval controls and 30 tests.",
   "inputs": [
    "One approved business data source and three bounded tools.",
    "Which actions require a person’s approval and which records may be read.",
    "Permission matrix, provider budget, fallback process and 30 representative cases."
   ],
   "check": "Scope each tool, protect secrets and require approval before consequential changes.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 2490,
   "monthly": false,
   "consult": true,
   "keywords": [
    "back office",
    "paperwork",
    "admin work",
    "office assistant*",
    "internal assistant*",
    "administracin* darb*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "draft-review",
     "title": "Draft review for AI-assisted work"
    }
   ],
   "skills": []
  },
  {
   "id": "backups",
   "group": "care",
   "title": "Backups, restore & recovery",
   "summary": "Retain recoverable copies of agreed application data and configuration.",
   "unit": "Enhanced backup policy: 30-day retention and one scheduled restore exercise per quarter.",
   "inputs": [
    "The database/files, storage location and agreed retention.",
    "Recovery objectives, encryption/access ownership and restore schedule.",
    "A safe restore target and named person who signs off the recovery exercise."
   ],
   "check": "Complete a restore drill and document retention, encryption and recovery targets.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 39,
   "monthly": true,
   "consult": false,
   "keywords": [
    "backup*",
    "back up",
    "restore",
    "recovery",
    "atsargin* kopij*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "continuity",
     "title": "Continuity plans"
    },
    {
     "kind": "pack",
     "id": "operations",
     "title": "Module database backups, restore drills and health"
    }
   ],
   "skills": []
  },
  {
   "id": "campaign-ai",
   "group": "messaging",
   "title": "AI campaign builder",
   "summary": "Prepare offers, audience suggestions and campaign drafts for review.",
   "unit": "Draft copy/assets and campaign proposals for one channel using an existing builder.",
   "inputs": [
    "One channel, the approved offer, audience and brand/content rules.",
    "Permitted source facts, assets and the reviewer who approves drafts.",
    "Provider limits, quality checks and a separate campaign/publishing approval path."
   ],
   "check": "Review claims, list permissions and spend before any send or advertising activation.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 1490,
   "monthly": false,
   "consult": true,
   "keywords": [
    "ai campaign*",
    "campaign builder",
    "generate campaign*",
    "ad copy",
    "marketing copy"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "draft-review",
     "title": "Draft review for AI-assisted work"
    }
   ],
   "skills": []
  },
  {
   "id": "check-in",
   "group": "members",
   "title": "Front-desk check-in",
   "summary": "Show staff whether an arriving member or guest is eligible.",
   "unit": "One location and an existing browser/QR check-in flow with an audit event.",
   "inputs": [
    "One location and the existing browser/QR entry flow.",
    "Eligibility source, staff override rules and the event history to retain.",
    "Supported scanner/devices and what staff do when a lookup is unavailable."
   ],
   "check": "Test expired plans, duplicate scans, staff overrides and manual fallback.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 790,
   "monthly": false,
   "consult": false,
   "keywords": [
    "check in",
    "checkin",
    "front desk",
    "reception desk",
    "registratur*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "check-in",
     "title": "Front-desk check-in"
    }
   ],
   "skills": []
  },
  {
   "id": "citations",
   "group": "visibility",
   "title": "Directories & authority building",
   "summary": "Keep useful business citations consistent and identify relevant partnerships.",
   "unit": "Audit ten relevant directory entries and prepare up to five owner-approved submissions.",
   "inputs": [
    "Canonical business contact/location facts and the target service area.",
    "Existing directory profiles and accounts the owner can authorize.",
    "Relevant destinations, publication policy and an approved outreach/submission scope."
   ],
   "check": "Review each destination, publication rights and resulting link; no ranking guarantee.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 290,
   "monthly": false,
   "consult": false,
   "keywords": [
    "directories",
    "directory listing*",
    "citation*",
    "business listing*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "citations",
     "title": "Directory listings and citations"
    }
   ],
   "skills": [
    "Backlink / Source Qualification"
   ]
  },
  {
   "id": "classes",
   "group": "commerce",
   "title": "Classes, calendar & personal training",
   "summary": "Coordinate classes, instructors, spaces and eligible participants.",
   "unit": "One class timetable, up to ten class types, capacity and standard booking/cancellation rules.",
   "inputs": [
    "Up to ten class types, timetable, capacities and booking/cancellation rules.",
    "Instructors, locations and any prerequisites or membership eligibility.",
    "The approved waitlist/refund policy and communication requirements."
   ],
   "check": "Test capacity, waitlists, recurring schedules, cancellations and membership eligibility.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 1490,
   "monthly": false,
   "consult": false,
   "keywords": [
    "class",
    "classes",
    "course",
    "courses",
    "personal training",
    "group training",
    "workout*",
    "treniruot*",
    "uzsiemim*",
    "kursai",
    "kursus",
    "kursu"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "classes",
     "title": "Classes and group sessions"
    }
   ],
   "skills": []
  },
  {
   "id": "consent",
   "group": "care",
   "title": "Consent, preferences & retention",
   "summary": "Record communication preferences and apply agreed retention and deletion rules.",
   "unit": "Configure one approved retention schedule and preference flow plus a deletion/export exercise.",
   "inputs": [
    "The owner-approved purposes, preference text and retention schedule.",
    "Current customer/staff records, consent evidence and suppression/deletion rules.",
    "Who authorizes exports/deletion, identity checks and the required provider propagation."
   ],
   "check": "Test permission evidence, opt-out, suppression and permitted data removal.",
   "runtime": {
    "node": "limited",
    "php": "limited"
   },
   "price": 390,
   "monthly": false,
   "consult": false,
   "keywords": [
    "gdpr",
    "consent",
    "cookie*",
    "privacy",
    "bdar",
    "sutikim*",
    "slapuk*",
    "privatum*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "privacy-requests",
     "title": "Privacy and consent requests"
    }
   ],
   "skills": []
  },
  {
   "id": "content-program",
   "group": "visibility",
   "title": "Content & article program",
   "summary": "Keep service pages, guides and articles useful and consistent.",
   "unit": "One four-week calendar and two reviewed articles of up to 800 words from approved business facts.",
   "inputs": [
    "Approved business facts, services, audience and the intended language.",
    "Existing page URLs, preferred tone, genuine examples and image rights.",
    "A reviewer who can approve claims and publication within the agreed content count."
   ],
   "check": "Approve factual claims and intent mapping before publishing; check duplication.",
   "runtime": {
    "node": "source-present",
    "php": "limited"
   },
   "price": 390,
   "monthly": false,
   "consult": false,
   "keywords": [
    "blog*",
    "article*",
    "content plan*",
    "content program*",
    "straipsn*",
    "tinklarast*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "content",
     "title": "Content and publishing"
    },
    {
     "kind": "core-module",
     "id": "seo",
     "title": "SEO and page metadata"
    },
    {
     "kind": "pack",
     "id": "content-program",
     "title": "Content plan and editorial review"
    }
   ],
   "skills": [
    "Article Brief",
    "Content Creation",
    "Content Gap Analysis"
   ]
  },
  {
   "id": "crm",
   "group": "sales",
   "title": "Unified CRM & sales pipeline",
   "summary": "Keep leads, customers, follow-ups and ownership in one reviewed process.",
   "unit": "One sales pipeline, five stages, standard contact history and one clean CSV of up to 500 contacts.",
   "inputs": [
    "The sales stages, contact fields, ownership rules and actual follow-up process.",
    "One clean contact CSV of up to 500 records for the standard unit.",
    "Which customer data may be used, the staff roles and any external CRM that must remain authoritative."
   ],
   "check": "Verify field mapping, deduplication, consent, assignments and permitted two-way updates.",
   "runtime": {
    "node": "limited",
    "php": "limited"
   },
   "price": 1490,
   "monthly": false,
   "consult": false,
   "keywords": [
    "crm",
    "sales pipeline",
    "pipeline",
    "customer database",
    "client database",
    "customer list",
    "client list",
    "klientu baz*",
    "klientu valdym*",
    "pardavimu proces*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "crm",
     "title": "Customers and follow-up"
    },
    {
     "kind": "provider",
     "id": "hubspot",
     "title": "HubSpot"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "customer-portal",
   "group": "website",
   "title": "Customer accounts & portal",
   "summary": "Give customers an authenticated place for their history and enabled services.",
   "unit": "Existing sign-in/recovery and one portal view restricted to the customer's own requests.",
   "inputs": [
    "Customer identity, recovery methods and which own requests/documents are visible.",
    "Staff/customer role boundaries and approved account messages.",
    "The supported runtime, test accounts and the own-request isolation acceptance cases."
   ],
   "check": "Verify recovery and that one customer cannot read another customer’s records.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 790,
   "monthly": false,
   "consult": false,
   "keywords": [
    "portal*",
    "customer account*",
    "client account*",
    "customer login",
    "client login",
    "klientu paskyr*",
    "portal"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "accounts",
     "title": "Customer accounts"
    }
   ],
   "skills": []
  },
  {
   "id": "customer-retention",
   "group": "automation",
   "title": "Segmentation & retention workflows",
   "summary": "Review eligible customer groups and approve useful follow-ups.",
   "unit": "Three additional deterministic segments/retention rules on already available data.",
   "inputs": [
    "Three deterministic segment/retention rules using data already available.",
    "Eligibility, timing, reward/message content and pause conditions.",
    "Suppression/unsubscribe evidence, chosen channels and outcome measurements."
   ],
   "check": "Verify consent, eligibility, frequency, suppression and observed outcomes.",
   "runtime": {
    "node": "limited",
    "php": "limited"
   },
   "price": 790,
   "monthly": false,
   "consult": false,
   "keywords": [
    "retention",
    "win back",
    "repeat customer*",
    "returning customer*",
    "segment*",
    "churn",
    "grizt* klient*",
    "pastovi* klient*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "customer-retention",
     "title": "Retention follow-ups"
    },
    {
     "kind": "provider",
     "id": "hubspot",
     "title": "HubSpot"
    },
    {
     "kind": "provider",
     "id": "sender",
     "title": "Sender"
    }
   ],
   "skills": []
  },
  {
   "id": "data-sync",
   "group": "automation",
   "title": "Data sync & business intelligence",
   "summary": "Keep selected systems and dashboards aligned with a declared data authority.",
   "unit": "Two existing sources, scheduled one-way sync and one standard report model.",
   "inputs": [
    "Two supported sources, their authoritative fields and permitted purpose.",
    "A scheduled one-way mapping and standard reporting model.",
    "Refresh limits, duplicate identifiers, correction/deletion behavior and a failure owner."
   ],
   "check": "Test conflict rules, deletions, replay, permissions and reconciliation.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 1490,
   "monthly": false,
   "consult": true,
   "keywords": [
    "data sync*",
    "sync*",
    "business intelligence",
    "bi",
    "duomenu sinchroniz*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "data-import",
     "title": "Data import and sync staging"
    },
    {
     "kind": "provider",
     "id": "n8n",
     "title": "n8n"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "door-access",
   "group": "members",
   "title": "Door & physical access control",
   "summary": "Link approved entitlements to compatible access hardware.",
   "unit": "One supported access-control vendor, one site and entitlement sync after vendor review.",
   "inputs": [
    "The supported vendor/controller, one site and named hardware specialist.",
    "Member entitlement source and exactly which doors/times are controlled.",
    "Emergency/offline behavior, vendor authorization and supervised acceptance arrangements."
   ],
   "check": "Use a device/vendor survey and supervised pilot; test emergency and offline behavior.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 3490,
   "monthly": false,
   "consult": true,
   "keywords": [
    "door*",
    "access control",
    "turnstile*",
    "gate access",
    "durys",
    "duru",
    "iejimo kontrol*"
   ],
   "parts": [],
   "skills": []
  },
  {
   "id": "ecommerce",
   "group": "commerce",
   "title": "Online store & ecommerce",
   "summary": "Turn a browsable catalog into a tested ordering and fulfilment journey.",
   "unit": "Supported store preset: up to 50 items, one payment provider and basic fulfilment status.",
   "inputs": [
    "Up to 50 products, their approved prices and one supported payment provider.",
    "The fulfilment states, tax/shipping configuration and return/cancellation rules.",
    "Client-owned accounts, customer messages and the standard-store boundaries."
   ],
   "check": "Test cart prices, inventory races, payment outcomes, returns and fulfilment.",
   "runtime": {
    "node": "source-present",
    "php": "adapter-required"
   },
   "price": 2490,
   "monthly": false,
   "consult": false,
   "keywords": [
    "online shop*",
    "online store*",
    "e shop*",
    "eshop*",
    "ecommerce",
    "e commerce",
    "webshop*",
    "web shop*",
    "sell online",
    "el parduotuv*",
    "elektronin* parduotuv*",
    "internetin* parduotuv*",
    "e parduotuv*",
    "prekyb* internetu"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "logistics",
     "title": "Shipments"
    },
    {
     "kind": "pack",
     "id": "online-store",
     "title": "Online store"
    },
    {
     "kind": "pack",
     "id": "order-operations",
     "title": "Order fulfilment"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "email-marketing",
   "group": "messaging",
   "title": "Email campaigns & automation",
   "summary": "Welcome subscribers, share offers and follow up with eligible customer groups.",
   "unit": "One email provider, two segments and two event-triggered journeys using approved templates.",
   "inputs": [
    "An approved sending provider, two segments and two intended journeys.",
    "Permission/eligibility evidence, unsubscribe and suppression sources.",
    "Approved templates, spend/volume limits and the person who reviews delivery outcomes."
   ],
   "check": "Test permission capture, unsubscribe, suppression, segmentation and an approved test campaign.",
   "runtime": {
    "node": "limited",
    "php": "limited"
   },
   "price": 590,
   "monthly": false,
   "consult": false,
   "keywords": [
    "newsletter*",
    "email campaign*",
    "email marketing",
    "mailing list*",
    "mailchimp",
    "naujienlaisk*",
    "el pasto kampanij*",
    "laisku kampanij*"
   ],
   "parts": [
    {
     "kind": "provider",
     "id": "sender",
     "title": "Sender"
    }
   ],
   "skills": []
  },
  {
   "id": "engineering-support",
   "group": "care",
   "title": "Dedicated engineering & support",
   "summary": "Provide an agreed maintenance and improvement process after launch.",
   "unit": "CARE06 plus up to four reserved engineering hours per month; pre-approved tasks and no rollover.",
   "inputs": [
    "The delivered system and a pre-approved task list.",
    "The support window, monthly four-hour allowance and priority owner.",
    "How calls/task handling are counted and how extra work is approved before charging."
   ],
   "check": "Agree staffed hours, priorities, response targets, exclusions and escalation.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 490,
   "monthly": true,
   "consult": false,
   "keywords": [
    "developer*",
    "engineering support",
    "support contract",
    "custom development",
    "programuotoj*",
    "kurej*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "change-requests",
     "title": "Support and change requests"
    }
   ],
   "skills": []
  },
  {
   "id": "esign",
   "group": "sales",
   "title": "Document & signature workflow",
   "summary": "Route reviewed documents to the right people with a traceable receipt.",
   "unit": "One document template and one supported e-sign provider workflow with status/audit references.",
   "inputs": [
    "One document template and the chosen signature provider/account.",
    "Signer identities, access rules, signature level and document version.",
    "The approved signing sequence, retention/export requirements and a responsible reviewer."
   ],
   "check": "Verify signer access, document version, evidence retention and applicable signature needs.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 590,
   "monthly": false,
   "consult": false,
   "keywords": [
    "e signature*",
    "esign*",
    "signature*",
    "sign contract*",
    "signed contract*",
    "contract*",
    "sutart*",
    "el parasas",
    "elektronin* parasas"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "contract-lifecycle",
     "title": "Contract lifecycle"
    },
    {
     "kind": "pack",
     "id": "esign",
     "title": "Simple electronic signatures"
    }
   ],
   "skills": []
  },
  {
   "id": "expenses",
   "group": "team",
   "title": "Expenses & purchasing approvals",
   "summary": "Route purchases and receipts through an agreed approval process.",
   "unit": "One expense/purchase request flow, two approval levels and an export.",
   "inputs": [
    "One request flow, two approval levels and the purchase/expense fields.",
    "Thresholds, permitted receipts/documents and an export destination.",
    "Who may approve, amend or reject their own/other people’s requests."
   ],
   "check": "Verify approval thresholds, receipt access, duplicate detection and accounting handoff.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 790,
   "monthly": false,
   "consult": false,
   "keywords": [
    "expense*",
    "receipts",
    "purchase approval*",
    "islaid*",
    "pirkimu tvirtinim*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "expenses",
     "title": "Expense claims and approval"
    },
    {
     "kind": "pack",
     "id": "spend-control",
     "title": "Budgets and commitments"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "field-service",
   "group": "commerce",
   "title": "Field jobs, dispatch & estimates",
   "summary": "Move a service request from estimate to appointment and completion.",
   "unit": "Existing job board, one estimate-to-job flow and manual assignment for up to ten field staff.",
   "inputs": [
    "One estimate-to-job flow and up to ten field staff.",
    "Job fields, manual assignment, addresses and proof-of-completion requirements.",
    "Customer messages, dispatch ownership and any offline/location requirements."
   ],
   "check": "Verify dispatch permissions, offline needs, job status and customer handoff.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 1990,
   "monthly": false,
   "consult": false,
   "keywords": [
    "field service*",
    "field job*",
    "dispatch*",
    "on site job*",
    "technician*",
    "service call*",
    "isvazim*",
    "meistr* iskvietim*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "delivery-quality",
     "title": "Job quality checks"
    },
    {
     "kind": "pack",
     "id": "field-service",
     "title": "Field service jobs"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "furniture-workshop",
   "group": "commerce",
   "title": "Furniture workshop: cut lists, sheet plans & estimates",
   "summary": "Turn a cabinet design into parts, hardware, sheet plans and an estimate tied to one saved revision.",
   "unit": "One workshop with board and HDF sheet materials: configurator import, revisions, cut list, sheet plans and estimate, up to 1,000 pieces per material.",
   "inputs": [
    "Configurator projects to import, exported as JSON (Baldų projektuoklė, schema 3).",
    "Sheet materials with size, thickness, kerf, trim and grain rule, and the hardware the workshop fits.",
    "Sheet, hardware, labour and other prices, markup and VAT the owner confirms, in one currency."
   ],
   "check": "Compare the calibration project with the configurator’s own cut list; confirm sheet sizes, kerf, trim, grain and prices with the workshop before any quote.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": null,
   "monthly": false,
   "consult": false,
   "keywords": [
    "furniture",
    "cabinet*",
    "cabinetmaker*",
    "carpent*",
    "joiner*",
    "joinery",
    "wardrobe*",
    "kitchen cabinet*",
    "fitted kitchen*",
    "cut list*",
    "cutting list*",
    "cutting plan*",
    "sheet plan*",
    "nesting",
    "cnc",
    "chipboard",
    "mdf",
    "baldai",
    "bald*",
    "spint*",
    "virtuves bald*",
    "pjovim*",
    "pjaustym*",
    "plokst*",
    "stalius",
    "staliai",
    "stalyst*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "workshop",
     "title": "Furniture workshop"
    }
   ],
   "skills": []
  },
  {
   "id": "hosting",
   "group": "care",
   "title": "Hosting, domains & deployment",
   "summary": "Operate the selected runtime on a compatible host with a repeatable release process.",
   "unit": "Managed basic hosting within an agreed resource allowance, daily backup with seven-day retention and health alerts.",
   "inputs": [
    "Supported runtime, client-owned domain/account and expected resource usage.",
    "DNS/deployment access, release window and monitoring contact.",
    "The agreed hosting allowance, backup responsibility and renewal/overage policy."
   ],
   "check": "Verify domains, HTTPS, environment isolation, health checks and rollback.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 49,
   "monthly": true,
   "consult": false,
   "keywords": [
    "hosting",
    "domain*",
    "deploy*",
    "talpin*",
    "domen*",
    "serveri*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "operations",
     "title": "Module database backups, restore drills and health"
    }
   ],
   "skills": []
  },
  {
   "id": "human-handoff",
   "group": "messaging",
   "title": "Support inbox & human handoff",
   "summary": "Give staff clear ownership of unresolved calls, chats and enquiries.",
   "unit": "One support inbox, two queues and a documented human handoff state.",
   "inputs": [
    "One inbox, two queues and the staff who own them.",
    "The chosen channels, service hours and the handoff/return-to-person rules.",
    "What counts as answered, the permitted message history and any mailbox synchronization requirement."
   ],
   "check": "Verify assignment, acknowledgement, escalation and an offline fallback.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 490,
   "monthly": false,
   "consult": false,
   "keywords": [
    "support inbox",
    "helpdesk",
    "help desk",
    "handoff",
    "hand off",
    "human support",
    "shared inbox",
    "pagalbos tarnyb*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "human-handoff",
     "title": "Support inbox and human handoff"
    }
   ],
   "skills": []
  },
  {
   "id": "inventory",
   "group": "commerce",
   "title": "Inventory & purchasing",
   "summary": "Track stock movement, reorder needs and receiving.",
   "unit": "One warehouse, up to 500 SKUs, receipts/issues and one purchase-order flow in an existing module.",
   "inputs": [
    "One warehouse, up to 500 SKUs and the opening stock/source of truth.",
    "Receipts, issues, counts, purchasing steps and adjustment permissions.",
    "Units/recipes if relevant, reconciliation samples and a cutover/rollback owner."
   ],
   "check": "Test returns, counts, simultaneous sales and reconciliation against the stock authority.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 1990,
   "monthly": false,
   "consult": false,
   "keywords": [
    "inventory",
    "stock",
    "stock level*",
    "warehouse*",
    "purchasing",
    "atsarg*",
    "sandel*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "demand-planning",
     "title": "Demand forecasts"
    },
    {
     "kind": "pack",
     "id": "inventory",
     "title": "Inventory and stock"
    },
    {
     "kind": "pack",
     "id": "supplier-management",
     "title": "Supplier offers"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "invoicing",
   "group": "sales",
   "title": "Invoicing & payment reminders",
   "summary": "Keep approved invoices, due dates and reconciliation organized.",
   "unit": "One supported invoicing provider, invoice/status sync and two reminder rules.",
   "inputs": [
    "The invoice provider, legal entity and accountant-approved tax/numbering mapping.",
    "The order-to-invoice trigger, correction rules and approved reminders.",
    "Test invoices, payment-status evidence and a person who can reconcile the sample."
   ],
   "check": "Accountant reviews tax fields and numbering; verify payment and reminder suppression.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 790,
   "monthly": false,
   "consult": false,
   "keywords": [
    "invoice*",
    "invoicing",
    "billing",
    "payment reminder*",
    "saskait*",
    "saskaitos faktur*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "invoicing",
     "title": "Invoices and credit notes"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "keyword-research",
   "group": "visibility",
   "title": "Keyword & search-intent research",
   "summary": "Plan useful pages around city, category and customer intent.",
   "unit": "Up to 100 phrases in one language and market, intent groups and a page map; missing metrics remain unknown.",
   "inputs": [
    "One language and market, the real service area and priority services.",
    "Seed phrases, current pages and the customer questions you want to answer.",
    "Any permitted Search Console or keyword-provider export, including its date and location; otherwise metrics remain unknown."
   ],
   "check": "Separate ideas from licensed measurements and bind every measured query to location and date.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 190,
   "monthly": false,
   "consult": false,
   "keywords": [
    "keyword*",
    "search intent",
    "raktazod*",
    "raktiniai zodziai"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "keyword-research",
     "title": "Keyword research tracker"
    }
   ],
   "skills": [
    "Content Gap Analysis",
    "Keyword + Intent Clustering"
   ]
  },
  {
   "id": "local-seo",
   "group": "visibility",
   "title": "Local SEO & business profiles",
   "summary": "Make location and service information easier to find and understand.",
   "unit": "One authorised business profile: review, agreed field updates and local-page checklist.",
   "inputs": [
    "Confirmed business name, location, hours, services and service area.",
    "Owner access to the correct business profile and site, if updates are included.",
    "Approved photos, destination pages and a baseline period for comparison."
   ],
   "check": "Owner approves business facts; verify each edited listing and record a dated baseline.",
   "runtime": {
    "node": "source-present",
    "php": "limited"
   },
   "price": 390,
   "monthly": false,
   "consult": false,
   "keywords": [
    "more customers",
    "new customers",
    "more clients",
    "daugiau klient*",
    "nauju klient*",
    "seo",
    "google maps",
    "google business",
    "local search",
    "search ranking*",
    "rank on google",
    "found on google",
    "paieskos sistem*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "business",
     "title": "Business configuration"
    },
    {
     "kind": "core-module",
     "id": "seo",
     "title": "SEO and page metadata"
    },
    {
     "kind": "pack",
     "id": "local-seo",
     "title": "Business profile management"
    }
   ],
   "skills": [
    "Google Business Profile Content"
   ]
  },
  {
   "id": "loyalty",
   "group": "members",
   "title": "Loyalty, rewards & referrals",
   "summary": "Recognize eligible repeat customers using sustainable reward rules.",
   "unit": "One existing earn rule, one redemption rule and a recorded adjustment history.",
   "inputs": [
    "One earning rule, one redemption rule, expiry and adjustment policy.",
    "Which actions create or reverse rewards, plus staff authorization.",
    "A small approved pilot, test customers and clear pause/rollback criteria."
   ],
   "check": "Test eligibility, reversals, expiry and agreed reward costs.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 590,
   "monthly": false,
   "consult": false,
   "keywords": [
    "loyalty",
    "reward*",
    "referral*",
    "loyalty points",
    "lojalum*",
    "rekomendacij*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "loyalty",
     "title": "Loyalty and rewards"
    }
   ],
   "skills": []
  },
  {
   "id": "member-mobile",
   "group": "members",
   "title": "Member mobile app: iOS & Android",
   "summary": "Offer an agreed mobile experience for accounts, bookings and notifications.",
   "unit": "Existing cross-platform app shell, one brand, up to six standard screens and one backend.",
   "inputs": [
    "The supported cross-platform shell, one brand, up to six screens and one backend.",
    "Client-owned store accounts, privacy text, assets and device support.",
    "Push/offline requirements, test devices and the release/support owner."
   ],
   "check": "Test both platforms, app-store requirements, updates, recovery and push permissions.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 9900,
   "monthly": false,
   "consult": true,
   "keywords": [
    "mobile app*",
    "ios app*",
    "android app*",
    "phone app*",
    "mobili* programel*",
    "programel*"
   ],
   "parts": [],
   "skills": []
  },
  {
   "id": "memberships",
   "group": "members",
   "title": "Member management & recurring billing",
   "summary": "Organize plans, renewals, freezes and access entitlements.",
   "unit": "One membership plan family, one supported billing provider and standard failed-payment states.",
   "inputs": [
    "One plan family, prices, term, entitlement rules and a supported billing provider.",
    "Renewal, cancellation, failed-payment and customer-notification policies.",
    "Test members, staff permissions and any check-in or access-control requirement."
   ],
   "check": "Test failed renewals, cancellation, proration and access changes against confirmed billing.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 1990,
   "monthly": false,
   "consult": false,
   "keywords": [
    "membership*",
    "members",
    "member management",
    "subscription*",
    "recurring billing",
    "naryst*",
    "nariai",
    "nariu",
    "abonement*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "memberships",
     "title": "Memberships and passes"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    },
    {
     "kind": "provider",
     "id": "stripe",
     "title": "Stripe"
    }
   ],
   "skills": []
  },
  {
   "id": "migration",
   "group": "automation",
   "title": "Data migration & system handover",
   "summary": "Move agreed customer, product and history records with a reversible cutover.",
   "unit": "One clean source, two tables, up to 5000 rows, mapping, dry run and reconciled import.",
   "inputs": [
    "One clean source, two tables and up to 5,000 rows for the configuration unit.",
    "Field mapping, identifiers, data rights and reconciliation totals.",
    "Dry-run data, backup/cutover window and a rollback owner."
   ],
   "check": "Dry-run export/import, reconcile counts and sampled records, and prove restore.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 990,
   "monthly": false,
   "consult": false,
   "keywords": [
    "migrat*",
    "move from",
    "switch from",
    "import our data",
    "perkelt*",
    "perkelim*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "data-import",
     "title": "Data import and sync staging"
    }
   ],
   "skills": []
  },
  {
   "id": "monitoring",
   "group": "care",
   "title": "Monitoring, maintenance & performance",
   "summary": "Watch agreed availability, errors and dated performance measurements.",
   "unit": "Managed care including CARE01/02, updates and up to 45 minutes total human attention per month.",
   "inputs": [
    "The delivered systems, health checks and supported runtime.",
    "Agreed service window, escalation contact, resource limits and update policy.",
    "Backup/restore coverage and how the 45 minutes of monthly human attention are allocated."
   ],
   "check": "Verify alerts, incident ownership, update testing and recovery procedures.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 149,
   "monthly": true,
   "consult": false,
   "keywords": [
    "monitoring",
    "uptime",
    "maintenance",
    "site speed",
    "performance",
    "prieziur*",
    "stebesen*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "operations",
     "title": "Module database backups, restore drills and health"
    }
   ],
   "skills": []
  },
  {
   "id": "multilingual",
   "group": "website",
   "title": "Multilingual website",
   "summary": "Help customers read important pages in their preferred language.",
   "unit": "One additional language for up to eight existing pages, supplied translations and language-routing QA.",
   "inputs": [
    "The additional language and up to eight existing pages for the configuration unit.",
    "Owner-approved translations and translated legal/product content.",
    "Language URLs, locale-specific contacts/currency rules and a native-language reviewer."
   ],
   "check": "Review translations, localized URLs and search metadata with the owner.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 690,
   "monthly": false,
   "consult": false,
   "keywords": [
    "multilingual",
    "languages",
    "translation*",
    "translate*",
    "several languages",
    "kelios kalbos",
    "keliomis kalbomis",
    "vertim*",
    "daugiakalb*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "translations",
     "title": "Multilingual content"
    }
   ],
   "skills": []
  },
  {
   "id": "online-intake",
   "group": "website",
   "title": "Online forms, joining & intake",
   "summary": "Turn an enquiry or joining request into a trackable handoff.",
   "unit": "Two standard forms, up to ten fields each, validation and email/database routing.",
   "inputs": [
    "The two forms, their purpose and up to ten fields per form.",
    "Required validation, permission/privacy text, retention and spam rules.",
    "The receiving team, one request workflow and desired database/email/status destinations."
   ],
   "check": "Test validation, consent, duplicate submissions, spam controls and staff acknowledgement.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 290,
   "monthly": false,
   "consult": false,
   "keywords": [
    "form",
    "forms",
    "intake",
    "sign up form*",
    "signup*",
    "application form*",
    "enquiry form*",
    "inquiry form*",
    "anket*",
    "forma",
    "formos",
    "formas",
    "uzklaus*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "intake",
     "title": "Forms and request inbox"
    }
   ],
   "skills": []
  },
  {
   "id": "payment-security",
   "group": "care",
   "title": "Payment security & reconciliation",
   "summary": "Keep payment credentials out of the app and verify payment state transitions.",
   "unit": "One existing payment flow: duplicate/refund checks, provider-event audit and one settlement sample.",
   "inputs": [
    "The existing payment flow/provider, transaction IDs and event history.",
    "Duplicate, refund and settlement samples plus the finance/reconciliation owner.",
    "Provider responsibilities, exception handling and the independently reviewed scope."
   ],
   "check": "Review provider responsibilities; test signatures, refunds, disputes and reconciliation.",
   "runtime": {
    "node": "source-present",
    "php": "adapter-required"
   },
   "price": 790,
   "monthly": false,
   "consult": true,
   "keywords": [
    "pci",
    "fraud",
    "reconciliation",
    "payment security",
    "chargeback*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "dispute-casework",
     "title": "Payment disputes"
    },
    {
     "kind": "pack",
     "id": "payment-requests",
     "title": "Payment requests and reconciliation"
    }
   ],
   "skills": []
  },
  {
   "id": "payments",
   "group": "sales",
   "title": "Checkout & payment integration",
   "summary": "Collect payment through the chosen provider and reconcile the result.",
   "unit": "One supported hosted payment provider, one currency, success/failure/refund and webhook checks.",
   "inputs": [
    "Merchant-owned gateway account, settlement currency and supported business/country.",
    "The checkout flow, authoritative prices and approved refund/cancellation rules.",
    "Webhook setup, test transactions and a reconciliation/finance contact."
   ],
   "check": "Test signed callbacks, duplicate events, failed payments, refunds and reconciliation.",
   "runtime": {
    "node": "source-present",
    "php": "adapter-required"
   },
   "price": 690,
   "monthly": false,
   "consult": false,
   "keywords": [
    "payment*",
    "checkout",
    "pay online",
    "card payment*",
    "stripe",
    "mokejim*",
    "apmokejim*",
    "atsiskaitym*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "payment-requests",
     "title": "Payment requests and reconciliation"
    },
    {
     "kind": "provider",
     "id": "stripe",
     "title": "Stripe"
    }
   ],
   "skills": []
  },
  {
   "id": "payroll",
   "group": "team",
   "title": "Payroll integration & staff finance",
   "summary": "Transfer approved time and pay inputs into a qualified payroll process.",
   "unit": "One payroll provider/jurisdiction: approved timesheet export and payslip import/access checks.",
   "inputs": [
    "One payroll provider/jurisdiction and qualified payroll ownership.",
    "Approved timesheet export and payslip import schemas, periods and identifiers.",
    "Restricted test data, correction/reconciliation cases and staff document access rules."
   ],
   "check": "A qualified local reviewer verifies calculations, filings, permissions and reconciliation.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 2990,
   "monthly": false,
   "consult": true,
   "keywords": [
    "payroll",
    "salar*",
    "wage*",
    "atlyginim*",
    "algos",
    "algu"
   ],
   "parts": [
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "pickup-delivery",
   "group": "commerce",
   "title": "Pickup & fulfilment workflow",
   "summary": "Route customer pickup orders to staff with visible progress.",
   "unit": "One staff queue, one workflow of up to five states and one customer status view.",
   "inputs": [
    "One pickup/request workflow, up to five states and staff responsibility.",
    "Opening hours, pickup slots, lead times, customer status messages and cancellation rules.",
    "Whether “delivery” actually requires a courier, delivery zones or dispatch beyond pickup."
   ],
   "check": "Verify correct prices, duplicate prevention, staff acknowledgement and status tracking.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 590,
   "monthly": false,
   "consult": false,
   "keywords": [
    "delivery",
    "deliveries",
    "pickup",
    "pick up",
    "takeaway",
    "take away",
    "takeout",
    "order online",
    "online order*",
    "food order*",
    "pristatym*",
    "issinesim*",
    "uzsakym* internetu"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "email",
     "title": "Transactional email"
    },
    {
     "kind": "core-module",
     "id": "pickup",
     "title": "Pickup orders and kitchen"
    }
   ],
   "skills": []
  },
  {
   "id": "point-of-sale",
   "group": "commerce",
   "title": "Point of sale",
   "summary": "Connect counter sales with the chosen product, payment and staff workflow.",
   "unit": "Integrate one supported POS account/location, documented item and order mappings and reconciliation sample.",
   "inputs": [
    "The named supported POS vendor/account and one location.",
    "Item, tax, tender and order mappings approved by the business/POS specialist.",
    "Devices, sample sales/refunds and the reconciliation and offline responsibility."
   ],
   "check": "Pilot the real devices, offline behavior, tax settings and daily reconciliation.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 3490,
   "monthly": false,
   "consult": true,
   "keywords": [
    "point of sale",
    "pos",
    "cash register*",
    "till system*",
    "kasos aparat*",
    "kasos sistem*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "local-till",
     "title": "Local till (non-fiscal)"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "product-catalog",
   "group": "commerce",
   "title": "Product & service catalog",
   "summary": "Maintain current offerings, variants, availability and reviewed prices.",
   "unit": "One catalogue, up to 50 supplied items, eight categories and one clean CSV import.",
   "inputs": [
    "One clean CSV with up to 50 items and eight categories.",
    "Approved names, descriptions, prices/currency, one image per item and availability rules.",
    "Any variants, customer prices or external stock source that must be authoritative."
   ],
   "check": "Verify ownership, variants, currency and synchronized stock/price fields.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 590,
   "monthly": false,
   "consult": false,
   "keywords": [
    "catalog*",
    "catalogue*",
    "product list*",
    "price list*",
    "katalog*",
    "kainorast*",
    "prekiu sarasa*"
   ],
   "parts": [
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "public-research",
   "group": "visibility",
   "title": "Business discovery & competitor research",
   "summary": "Understand the business, its observed competitors and missing public information.",
   "unit": "One business, one area, up to five competitor profiles, dated evidence and a two-page action brief.",
   "inputs": [
    "Business name and an observed website, listing or other identity anchor; a website is optional.",
    "One city / service area, the business category and its actual services.",
    "Target customers, known competitors and the decision this research should support."
   ],
   "check": "Confirm identity, city and source dates; retain unknown values and source links.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 190,
   "monthly": false,
   "consult": false,
   "keywords": [
    "competitor*",
    "market research",
    "business research",
    "konkurent*",
    "rinkos tyrim*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "trade-watch",
     "title": "Trade watch"
    }
   ],
   "skills": [
    "Competitor Analysis"
   ]
  },
  {
   "id": "quotes",
   "group": "sales",
   "title": "Quotes, proposals & approval",
   "summary": "Present scope, exclusions, estimates and approvals clearly.",
   "unit": "One quote template and an approval/decline link with a timestamped decision.",
   "inputs": [
    "The approved quote template, deliverables, price/currency and expiry rules.",
    "Who can prepare, approve, issue and respond to a proposal.",
    "Acceptance/decline wording and the exact scope version that a decision must reference."
   ],
   "check": "Verify quote revision, currency, expiration, acceptance and the exact approved scope.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 290,
   "monthly": false,
   "consult": false,
   "keywords": [
    "quote",
    "quotes",
    "quotation*",
    "estimate*",
    "proposal*",
    "pasiulym*",
    "samat*",
    "kainu pasiulym*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "quotes",
     "title": "Quotes and proposals"
    }
   ],
   "skills": []
  },
  {
   "id": "reputation",
   "group": "visibility",
   "title": "Reviews & reputation workflow",
   "summary": "Request honest feedback and track public reputation with dated sources.",
   "unit": "One review-request workflow with three approved templates and suppression rules.",
   "inputs": [
    "The genuine completed-service trigger and who is eligible for a review request.",
    "Approved templates, the chosen destination and permitted contact channel.",
    "A staff response owner, business hours and any existing suppression / preference records."
   ],
   "check": "Review consent and platform rules; verify the request path and human response queue.",
   "runtime": {
    "node": "source-present",
    "php": "adapter-required"
   },
   "price": 390,
   "monthly": false,
   "consult": false,
   "keywords": [
    "review*",
    "rating*",
    "reputation",
    "atsiliepim*",
    "reiting*",
    "reputacij*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "reputation",
     "title": "Feedback and review responses"
    }
   ],
   "skills": []
  },
  {
   "id": "restaurant-menu",
   "group": "commerce",
   "title": "Restaurant menu & dietary information",
   "summary": "Keep menu prices, availability and owner-reviewed dietary details current.",
   "unit": "Hospitality preset: up to 50 supplied dishes, eight categories and owner-maintained dietary fields.",
   "inputs": [
    "Up to 50 supplied dishes, eight categories, prices and images.",
    "Owner-reviewed ingredients, allergen/dietary fields and availability choices.",
    "The devices and ordering/reservation journeys that will use the menu."
   ],
   "check": "Review allergens and dietary claims; verify changes in the public menu.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 290,
   "monthly": false,
   "consult": false,
   "keywords": [
    "menu*",
    "meniu",
    "dietary",
    "allergen*",
    "alergen*",
    "valgiarast*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "menu",
     "title": "Menu and availability"
    }
   ],
   "skills": []
  },
  {
   "id": "sms-marketing",
   "group": "messaging",
   "title": "SMS campaigns & reminders",
   "summary": "Send opted-in reminders and approved time-sensitive messages.",
   "unit": "One SMS provider, two reminder triggers and opt-out handling where supported.",
   "inputs": [
    "One supported SMS provider, sender identity and destination countries.",
    "Two reminder triggers, templates and the applicable opt-out/preference rules.",
    "Recipient eligibility, message budget and a fallback when delivery fails."
   ],
   "check": "Verify destination support, opt-out, quiet hours, spend cap and delivery receipts.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 590,
   "monthly": false,
   "consult": false,
   "keywords": [
    "sms",
    "text message*",
    "sms reminder*",
    "sms campaign*",
    "trump* zinut*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "messaging",
     "title": "SMS and WhatsApp messaging"
    },
    {
     "kind": "provider",
     "id": "sender",
     "title": "Sender"
    },
    {
     "kind": "provider",
     "id": "twilio",
     "title": "Twilio"
    }
   ],
   "skills": []
  },
  {
   "id": "staff-onboarding",
   "group": "team",
   "title": "Staff onboarding & HR records",
   "summary": "Organize onboarding tasks and role-appropriate staff records.",
   "unit": "One onboarding checklist, up to five document types and role-restricted staff records.",
   "inputs": [
    "The onboarding checklist, up to five document types and responsible people.",
    "The staff roles, access/retention rules and join/leave events.",
    "A clean staff list, permission test accounts and the offboarding process."
   ],
   "check": "Review collected fields, retention, access and offboarding.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 790,
   "monthly": false,
   "consult": false,
   "keywords": [
    "onboarding",
    "hr",
    "hiring",
    "new staff",
    "new employee*",
    "personalo",
    "idarbinim*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "goals-feedback",
     "title": "Goals"
    },
    {
     "kind": "pack",
     "id": "policy-register",
     "title": "Policy register"
    },
    {
     "kind": "pack",
     "id": "recruiting",
     "title": "Recruiting"
    },
    {
     "kind": "pack",
     "id": "staff-feedback",
     "title": "Staff surveys"
    },
    {
     "kind": "pack",
     "id": "staff-onboarding",
     "title": "Staff onboarding and offboarding"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "staff-planning",
   "group": "team",
   "title": "Staff scheduling & time tracking",
   "summary": "Give teams a clear shift schedule and reviewed time record.",
   "unit": "One team of up to 20 staff: shifts, recorded hours, one approval and CSV export.",
   "inputs": [
    "One team of up to 20 staff, shifts and the time-recording method.",
    "Approver, corrections, breaks/time zones and payroll-export fields.",
    "Visibility permissions, retention and representative shift/time exceptions."
   ],
   "check": "Test permissions, time zones, changes, approvals and payroll export.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 990,
   "monthly": false,
   "consult": false,
   "keywords": [
    "staff schedul*",
    "shift*",
    "rota*",
    "timesheet*",
    "time tracking",
    "darbo grafik*",
    "grafik*",
    "pamain*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "staff-planning",
     "title": "Rota and time records"
    },
    {
     "kind": "provider",
     "id": "odoo",
     "title": "Odoo"
    }
   ],
   "skills": []
  },
  {
   "id": "table-reservations",
   "group": "commerce",
   "title": "Restaurant reservation requests",
   "summary": "Capture table requests and let staff check capacity before confirming.",
   "unit": "One reservation-request form with staff accept/decline and notification.",
   "inputs": [
    "The request fields, opening times and staff confirmation process.",
    "Guest-count rules, optional selected dishes and acceptance/decline messages.",
    "Whether live capacity, deposits or automatic table allocation are requested as extra scope."
   ],
   "check": "Test duplicate requests, capacity review and customer confirmation.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 390,
   "monthly": false,
   "consult": false,
   "keywords": [
    "table booking*",
    "table reservation*",
    "book a table",
    "reserve a table",
    "staliuk*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "reservations",
     "title": "Restaurant reservations"
    }
   ],
   "skills": []
  },
  {
   "id": "training",
   "group": "care",
   "title": "Staff training & rollout",
   "summary": "Help staff complete the actual daily tasks in the agreed system.",
   "unit": "One remote session of up to 60 minutes, recording/guide and one owner handover.",
   "inputs": [
    "One owner/team handover session of up to 60 minutes.",
    "The delivered roles/workflows, attendee questions and access to the supported environment.",
    "The guide/recording format and the person who receives accounts and recovery instructions."
   ],
   "check": "Complete role-based walkthroughs, record acceptance and provide operating guides.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 190,
   "monthly": false,
   "consult": false,
   "keywords": [
    "staff training",
    "train the staff",
    "train our staff",
    "rollout",
    "darbuotoju mokym*",
    "mokym*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "training-plan",
     "title": "Staff training plan"
    }
   ],
   "skills": []
  },
  {
   "id": "transactional-email",
   "group": "messaging",
   "title": "Transactional email",
   "summary": "Send receipts and service updates after the right business event.",
   "unit": "One sender domain and up to three transactional email templates with delivery checks.",
   "inputs": [
    "Sender-owned domain, approved sending account and DNS access.",
    "Up to three event templates, the sender/reply address and correct recipients.",
    "The events that trigger a message and the retry/duplicate/failure owner."
   ],
   "check": "Verify sender domain, templates, delivery receipts, retry limits and suppression.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 190,
   "monthly": false,
   "consult": false,
   "keywords": [
    "transactional email*",
    "order confirmation*",
    "confirmation email*",
    "notification email*",
    "automatic email*",
    "patvirtinimo laisk*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "email",
     "title": "Transactional email"
    },
    {
     "kind": "provider",
     "id": "sender",
     "title": "Sender"
    }
   ],
   "skills": []
  },
  {
   "id": "visual-editor",
   "group": "website",
   "title": "Visual editor & owner admin",
   "summary": "Let staff update approved text, photos and page layouts.",
   "unit": "Existing visual editor, approved blocks, preview and publication controls.",
   "inputs": [
    "The supported site/source version, staff roles and the editable pages/blocks.",
    "Text, images and layouts that may change; publication approval responsibilities.",
    "The chosen runtime, staging environment and a recoverable revision/backup."
   ],
   "check": "Test role permissions, draft previews, responsive layouts and separate publish approval.",
   "runtime": {
    "node": "source-present",
    "php": "source-present"
   },
   "price": 490,
   "monthly": false,
   "consult": false,
   "keywords": [
    "visual editor",
    "edit the site",
    "edit my site",
    "edit our site",
    "edit it myself",
    "cms",
    "owner admin",
    "redaguot*",
    "redaktori*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "admin",
     "title": "Admin and staff access"
    },
    {
     "kind": "core-module",
     "id": "visual-editor",
     "title": "Visual website editor"
    }
   ],
   "skills": []
  },
  {
   "id": "voice-receptionist",
   "group": "messaging",
   "title": "AI voice receptionist",
   "summary": "Answer incoming enquiries and help callers reach the right next step.",
   "unit": "Supported telephony/voice stack, one number, one language, two call flows and 30 staged tests.",
   "inputs": [
    "One number, one language and two agreed call flows on a supported stack.",
    "Approved business knowledge, transfer destination and recording/privacy choices.",
    "Cost ceilings, interruption/failure cases and 30 staged tests before real calls."
   ],
   "check": "Test language, interruption, consent notices, booking boundaries, call transfer and fallback.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 2990,
   "monthly": false,
   "consult": true,
   "keywords": [
    "receptionist*",
    "phone call*",
    "calls",
    "answer the phone",
    "answering phone*",
    "answer calls",
    "voice assistant*",
    "voice agent*",
    "voice ai",
    "missed call*",
    "skambuc*",
    "skambin*",
    "atsiliept* i skambuc*",
    "balso asistent*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "call-handling",
     "title": "Phone menu, voicemail and callbacks"
    },
    {
     "kind": "provider",
     "id": "twilio",
     "title": "Twilio"
    }
   ],
   "skills": []
  },
  {
   "id": "web-chat",
   "group": "messaging",
   "title": "AI text & website chat assistant",
   "summary": "Answer approved questions and pass unresolved requests to staff.",
   "unit": "Existing chat component, one approved knowledge set of up to 50 pages and 30 evaluation cases.",
   "inputs": [
    "An existing supported chat component and up to 50 approved knowledge pages.",
    "Allowed questions/actions, forbidden claims and the human fallback.",
    "Privacy/retention, model/provider budget and 30 representative evaluation cases."
   ],
   "check": "Test grounded answers, private-data isolation, adversarial prompts and human escalation.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 1490,
   "monthly": false,
   "consult": false,
   "keywords": [
    "chatbot*",
    "chat bot*",
    "live chat",
    "website chat",
    "web chat",
    "chat assistant*",
    "chat widget*",
    "pokalbiu robot*",
    "pokalbiu lang*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "web-chat",
     "title": "Web chat from approved answers"
    }
   ],
   "skills": []
  },
  {
   "id": "website",
   "group": "website",
   "title": "Website design & rebuild",
   "summary": "Present the business with clear pages and a consistent customer journey.",
   "unit": "Existing design system adapted to one brand, up to five pages, one language and supplied content.",
   "inputs": [
    "Business goals, approved page outline, brand assets and content/media rights.",
    "Existing website/source and the client-owned domain/hosting access, if available.",
    "The pages, languages, forms and review rounds included in this particular agreement."
   ],
   "check": "Approve a staging design; test mobile, forms and rollback before release.",
   "runtime": {
    "node": "source-present",
    "php": "limited"
   },
   "price": 1490,
   "monthly": false,
   "consult": false,
   "keywords": [
    "website*",
    "web site*",
    "webpage*",
    "homepage*",
    "landing page*",
    "svetain*",
    "tinklalap*",
    "internetin* puslap*"
   ],
   "parts": [
    {
     "kind": "core-module",
     "id": "admin",
     "title": "Admin and staff access"
    },
    {
     "kind": "core-module",
     "id": "content",
     "title": "Content and publishing"
    },
    {
     "kind": "core-module",
     "id": "media",
     "title": "Media library"
    },
    {
     "kind": "core-module",
     "id": "seo",
     "title": "SEO and page metadata"
    }
   ],
   "skills": [
    "Page Blueprint",
    "Technical QA"
   ]
  },
  {
   "id": "whatsapp",
   "group": "messaging",
   "title": "WhatsApp customer messaging",
   "summary": "Organize eligible customer conversations and approved notifications.",
   "unit": "One supported WhatsApp Business account, up to three templates and a human handoff path.",
   "inputs": [
    "The business-owned WhatsApp account, chosen provider and handoff team.",
    "Up to three approved templates, permission records and language.",
    "The conversation policy, routing, provider approvals and messaging budget."
   ],
   "check": "Verify business onboarding, consent, templates and staff handoff.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 990,
   "monthly": false,
   "consult": false,
   "keywords": [
    "whatsapp",
    "whats app"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "messaging",
     "title": "SMS and WhatsApp messaging"
    },
    {
     "kind": "provider",
     "id": "whatsapp",
     "title": "WhatsApp Business Platform"
    }
   ],
   "skills": []
  },
  {
   "id": "workflow-automation",
   "group": "automation",
   "title": "Cross-system workflow automation",
   "summary": "Connect approved events and actions across business tools.",
   "unit": "One supported system pair and two event actions with retry, duplicate protection and failure logging.",
   "inputs": [
    "One supported system pair and two event actions.",
    "Trigger/payload mapping, exact permissions and approval/exception paths.",
    "Duplicate keys, retry/cost limits and the failure/reconciliation owner."
   ],
   "check": "Authenticate callbacks, deduplicate events, cap retries and handle partial failures.",
   "runtime": {
    "node": "not-applicable",
    "php": "not-applicable"
   },
   "price": 790,
   "monthly": false,
   "consult": true,
   "keywords": [
    "automat*",
    "workflow*",
    "zapier",
    "make com",
    "integromat",
    "automatiz*"
   ],
   "parts": [
    {
     "kind": "pack",
     "id": "automations",
     "title": "Workflow automations"
    },
    {
     "kind": "pack",
     "id": "process-insights",
     "title": "Process timing"
    },
    {
     "kind": "provider",
     "id": "n8n",
     "title": "n8n"
    }
   ],
   "skills": []
  }
 ],
 "edges": [
  [
   "access-security",
   "backups",
   "conditional",
   "If enhanced ongoing recovery exercises are required after the initial handover."
  ],
  [
   "access-security",
   "customer-portal",
   "conditional",
   "If a new customer sign-in/recovery lifecycle is required."
  ],
  [
   "access-security",
   "staff-onboarding",
   "conditional",
   "If staff join/leave/checklist/document workflows are required."
  ],
  [
   "accessibility",
   "website",
   "conditional",
   "If remediation requires rebuilding unsupported templates."
  ],
  [
   "accounting",
   "invoicing",
   "conditional",
   "If a new invoice-provider workflow is also required."
  ],
  [
   "accounting",
   "migration",
   "conditional",
   "If historical or additional tables need a scoped clean import."
  ],
  [
   "advertising",
   "website",
   "conditional",
   "If a landing-page build/change is required."
  ],
  [
   "advertising",
   "analytics",
   "needs-unless-existing",
   "Required when the campaign relies on conversion reporting. Recommended alongside this capability; optional for selection."
  ],
  [
   "ai-budgets",
   "data-sync",
   "conditional",
   "If a new provider usage import is required."
  ],
  [
   "analytics",
   "consent",
   "conditional",
   "If tracking preferences/retention need additional implementation."
  ],
  [
   "analytics",
   "data-sync",
   "conditional",
   "If multiple external sources need an ongoing refresh beyond the standard dashboard."
  ],
  [
   "analytics",
   "website",
   "conditional",
   "If event instrumentation needs site changes not covered by a compatible foundation."
  ],
  [
   "appointments",
   "payments",
   "conditional",
   "Only for online booking deposits/payments."
  ],
  [
   "appointments",
   "transactional-email",
   "conditional",
   "If email confirmations/reminders are selected."
  ],
  [
   "back-office-ai",
   "data-sync",
   "conditional",
   "If the approved data source requires a new supported import/refresh adapter."
  ],
  [
   "back-office-ai",
   "ai-budgets",
   "requires",
   "If the chosen platform lacks the required quotas and stop rules. Required by this capability."
  ],
  [
   "backups",
   "hosting",
   "conditional",
   "If a supported safe storage/restore target is not available."
  ],
  [
   "campaign-ai",
   "advertising",
   "conditional",
   "Only when approved drafts should become a configured advertising campaign."
  ],
  [
   "campaign-ai",
   "ai-budgets",
   "requires",
   "If the selected workflow has no compatible existing foundation for this dependency. Required by this capability."
  ],
  [
   "campaign-ai",
   "consent",
   "requires",
   "If the selected workflow has no compatible existing foundation for this dependency. Required by this capability."
  ],
  [
   "check-in",
   "door-access",
   "conditional",
   "Only if check-in should operate physical gates/doors."
  ],
  [
   "check-in",
   "memberships",
   "needs-unless-existing",
   "If no compatible entitlement source exists. Recommended alongside this capability; optional for selection."
  ],
  [
   "citations",
   "local-seo",
   "needs-unless-existing",
   "When canonical business facts have not been reconciled. Recommended alongside this capability; optional for selection."
  ],
  [
   "classes",
   "memberships",
   "conditional",
   "If participation depends on a recurring membership."
  ],
  [
   "classes",
   "payments",
   "conditional",
   "Only if classes require online payment."
  ],
  [
   "classes",
   "appointments",
   "recommends",
   "Recommended alongside this capability; optional for selection."
  ],
  [
   "consent",
   "data-sync",
   "conditional",
   "If choices/deletion must propagate into an additional external system."
  ],
  [
   "consent",
   "email-marketing",
   "conditional",
   "If a campaign provider must consume the preference/suppression state."
  ],
  [
   "consent",
   "sms-marketing",
   "conditional",
   "Only if SMS preferences and opt-out are part of the scope."
  ],
  [
   "content-program",
   "keyword-research",
   "conditional",
   "If the page/intent plan is not already approved."
  ],
  [
   "content-program",
   "website",
   "conditional",
   "If there is no compatible publishing site."
  ],
  [
   "crm",
   "data-sync",
   "conditional",
   "If another CRM must remain synchronized or authoritative."
  ],
  [
   "crm",
   "email-marketing",
   "conditional",
   "If consented nurture campaigns are requested."
  ],
  [
   "crm",
   "online-intake",
   "conditional",
   "If leads must enter from forms that do not already exist."
  ],
  [
   "customer-portal",
   "online-intake",
   "conditional",
   "If the customer needs new request/application forms."
  ],
  [
   "customer-portal",
   "transactional-email",
   "needs-unless-existing",
   "For the chosen account/recovery and status messages."
  ],
  [
   "customer-retention",
   "email-marketing",
   "conditional",
   "If email journeys are chosen and no accepted sending adapter exists."
  ],
  [
   "customer-retention",
   "loyalty",
   "conditional",
   "If the rules award/reverse points, stamps or rewards."
  ],
  [
   "customer-retention",
   "sms-marketing",
   "conditional",
   "Only if SMS is a selected channel."
  ],
  [
   "customer-retention",
   "consent",
   "requires",
   "Required where eligibility, unsubscribe or suppression is incomplete. Required by this capability."
  ],
  [
   "customer-retention",
   "crm",
   "requires",
   "If the selected workflow has no compatible existing foundation for this dependency. Required by this capability."
  ],
  [
   "data-sync",
   "analytics",
   "conditional",
   "If a new reporting dashboard is needed in addition to the agreed standard report model."
  ],
  [
   "door-access",
   "check-in",
   "conditional",
   "If a staffed front-desk fallback is part of the site."
  ],
  [
   "door-access",
   "memberships",
   "requires",
   "If a new membership/entitlement source is required. Required by this capability."
  ],
  [
   "ecommerce",
   "accounting",
   "conditional",
   "If transactions must reconcile into an accounting system."
  ],
  [
   "ecommerce",
   "inventory",
   "conditional",
   "If stock reservation, multiple warehouses or stock reconciliation is required."
  ],
  [
   "ecommerce",
   "payments",
   "included",
   "The standard store preset includes one supported checkout provider. Recommended alongside this capability; optional for selection."
  ],
  [
   "ecommerce",
   "product-catalog",
   "included",
   "The standard store preset includes its standard catalogue. Recommended alongside this capability; optional for selection."
  ],
  [
   "email-marketing",
   "crm",
   "conditional",
   "If audience/contact data needs a new sales pipeline or import beyond the current record store."
  ],
  [
   "email-marketing",
   "customer-retention",
   "conditional",
   "Only for additional segments/rules beyond the two agreed marketing journeys."
  ],
  [
   "email-marketing",
   "consent",
   "requires",
   "Required if valid marketing eligibility, preferences and suppression do not already exist. Required by this capability."
  ],
  [
   "engineering-support",
   "backups",
   "included",
   "The agreed enhanced recovery unit is already inside managed care."
  ],
  [
   "engineering-support",
   "hosting",
   "included",
   "Basic hosting within the agreed allowance is already inside managed care."
  ],
  [
   "engineering-support",
   "monitoring",
   "included",
   "The reserved engineering plan includes the agreed managed-care unit."
  ],
  [
   "esign",
   "quotes",
   "conditional",
   "If a new proposal/approval document flow must also be built."
  ],
  [
   "esign",
   "online-intake",
   "recommends",
   "Recommended alongside this capability; optional for selection."
  ],
  [
   "expenses",
   "accounting",
   "recommends",
   "If approved expenses must synchronize to accounting. Recommended alongside this capability; optional for selection."
  ],
  [
   "field-service",
   "data-sync",
   "conditional",
   "If field state must reach an external dispatch/accounting provider."
  ],
  [
   "field-service",
   "quotes",
   "conditional",
   "If a separate proposal/approval template is required beyond the agreed estimate."
  ],
  [
   "furniture-workshop",
   "inventory",
   "recommends",
   "Recommended alongside this capability; optional for selection."
  ],
  [
   "furniture-workshop",
   "quotes",
   "recommends",
   "Recommended alongside this capability; optional for selection."
  ],
  [
   "hosting",
   "backups",
   "conditional",
   "Only for enhanced retention and scheduled recovery beyond the basic hosting allowance."
  ],
  [
   "human-handoff",
   "data-sync",
   "conditional",
   "If an external mailbox/helpdesk must supply inbound state."
  ],
  [
   "human-handoff",
   "transactional-email",
   "conditional",
   "If approved outbound notifications use email."
  ],
  [
   "human-handoff",
   "web-chat",
   "conditional",
   "Only if website chat should escalate to the same queue."
  ],
  [
   "human-handoff",
   "whatsapp",
   "conditional",
   "Only when WhatsApp is a chosen conversation channel."
  ],
  [
   "inventory",
   "accounting",
   "conditional",
   "If purchasing/stock values must post into accounting."
  ],
  [
   "inventory",
   "product-catalog",
   "recommends",
   "If clean SKU/item records are not available. Recommended alongside this capability; optional for selection."
  ],
  [
   "invoicing",
   "accounting",
   "recommends",
   "If invoice events must also be mapped to a separate accounting platform. Recommended alongside this capability; optional for selection."
  ],
  [
   "keyword-research",
   "analytics",
   "conditional",
   "If recommendations need comparison with the owner’s actual search/performance data."
  ],
  [
   "keyword-research",
   "content-program",
   "conditional",
   "If the plan should become written pages or articles."
  ],
  [
   "keyword-research",
   "public-research",
   "conditional",
   "If business identity or the competitive context has not been established."
  ],
  [
   "local-seo",
   "citations",
   "conditional",
   "If directory consistency or authority submissions are required."
  ],
  [
   "local-seo",
   "keyword-research",
   "conditional",
   "If location/service targets and page intents are not already approved."
  ],
  [
   "local-seo",
   "website",
   "conditional",
   "If there is no compatible page/site to update."
  ],
  [
   "loyalty",
   "customer-portal",
   "conditional",
   "If customers need a new sign-in/reward view beyond the supported foundation."
  ],
  [
   "loyalty",
   "customer-retention",
   "conditional",
   "Only for additional automated segments/campaign rules."
  ],
  [
   "member-mobile",
   "memberships",
   "conditional",
   "Only if subscription entitlements are a required app feature."
  ],
  [
   "member-mobile",
   "customer-portal",
   "requires",
   "If the supported backend lacks the required own-account/request view. Required by this capability."
  ],
  [
   "memberships",
   "check-in",
   "conditional",
   "If front-desk attendance/eligibility checking is required."
  ],
  [
   "memberships",
   "door-access",
   "conditional",
   "Only for a named physical access-control integration."
  ],
  [
   "memberships",
   "payments",
   "included",
   "One supported recurring-billing payment connection belongs inside the membership billing unit. Recommended alongside this capability; optional for selection."
  ],
  [
   "memberships",
   "customer-portal",
   "recommends",
   "Recommended alongside this capability; optional for selection."
  ],
  [
   "migration",
   "data-sync",
   "conditional",
   "Only when ongoing refresh is required after cutover."
  ],
  [
   "monitoring",
   "backups",
   "included",
   "Managed care includes the agreed enhanced backup/recovery unit."
  ],
  [
   "monitoring",
   "hosting",
   "included",
   "Managed care includes the agreed basic hosting allowance."
  ],
  [
   "multilingual",
   "content-program",
   "conditional",
   "Only for writing/reworking translated content beyond supplied translations."
  ],
  [
   "multilingual",
   "website",
   "requires",
   "If the existing site is incompatible with the agreed language routing. Required by this capability."
  ],
  [
   "online-intake",
   "consent",
   "conditional",
   "If the form also collects marketing choices or needs a new retention/deletion flow."
  ],
  [
   "online-intake",
   "customer-portal",
   "conditional",
   "If customers need sign-in and ongoing access to their own requests."
  ],
  [
   "online-intake",
   "transactional-email",
   "conditional",
   "If email routing or confirmation is part of the chosen form flow."
  ],
  [
   "payment-security",
   "accounting",
   "conditional",
   "If settlement must reconcile into an accounting platform."
  ],
  [
   "payment-security",
   "invoicing",
   "conditional",
   "If invoice/status and reminder reconciliation is also requested."
  ],
  [
   "payment-security",
   "payments",
   "requires",
   "Required if there is no compatible existing payment flow to review. Required by this capability."
  ],
  [
   "payments",
   "ecommerce",
   "conditional",
   "If a complete product store and fulfilment experience is required."
  ],
  [
   "payments",
   "invoicing",
   "conditional",
   "If statutory invoices or an accounting-provider handoff are required."
  ],
  [
   "payments",
   "memberships",
   "conditional",
   "If recurring membership billing is required."
  ],
  [
   "payments",
   "payment-security",
   "conditional",
   "For an additional independently scoped reconciliation/refund review."
  ],
  [
   "payroll",
   "staff-onboarding",
   "conditional",
   "If restricted staff document/onboarding work is also needed."
  ],
  [
   "payroll",
   "accounting",
   "requires",
   "If the selected workflow has no compatible existing foundation for this dependency. Required by this capability."
  ],
  [
   "payroll",
   "staff-planning",
   "requires",
   "If approved timesheets do not already exist. Required by this capability."
  ],
  [
   "pickup-delivery",
   "field-service",
   "conditional",
   "Only if manual courier/field assignment belongs in the business process."
  ],
  [
   "pickup-delivery",
   "payments",
   "conditional",
   "Only when online payment is requested."
  ],
  [
   "pickup-delivery",
   "restaurant-menu",
   "conditional",
   "If a menu is needed and is not already supplied by the hospitality/Core preset."
  ],
  [
   "pickup-delivery",
   "transactional-email",
   "conditional",
   "If email notifications are part of the accepted workflow."
  ],
  [
   "point-of-sale",
   "accounting",
   "conditional",
   "If accountant-approved financial synchronization is required."
  ],
  [
   "point-of-sale",
   "inventory",
   "conditional",
   "If the POS must update authoritative stock."
  ],
  [
   "point-of-sale",
   "product-catalog",
   "recommends",
   "If catalogue mappings need additional preparation. Recommended alongside this capability; optional for selection."
  ],
  [
   "product-catalog",
   "data-sync",
   "conditional",
   "If an ERP/POS/external catalogue supplies prices or products."
  ],
  [
   "product-catalog",
   "ecommerce",
   "conditional",
   "If items must be purchased online with a store checkout."
  ],
  [
   "product-catalog",
   "inventory",
   "conditional",
   "If actual stock movements, purchasing or authoritative quantities are needed."
  ],
  [
   "public-research",
   "analytics",
   "conditional",
   "If a conclusion needs your own clicks, enquiries or conversion measurements."
  ],
  [
   "public-research",
   "keyword-research",
   "conditional",
   "If you need search-intent groups and a page map."
  ],
  [
   "public-research",
   "local-seo",
   "conditional",
   "If findings must become changes to pages or business profiles."
  ],
  [
   "quotes",
   "crm",
   "conditional",
   "If new contact/pipeline work is required beyond the existing agency/client records."
  ],
  [
   "quotes",
   "esign",
   "conditional",
   "Only when a supported signature-provider workflow is required."
  ],
  [
   "reputation",
   "human-handoff",
   "conditional",
   "If feedback needs multiple queues, channels or staff assignment beyond an owner response list."
  ],
  [
   "reputation",
   "sms-marketing",
   "conditional",
   "Only if SMS is the chosen permitted channel."
  ],
  [
   "reputation",
   "transactional-email",
   "conditional",
   "If approved review invitations will use email."
  ],
  [
   "restaurant-menu",
   "pickup-delivery",
   "conditional",
   "If guests should place pickup requests."
  ],
  [
   "restaurant-menu",
   "table-reservations",
   "conditional",
   "If guests should send table requests with selected dishes."
  ],
  [
   "sms-marketing",
   "consent",
   "requires",
   "If valid recipient eligibility and opt-out/suppression are missing. Required by this capability."
  ],
  [
   "staff-onboarding",
   "payroll",
   "conditional",
   "If approved timesheet/payslip provider integration is required."
  ],
  [
   "staff-onboarding",
   "staff-planning",
   "conditional",
   "If shifts and recorded working hours are also required."
  ],
  [
   "staff-onboarding",
   "access-security",
   "requires",
   "If custom roles or additional hardening beyond baseline are required. Required by this capability."
  ],
  [
   "staff-planning",
   "payroll",
   "conditional",
   "If approved hours must be exported/imported with a payroll provider."
  ],
  [
   "table-reservations",
   "restaurant-menu",
   "conditional",
   "Only when guests should choose dishes alongside their table request."
  ],
  [
   "table-reservations",
   "transactional-email",
   "conditional",
   "If email accept/decline/status notifications are required."
  ],
  [
   "training",
   "engineering-support",
   "conditional",
   "Only for continuing work beyond the agreed handover session/support window."
  ],
  [
   "transactional-email",
   "hosting",
   "conditional",
   "Only when sender/domain/DNS or hosting work is required beyond the agreed supported environment."
  ],
  [
   "visual-editor",
   "website",
   "needs-unless-existing",
   "If no compatible supported site exists."
  ],
  [
   "voice-receptionist",
   "appointments",
   "conditional",
   "Only if real calendar availability/booking is requested."
  ],
  [
   "voice-receptionist",
   "crm",
   "conditional",
   "Only for a new CRM workflow beyond the chosen call log."
  ],
  [
   "voice-receptionist",
   "ai-budgets",
   "recommends",
   "Recommended alongside this capability; optional for selection."
  ],
  [
   "voice-receptionist",
   "human-handoff",
   "requires",
   "For transfer and failed-call fallback. Required by this capability."
  ],
  [
   "web-chat",
   "ai-budgets",
   "recommends",
   "If provider cost/quota controls are not already supplied. Recommended alongside this capability; optional for selection."
  ],
  [
   "web-chat",
   "human-handoff",
   "requires",
   "When questions/actions must escalate to a person. Required by this capability."
  ],
  [
   "website",
   "content-program",
   "conditional",
   "If content writing beyond the agreed Core brief is requested."
  ],
  [
   "website",
   "multilingual",
   "conditional",
   "For additional languages."
  ],
  [
   "whatsapp",
   "consent",
   "requires",
   "If the selected workflow has no compatible existing foundation for this dependency. Required by this capability."
  ],
  [
   "whatsapp",
   "human-handoff",
   "requires",
   "If a new staff inbox/routing workflow is needed. Required by this capability."
  ],
  [
   "workflow-automation",
   "data-sync",
   "conditional",
   "Only for a separately required reporting/source synchronization output."
  ],
  [
   "workflow-automation",
   "human-handoff",
   "conditional",
   "If exceptions require a new staff queue."
  ]
 ],
 "sections": [
  {
   "id": "announcement-bar",
   "name": "Announcement bar",
   "purpose": "A thin strip above the header for promotions, alerts or service messages.",
   "section": "global",
   "variants": [
    {
     "id": "a",
     "label": "Slim ticker",
     "description": "Single-line centered message with a dismiss control.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "USP trio",
     "description": "Three short value props separated by dots — a benefits strip instead of a promo.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "site-header",
   "name": "Site header",
   "purpose": "The persistent wayfinding shell: identity, routes, utilities and the single primary action.",
   "section": "global",
   "variants": [
    {
     "id": "a",
     "label": "Classic bar",
     "description": "Logo left, nav links center, one filled CTA right — the familiar workhorse.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Centered stack",
     "description": "Centered logo with the nav row beneath — editorial, fashion-brand framing.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "site-footer",
   "name": "Site footer",
   "purpose": "Closing shell: navigation recap, contact, legal and the last soft conversion.",
   "section": "global",
   "variants": [
    {
     "id": "a",
     "label": "Classic columns",
     "description": "Brand blurb plus three link columns and a legal line.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Brand statement",
     "description": "Oversized brand wordmark and newsletter capture instead of link columns.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "hero",
   "name": "Hero",
   "purpose": "The opening statement: who you are, what you offer and one clear next step.",
   "section": "hero",
   "variants": [
    {
     "id": "a",
     "label": "Editorial",
     "description": "Large typographic opening with two calls to action and a trust line. No imagery needed.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Split",
     "description": "Text on the left and a feature photograph on the right, for product or service pages.",
     "imageProps": [
      "imageUrl"
     ]
    }
   ]
  },
  {
   "id": "benefit-grid",
   "name": "Benefit grid",
   "purpose": "Three to six benefits in a scannable grid — the workhorse explanation block.",
   "section": "value",
   "variants": [
    {
     "id": "a",
     "label": "Card grid",
     "description": "Bordered cards with icon, title and supporting text in a responsive grid.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Numbered editorial",
     "description": "Borderless numbered rows with alternating alignment — magazine pacing.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "how-it-works",
   "name": "How it works",
   "purpose": "The process in three or four steps so visitors know what happens next.",
   "section": "value",
   "variants": [
    {
     "id": "a",
     "label": "Horizontal steps",
     "description": "Steps in a row joined by a connecting line — process at a glance.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Vertical timeline",
     "description": "A left rail with markers and room for detail — consultative feel.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "pricing-table",
   "name": "Pricing table",
   "purpose": "Plans and prices side by side with one recommended path.",
   "section": "value",
   "variants": [
    {
     "id": "a",
     "label": "Tier cards",
     "description": "Three plan cards with the recommended one elevated and highlighted.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Comparison rows",
     "description": "A feature-matrix: features as rows, plans as columns — for considered B2B buying.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "trust-bar",
   "name": "Trust bar",
   "purpose": "Instant credibility: numbers or recognizable names in one thin strip.",
   "section": "proof",
   "variants": [
    {
     "id": "a",
     "label": "Stat strip",
     "description": "Four big numbers with labels — quantified outcomes.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Client strip",
     "description": "A calm row of client names — recognition by reputation.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "review-carousel",
   "name": "Review carousel",
   "purpose": "Customer voices carrying the persuasion, one focused quote at a time.",
   "section": "proof",
   "variants": [
    {
     "id": "a",
     "label": "Quote carousel",
     "description": "One large quote at a time with prev/next controls and dots.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Praise wall",
     "description": "Six short quotes in a masonry-feel grid — volume of love.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "primary-cta",
   "name": "Primary CTA",
   "purpose": "The loudest moment on the page: one ask, one button, no competition.",
   "section": "conversion",
   "variants": [
    {
     "id": "a",
     "label": "Bold band",
     "description": "A full-width colour band with a headline and a single filled button.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Reassuring panel",
     "description": "A bordered panel with benefit bullets, dual CTA and a guarantee line.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "contact-form",
   "name": "Contact form",
   "purpose": "The enquiry intake: name, contact and context with a clear promise of response.",
   "section": "conversion",
   "variants": [
    {
     "id": "a",
     "label": "Classic form",
     "description": "A centered, focused form with a response promise.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Split panel",
     "description": "Form on the left, direct contact details and hours on the right — for buyers who hate forms.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "newsletter-signup",
   "name": "Newsletter sign-up",
   "purpose": "Ongoing relationship capture for visitors not ready to buy.",
   "section": "conversion",
   "variants": [
    {
     "id": "a",
     "label": "Inline bar",
     "description": "A single-row email capture inside a colour band — zero friction.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Perks card",
     "description": "A card that sells the newsletter with three perks before asking.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "product-grid",
   "name": "Product grid",
   "purpose": "A browsable catalogue of products with prices and a clear add-to-basket path.",
   "section": "commerce",
   "variants": [
    {
     "id": "a",
     "label": "Product cards",
     "description": "Catalogue cards: image, badge, name, price, add — built for scanning.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Editorial rows",
     "description": "One product per row, alternating image and copy — for considered, higher-ticket buying.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "booking-panel",
   "name": "Booking panel",
   "purpose": "Turn intent into an appointment: pick a service, pick a slot, confirm.",
   "section": "booking",
   "variants": [
    {
     "id": "a",
     "label": "Service picker",
     "description": "Service cards with duration and price, then a date/time selector and confirm.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Request form",
     "description": "A message-first request for flexible, relationship-led bookings.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "location-card",
   "name": "Location card",
   "purpose": "Where you are and how to reach you, in the format locals actually use.",
   "section": "location",
   "variants": [
    {
     "id": "a",
     "label": "Map card",
     "description": "A map block with address and directions action.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Hours & directions",
     "description": "Opening hours and getting-there detail in a two-column split.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "hours-table",
   "name": "Hours table",
   "purpose": "Plain opening hours — the most-looked-up fact on a local site.",
   "section": "location",
   "variants": [
    {
     "id": "a",
     "label": "Week table",
     "description": "A calm seven-row table with a today marker.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Today hero",
     "description": "A big today status card above the compact week list.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "faq-accordion",
   "name": "FAQ accordion",
   "purpose": "Answers to the questions that block conversion, without scrolling fatigue.",
   "section": "content",
   "variants": [
    {
     "id": "a",
     "label": "Accordion",
     "description": "Collapsed questions that expand one at a time on demand.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Q&A spread",
     "description": "All questions and answers visible in a two-column grid — SEO-first.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "article-teaser",
   "name": "Article teaser",
   "purpose": "Latest articles or resources proving you publish what you practice.",
   "section": "content",
   "variants": [
    {
     "id": "a",
     "label": "Featured story",
     "description": "One large editorial card leading the section.",
     "imageProps": [
      "articles[].imageUrl"
     ]
    },
    {
     "id": "b",
     "label": "Media rows",
     "description": "Horizontal thumbnail-and-text rows — a reading list.",
     "imageProps": [
      "articles[].imageUrl"
     ]
    }
   ]
  },
  {
   "id": "team-grid",
   "name": "Team grid",
   "purpose": "The humans behind the business, with the credentials that matter to buyers.",
   "section": "people",
   "variants": [
    {
     "id": "a",
     "label": "Portrait cards",
     "description": "Photo-forward cards with name, role and a short bio.",
     "imageProps": [
      "members[].imageUrl"
     ]
    },
    {
     "id": "b",
     "label": "Editorial roster",
     "description": "A text-led list with rules and bios — senior, credentials-first.",
     "imageProps": [
      "members[].imageUrl"
     ]
    }
   ]
  },
  {
   "id": "menu-board",
   "name": "Menu board",
   "purpose": "The menu as a browsable, appetising page section — not a PDF link.",
   "section": "hospitality",
   "variants": [
    {
     "id": "a",
     "label": "Classic sections",
     "description": "Menu groups with dotted-leader price columns — the format guests know.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Tasting list",
     "description": "Numbered minimal lines without boxes — fine-dining restraint.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "listing-card",
   "name": "Listing card",
   "purpose": "A property listing with the facts buyers filter on: price, rooms, area.",
   "section": "property",
   "variants": [
    {
     "id": "a",
     "label": "Spec photo card",
     "description": "Photo-led card with bed/bath/area chips and a feature list.",
     "imageProps": [
      "imageUrl"
     ]
    },
    {
     "id": "b",
     "label": "Wide detail row",
     "description": "Panoramic row: image left, room detail right — brochure feel.",
     "imageProps": [
      "imageUrl"
     ]
    }
   ]
  },
  {
   "id": "vehicle-showcase",
   "name": "Vehicle showcase",
   "purpose": "A vehicle presented the way buyers evaluate it: hero shot plus hard specs.",
   "section": "automotive",
   "variants": [
    {
     "id": "a",
     "label": "Spec hero",
     "description": "One vehicle, one screen: hero image and a technical spec grid.",
     "imageProps": [
      "imageUrl"
     ]
    },
    {
     "id": "b",
     "label": "Stock cards",
     "description": "An inventory grid of vehicles with year, mileage and price — stocklist scanning.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "course-list",
   "name": "Course list",
   "purpose": "Courses with the facts students compare: level, length and what they will build.",
   "section": "education",
   "variants": [
    {
     "id": "a",
     "label": "Course cards",
     "description": "Card per course with level badge, lessons, duration and outcome.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Curriculum list",
     "description": "An ordered syllabus with module numbers and lesson counts — depth on display.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "event-lineup",
   "name": "Event lineup",
   "purpose": "What is on, when and where — with a ticket path that never leaves the page.",
   "section": "events",
   "variants": [
    {
     "id": "a",
     "label": "Event cards",
     "description": "Poster-style cards with big date blocks — festival energy.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Schedule timeline",
     "description": "A time-railed running order — conference clarity.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "integration-cloud",
   "name": "Integration cloud",
   "purpose": "The ecosystem proof: every tool you connect with, organised and countable.",
   "section": "b2b",
   "variants": [
    {
     "id": "a",
     "label": "Integration grid",
     "description": "A categorised grid of integration tiles with an ecosystem count.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Connected pills",
     "description": "Grouped pill clusters with counts and a connect CTA — workflow feel.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "compliance-panel",
   "name": "Compliance panel",
   "purpose": "Regulatory posture made legible: who regulates you, what protects the client, where the documents live.",
   "section": "regulated",
   "variants": [
    {
     "id": "a",
     "label": "Disclosure card",
     "description": "Regulator badges, a plain-language disclosure paragraph and document links.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Trust checklist",
     "description": "A compliance checklist with certificate references — audit-ready.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "mission-panel",
   "name": "Mission panel",
   "purpose": "The mission with a live sense of momentum: what is done, what is next, what your help does.",
   "section": "nonprofit",
   "variants": [
    {
     "id": "a",
     "label": "Progress story",
     "description": "Mission statement with a raised-vs-goal progress bar and a donate CTA.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "Impact stats",
     "description": "A band of annual impact numbers with an annual-report link — accountability giving.",
     "imageProps": []
    }
   ]
  },
  {
   "id": "interactive-tabs",
   "name": "Interactive tabs",
   "purpose": "An interactive product tour: tabs that swap story panels with motion polish.",
   "section": "motion",
   "variants": [
    {
     "id": "a",
     "label": "Tabbed showcase",
     "description": "Tab buttons switch a story panel with a smooth cross-fade.",
     "imageProps": [
      "tabs[].imageUrl"
     ]
    },
    {
     "id": "b",
     "label": "Hover reveals",
     "description": "A grid of image cards that lift and reveal detail on hover — tactile and playful.",
     "imageProps": [
      "tabs[].imageUrl"
     ]
    }
   ]
  },
  {
   "id": "multi-step-form",
   "name": "Multi-step form",
   "purpose": "Complex intake without overwhelm: one screen at a time with visible progress.",
   "section": "forms",
   "variants": [
    {
     "id": "a",
     "label": "Stepper",
     "description": "Three guided steps with a progress rail and back/next controls.",
     "imageProps": []
    },
    {
     "id": "b",
     "label": "One-page form",
     "description": "Every field visible with clear sections and an explicit consent step.",
     "imageProps": []
    }
   ]
  }
 ]
};
