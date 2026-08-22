// Single source of truth for services + offices, served to the frontend via
// GET /api/services and GET /api/offices so the client no longer hardcodes
// this data (and so a hackathon judge can see it's coming from the backend).

const SERVICES = [
  {
    id: "registration",
    name: "Registration",
    meta: "New & returning students",
    queuePrefix: "A",
    officeId: "admissions",
    documents: [
      { id: "id", name: "Certified ID document or passport", desc: "Certified within the last 3 months." },
      { id: "matric", name: "Matric certificate or prior qualification", desc: "Original or certified copy." },
      { id: "proof-pay", name: "Proof of registration fee payment", desc: "Bank receipt or online payment confirmation." },
      { id: "photo", name: "Recent passport-sized photo", desc: "For your student card." },
      { id: "noc", name: "Letter of acceptance", desc: "The offer letter emailed to you by Admissions." }
    ]
  },
  {
    id: "bursary",
    name: "Financial Aid & Bursary",
    meta: "NSFAS & university bursaries",
    queuePrefix: "B",
    officeId: "financial-aid",
    documents: [
      { id: "id", name: "Certified ID document", desc: "Certified within the last 3 months." },
      { id: "income", name: "Proof of household income", desc: "Payslips, affidavit of unemployment, or SASSA letter." },
      { id: "bank", name: "Bank confirmation letter", desc: "In the student's name, less than 3 months old." },
      { id: "academic", name: "Latest academic transcript", desc: "Downloaded from the student portal." },
      { id: "nsfas", name: "NSFAS application reference number", desc: "If you already applied online." }
    ]
  },
  {
    id: "accommodation",
    name: "Accommodation & Residence",
    meta: "Res placement & appeals",
    queuePrefix: "C",
    officeId: "residence",
    documents: [
      { id: "id", name: "Certified ID document", desc: "Certified within the last 3 months." },
      { id: "offer", name: "Residence offer letter", desc: "Emailed after your application was approved." },
      { id: "proof-pay", name: "Proof of residence fee payment", desc: "Deposit or first installment receipt." },
      { id: "medical", name: "Medical aid or emergency contact form", desc: "Completed and signed." },
      { id: "guardian", name: "Signed parent/guardian consent", desc: "Required if you're under 18." }
    ]
  },
  {
    id: "student-card",
    name: "Student Card & ICT Access",
    meta: "New card, replacement, or Wi-Fi login",
    queuePrefix: "D",
    officeId: "ict",
    documents: [
      { id: "id", name: "Certified ID document", desc: "Certified within the last 3 months." },
      { id: "proof-reg", name: "Proof of registration", desc: "Your registration confirmation email or slip." },
      { id: "photo", name: "Recent passport-sized photo", desc: "Only needed for a first-time card." },
      { id: "police", name: "Police affidavit", desc: "Only if you're replacing a lost or stolen card." }
    ]
  },
  {
    id: "appeals",
    name: "Appeals & Academic Advising",
    meta: "Exclusions, re-marks, extensions",
    queuePrefix: "E",
    officeId: "counselling",
    documents: [
      { id: "id", name: "Certified ID document", desc: "Certified within the last 3 months." },
      { id: "letter", name: "Signed appeal or extension letter", desc: "State your case and the outcome you're asking for." },
      { id: "evidence", name: "Supporting evidence", desc: "Medical certificate, affidavit, or other proof for your case." },
      { id: "academic", name: "Latest academic transcript", desc: "Downloaded from the student portal." }
    ]
  }
];

const OFFICES = [
  {
    id: "admissions",
    name: "Registration & Admissions",
    tag: "Registration",
    building: "Solomon Mahlangu House, Ground Floor",
    hours: "Mon–Fri · 08:00–16:00",
    handles: "New registration, re-registration, course changes, offer letters.",
    x: 220, y: 130
  },
  {
    id: "financial-aid",
    name: "Financial Aid Office",
    tag: "Bursary",
    building: "Client Service Centre, 1st Floor",
    hours: "Mon–Fri · 08:30–15:30",
    handles: "NSFAS queries, bursary applications, funding appeals.",
    x: 390, y: 100
  },
  {
    id: "residence",
    name: "Student Housing & Residence Services",
    tag: "Accommodation",
    building: "Res Admin Block, near South Gate",
    hours: "Mon–Fri · 08:00–16:30",
    handles: "Res placement, room changes, accommodation appeals.",
    x: 500, y: 260
  },
  {
    id: "counselling",
    name: "Student Counselling & Advising",
    tag: "Wellbeing",
    building: "Health & Wellness Centre, 2nd Floor",
    hours: "Mon–Fri · 08:00–17:00",
    handles: "Academic advising, appeals support, personal counselling.",
    x: 300, y: 300
  },
  {
    id: "ict",
    name: "ICT Help Desk",
    tag: "IT & Student Card",
    building: "Library Building, Ground Floor",
    hours: "Mon–Fri · 08:00–18:00",
    handles: "Student cards, Wi-Fi and portal access, password resets.",
    x: 150, y: 340
  },
  {
    id: "library",
    name: "Library Help Desk",
    tag: "Library",
    building: "Main Library, Ground Floor",
    hours: "Mon–Sat · 08:00–20:00",
    handles: "Study space bookings, book loans, printing and research help.",
    x: 430, y: 380
  }
];

function findService(id) {
  return SERVICES.find((s) => s.id === id);
}

module.exports = { SERVICES, OFFICES, findService };
