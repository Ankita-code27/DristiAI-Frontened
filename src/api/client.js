/**
 * DrishtiAI API client — MOCK LAYER
 * ----------------------------------
 * No backend exists yet, so every function below simulates network
 * latency and returns realistic fake data shaped the way the real
 * FastAPI + AI service contract is expected to look.
 *
 * WHEN THE REAL BACKEND IS READY:
 *   Replace the body of each function with a `fetch(...)` call to
 *   `${API_BASE_URL}/...` and keep the same function signature and
 *   return shape — no other file in the app should need to change.
 *
 * Assumed base URL (set via .env as VITE_API_BASE_URL):
 */
import { CATEGORIES, getCategory } from '../constants/screeningCategories';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// ---------- Mock data ----------

const FIRST_NAMES = ['Sunita', 'Ramesh', 'Priya', 'Anil', 'Kavita', 'Suresh', 'Meena', 'Vijay', 'Lakshmi', 'Rohan'];
const LAST_NAMES = ['Devi', 'Kumar', 'Sharma', 'Yadav', 'Patel', 'Reddy', 'Singh', 'Nair', 'Verma', 'Gupta'];
const VILLAGES = ['Bareilly Block-4', 'Sitapur Rural', 'Hardoi PHC-2', 'Unnao Sub-Centre', 'Rae Bareli Camp'];

function seededPatient(id) {
  const fn = FIRST_NAMES[id % FIRST_NAMES.length];
  const ln = LAST_NAMES[(id * 3) % LAST_NAMES.length];
  const age = 32 + ((id * 7) % 45);
  const village = VILLAGES[id % VILLAGES.length];
  return {
    id: `PT-${1000 + id}`,
    name: `${fn} ${ln}`,
    age,
    gender: id % 2 === 0 ? 'Female' : 'Male',
    village,
    followUpDue: id % 5 === 0,
  };
}

function seededScreening(id, patient) {
  const category = CATEGORIES[id % CATEGORIES.length];
  const confidence = 78 + ((id * 11) % 20);
  const daysAgo = (id * 3) % 60;
  const date = new Date(Date.now() - daysAgo * 86400000).toISOString();
  return {
    id: `SCR-${5000 + id}`,
    patientId: patient.id,
    patientName: patient.name,
    date,
    grade: category.grade,
    label: category.label,
    shortLabel: category.shortLabel,
    tone: category.tone,
    referable: category.referable,
    confidence,
    eye: id % 2 === 0 ? 'Left' : 'Right',
    imageQuality: id % 7 === 0 ? 'Poor' : 'Good',
    qualityScore: id % 7 === 0 ? 54 + (id % 20) : 86 + (id % 12),
    imageUrl: `https://picsum.photos/seed/retina${id}/640/640`,
    reviewed: id % 3 !== 0,
    referralStatus: category.referable ? (id % 2 === 0 ? 'Pending' : 'Completed') : null,
  };
}

const PATIENTS = Array.from({ length: 24 }, (_, i) => seededPatient(i + 1));
const SCREENINGS = PATIENTS.map((p, i) => seededScreening(i + 1, p));

const REFERRALS = SCREENINGS.filter((s) => s.referable).map((s, i) => ({
  id: `REF-${3000 + i}`,
  screeningId: s.id,
  patientId: s.patientId,
  patientName: s.patientName,
  result: s.label,
  tone: s.tone,
  referralDate: s.date,
  priority: s.grade >= 4 ? 'Urgent' : s.grade === 3 ? 'Priority' : 'Routine',
  destination: s.grade >= 3 ? 'Ophthalmologist' : 'Eye Care Centre',
  status: s.referralStatus,
  reviewerNotes: '',
}));

// ---------- Auth ----------

/** POST /auth/login — returns { token, user } */
export async function login({ phone, role }) {
  await delay(700);
  if (!phone || phone.length < 10) {
    throw new ApiError('Enter a valid 10-digit phone number.', 400);
  }
  const names = { doctor: 'Dr. Ananya Rao', reviewer: 'Reviewer — Karan Mehta', worker: 'Field Worker — Priya' };
  return {
    token: 'mock-token-' + Date.now(),
    user: { id: 'U-1', name: names[role] || names.worker, role, phone },
  };
}

// ---------- Dashboard ----------

/** GET /dashboard/stats — KPI + overview data for the landing dashboard */
export async function getDashboardStats() {
  await delay(500);
  const today = new Date().toDateString();
  const screeningsToday = SCREENINGS.filter((s) => new Date(s.date).toDateString() === today).length;
  const overview = CATEGORIES.map((c) => ({
    name: c.shortLabel,
    tone: c.tone,
    value: SCREENINGS.filter((s) => s.grade === c.grade).length,
  }));
  return {
    screeningsToday: screeningsToday || 3, // seed data rarely lands "today"; floor for a believable demo
    patientsScreened: PATIENTS.length,
    pendingReferrals: REFERRALS.filter((r) => r.status === 'Pending').length,
    followUpsDue: PATIENTS.filter((p) => p.followUpDue).length,
    overview,
  };
}

// Backwards-compatible alias used by earlier pages
export const getDashboardSummary = getDashboardStats;

/** GET /screenings?limit= — recent screenings list, newest first */
export async function getRecentScreenings(limit = 6) {
  await delay(450);
  return [...SCREENINGS].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
}

/** GET /analytics — time series + distributions for the analytics page */
export async function getAnalytics(range = '30d') {
  await delay(500);
  const days = range === '7d' ? 7 : range === 'today' ? 1 : 30;
  const byDay = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 86400000);
    const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const count = SCREENINGS.filter((s) => {
      const sd = new Date(s.date);
      return sd.toDateString() === d.toDateString();
    }).length;
    return { date: label, screenings: count || (i % 4 === 0 ? 1 : 0) };
  });
  const resultDistribution = CATEGORIES.map((c) => ({
    name: c.shortLabel,
    value: SCREENINGS.filter((s) => s.grade === c.grade).length,
  }));
  const referralDistribution = REFERRAL_STATUS_ORDER.map((status) => ({
    name: status,
    value: REFERRALS.filter((r) => r.status === status).length,
  }));
  const qualityDistribution = [
    { name: 'Good', value: SCREENINGS.filter((s) => s.imageQuality === 'Good').length },
    { name: 'Poor', value: SCREENINGS.filter((s) => s.imageQuality === 'Poor').length },
  ];
  return { byDay, resultDistribution, referralDistribution, qualityDistribution };
}
const REFERRAL_STATUS_ORDER = ['Pending', 'Accepted', 'Completed', 'Follow-up Required'];

/** GET /patients?query=&filter= — roster enriched with each patient's latest screening status */
export async function getPatientsWithStatus(query = '', filter = 'all') {
  await delay(450);
  const q = query.trim().toLowerCase();
  let list = PATIENTS.map((p) => {
    const history = SCREENINGS.filter((s) => s.patientId === p.id).sort((a, b) => new Date(b.date) - new Date(a.date));
    const latest = history[0] || null;
    return { ...p, latest };
  });
  if (q) list = list.filter((p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
  if (filter === 'no-concern') list = list.filter((p) => p.latest && p.latest.grade <= 1);
  if (filter === 'risk') list = list.filter((p) => p.latest && p.latest.grade >= 2);
  if (filter === 'referral') list = list.filter((p) => p.latest?.referralStatus);
  if (filter === 'follow-up') list = list.filter((p) => p.followUpDue);
  return list;
}

// ---------- Patients ----------

/** GET /patients?query= — full patient roster with search */
export async function getPatients(query = '') {
  await delay(400);
  const q = query.trim().toLowerCase();
  if (!q) return PATIENTS;
  return PATIENTS.filter((p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
}

/** GET /patients/:id — single patient + their screening history */
export async function getPatientDetail(patientId) {
  await delay(400);
  const patient = PATIENTS.find((p) => p.id === patientId);
  if (!patient) throw new ApiError('Patient not found.', 404);
  const history = SCREENINGS.filter((s) => s.patientId === patientId);
  return { ...patient, history };
}

// Alias matching the spec's naming (`getPatientHistory`)
export const getPatientHistory = getPatientDetail;

// ---------- Screening workflow ----------

/**
 * POST /screenings/quality-check — assess a captured fundus image before
 * committing to full AI screening. Mocked; keep this layer replaceable
 * by a real image-quality model.
 */
export async function checkImageQuality(_imageFile) {
  await delay(1100);
  const roll = Math.random();
  const good = roll > 0.22; // mostly "good" for a smooth demo, occasionally "poor" to show that path
  const score = good ? 84 + Math.round(Math.random() * 14) : 42 + Math.round(Math.random() * 25);
  return {
    status: good ? 'good' : 'poor',
    score,
    breakdown: {
      focus: good ? 'Good' : Math.random() > 0.5 ? 'Poor' : 'Good',
      brightness: good ? 'Good' : Math.random() > 0.5 ? 'Poor' : 'Good',
      fieldOfView: good ? 'Good' : Math.random() > 0.5 ? 'Poor' : 'Good',
      centering: good ? 'Good' : Math.random() > 0.5 ? 'Poor' : 'Good',
    },
    reasons: good ? [] : ['Image appears blurred', 'Illumination is uneven', 'Retinal field is incomplete'],
  };
}

/**
 * POST /screenings — run AI-assisted screening on a quality-checked
 * fundus image. Simulates the explainable-AI inference pipeline:
 * classification + Grad-CAM style heatmap region data.
 *
 * NOTE: this returns MOCK predictions. Nothing here reflects a real
 * diagnosis until a real model is connected.
 */
export async function runScreening({ patientId, imageFile, eye = 'Right' }) {
  await delay(2400); // simulate model inference time
  const id = SCREENINGS.length + Math.floor(Math.random() * 1000);
  const category = CATEGORIES[id % CATEGORIES.length];
  const confidence = 81 + (id % 15);
  return {
    id: `SCR-${9000 + id}`,
    patientId,
    eye,
    date: new Date().toISOString(),
    grade: category.grade,
    label: category.label,
    shortLabel: category.shortLabel,
    tone: category.tone,
    referable: category.referable,
    confidence,
    imageUrl: imageFile ? URL.createObjectURL(imageFile) : `https://picsum.photos/seed/scan${id}/640/640`,
    // Explainability: normalized (0-1) regions the model attended to.
    // Swap for a real heatmapUrl (PNG/base64 from the XAI service) later —
    // HeatmapViewer accepts either shape.
    heatmapRegions: [
      { x: 0.32, y: 0.28, r: 0.14, intensity: 0.9, label: 'Region A' },
      { x: 0.58, y: 0.44, r: 0.1, intensity: 0.65, label: 'Region B' },
      { x: 0.46, y: 0.62, r: 0.08, intensity: 0.4, label: 'Region C' },
    ],
    findings: [
      'The model identified visual patterns associated with the displayed screening category.',
      'Localized regions of interest were detected — see AI explanation for detail.',
    ],
    recommendation: category.recommendation,
    reviewed: false,
    reviewerNotes: '',
  };
}

// Backwards-compatible alias used by the original screening page
export const submitScreening = runScreening;

/** GET /screenings/:id/explanation — Grad-CAM style explanation payload */
export async function getExplanation(screeningId) {
  await delay(600);
  const s = SCREENINGS.find((x) => x.id === screeningId);
  return {
    screeningId,
    targetClass: s?.label ?? 'Unknown',
    heatmapRegions: [
      { x: 0.32, y: 0.28, r: 0.14, intensity: 0.9, label: 'Region A' },
      { x: 0.58, y: 0.44, r: 0.1, intensity: 0.65, label: 'Region B' },
      { x: 0.46, y: 0.62, r: 0.08, intensity: 0.4, label: 'Region C' },
    ],
    explanation:
      'The highlighted regions indicate areas that contributed strongly to the model\u2019s prediction.',
  };
}

/** GET /screenings/:id — fetch a screening result directly by id (for refresh/deep-link) */
export async function getScreeningResult(screeningId) {
  await delay(400);
  const s = SCREENINGS.find((x) => x.id === screeningId);
  if (!s) throw new ApiError('Screening not found.', 404);
  return s;
}

/** POST /screenings/:id/review — record a healthcare worker's review decision */
export async function submitReview(_screeningId, { decision, notes }) {
  await delay(500);
  return { status: 'ok', decision, notes, reviewedAt: new Date().toISOString() };
}

// ---------- Referrals ----------

/** GET /referrals — referral management dashboard data */
export async function getReferrals() {
  await delay(450);
  return [...REFERRALS].sort((a, b) => new Date(b.referralDate) - new Date(a.referralDate));
}

/** POST /referrals — create a new referral */
export async function createReferral(payload) {
  await delay(700);
  if (!payload.destination) throw new ApiError('Select a referral destination.', 400);
  return {
    id: `REF-${4000 + Math.floor(Math.random() * 1000)}`,
    status: 'Pending',
    createdAt: new Date().toISOString(),
    ...payload,
  };
}

export { getCategory };

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}
