"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
// MOCK DATA
// ============================================================
const MOCK_DATA = {
  phcs: [
    { id: 1, name: "Tambaram PHC", district: "Chengalpattu", type: "Upgraded PHC", lat: 12.9249, lng: 80.1000, doctorsPresent: 3, doctorsTotal: 4, stockLevel: 78, patients: 142, performance: 87, status: "normal" },
    { id: 2, name: "Pallavaram PHC", district: "Chengalpattu", type: "PHC", lat: 12.9675, lng: 80.1491, doctorsPresent: 1, doctorsTotal: 3, stockLevel: 23, patients: 89, performance: 54, status: "critical" },
    { id: 3, name: "Chromepet PHC", district: "Chengalpattu", type: "Sub-Centre", lat: 12.9516, lng: 80.1462, doctorsPresent: 2, doctorsTotal: 2, stockLevel: 91, patients: 67, performance: 95, status: "good" },
    { id: 4, name: "Guduvanchery PHC", district: "Chengalpattu", type: "PHC", lat: 12.8456, lng: 80.0579, doctorsPresent: 0, doctorsTotal: 2, stockLevel: 45, patients: 0, performance: 32, status: "critical" },
    { id: 5, name: "Urapakkam PHC", district: "Chengalpattu", type: "Upgraded PHC", lat: 12.8757, lng: 80.0694, doctorsPresent: 2, doctorsTotal: 3, stockLevel: 67, patients: 112, performance: 74, status: "warning" },
    { id: 6, name: "Vandalur PHC", district: "Chengalpattu", type: "PHC", lat: 12.8903, lng: 80.0720, doctorsPresent: 3, doctorsTotal: 3, stockLevel: 88, patients: 156, performance: 91, status: "good" },
    { id: 7, name: "Perungalathur PHC", district: "Chengalpattu", type: "Sub-Centre", lat: 12.9097, lng: 80.0784, doctorsPresent: 1, doctorsTotal: 2, stockLevel: 34, patients: 43, performance: 61, status: "warning" },
    { id: 8, name: "Mudichur PHC", district: "Chengalpattu", type: "PHC", lat: 12.9303, lng: 80.0531, doctorsPresent: 2, doctorsTotal: 2, stockLevel: 72, patients: 98, performance: 83, status: "good" },
  ],
  medicines: [
    { id: 1, name: "Paracetamol 500mg", category: "Analgesic", stock: 2400, min: 500, max: 5000, expiry: "2026-08-15", unit: "Tablets", reorderPending: false },
    { id: 2, name: "Amoxicillin 250mg", category: "Antibiotic", stock: 180, min: 500, max: 3000, expiry: "2025-11-20", unit: "Capsules", reorderPending: true },
    { id: 3, name: "ORS Sachets", category: "Electrolyte", stock: 320, min: 200, max: 2000, expiry: "2026-03-10", unit: "Sachets", reorderPending: false },
    { id: 4, name: "Metformin 500mg", category: "Antidiabetic", stock: 45, min: 300, max: 2000, expiry: "2025-09-30", unit: "Tablets", reorderPending: true },
    { id: 5, name: "Amlodipine 5mg", category: "Antihypertensive", stock: 890, min: 200, max: 2000, expiry: "2026-12-01", unit: "Tablets", reorderPending: false },
    { id: 6, name: "Iron Folic Acid", category: "Supplement", stock: 1200, min: 500, max: 3000, expiry: "2026-06-15", unit: "Tablets", reorderPending: false },
    { id: 7, name: "Insulin Regular", category: "Hormone", stock: 12, min: 50, max: 200, expiry: "2025-08-01", unit: "Vials", reorderPending: true },
    { id: 8, name: "Ciprofloxacin 500mg", category: "Antibiotic", stock: 650, min: 200, max: 1500, expiry: "2026-04-20", unit: "Tablets", reorderPending: false },
  ],
  alerts: [
    { id: 1, type: "critical", title: "Doctor Absent - Guduvanchery PHC", message: "All 2 doctors absent. No medical coverage today.", time: "08:15 AM", phc: "Guduvanchery PHC", read: false },
    { id: 2, type: "critical", title: "Critical Stock - Insulin", message: "Insulin stock at 12 vials (min: 50). Immediate replenishment required.", time: "07:30 AM", phc: "Central Store", read: false },
    { id: 3, type: "warning", title: "Low Stock - Amoxicillin", message: "Stock below minimum at 3 PHCs. Reorder initiated.", time: "Yesterday", phc: "Multiple PHCs", read: false },
    { id: 4, type: "warning", title: "Doctor Partially Absent - Pallavaram", message: "2 of 3 doctors absent. Only 1 doctor attending.", time: "Yesterday", phc: "Pallavaram PHC", read: true },
    { id: 5, type: "info", title: "Medicine Reorder Approved", message: "Amoxicillin reorder of 2000 units approved and dispatched.", time: "2 days ago", phc: "District Store", read: true },
    { id: 6, type: "success", title: "Vaccination Drive Complete", message: "Vandalur PHC completed monthly vaccination drive. 156 children vaccinated.", time: "3 days ago", phc: "Vandalur PHC", read: true },
  ],
  attendance: [
    { id: 1, name: "Dr. Karthik Rajan", role: "Medical Officer", phc: "Tambaram PHC", checkIn: "08:52 AM", checkOut: null, status: "present", method: "biometric" },
    { id: 2, name: "Dr. Priya Sundaram", role: "Medical Officer", phc: "Pallavaram PHC", checkIn: null, checkOut: null, status: "absent", method: null },
    { id: 3, name: "Dr. Murugan S.", role: "Medical Officer", phc: "Chromepet PHC", checkIn: "09:05 AM", checkOut: null, status: "present", method: "qr" },
    { id: 4, name: "Dr. Lakshmi Devi", role: "Medical Officer", phc: "Vandalur PHC", checkIn: "08:45 AM", checkOut: null, status: "present", method: "biometric" },
    { id: 5, name: "Dr. Anand Kumar", role: "Medical Officer", phc: "Guduvanchery PHC", checkIn: null, checkOut: null, status: "absent", method: null },
    { id: 6, name: "Dr. Nithya R.", role: "Medical Officer", phc: "Urapakkam PHC", checkIn: "09:15 AM", checkOut: null, status: "late", method: "qr" },
  ],
  chartData: {
    attendanceTrend: [
      { day: "Mon", present: 28, absent: 4, late: 2 },
      { day: "Tue", present: 30, absent: 2, late: 2 },
      { day: "Wed", present: 26, absent: 6, late: 2 },
      { day: "Thu", present: 29, absent: 3, late: 2 },
      { day: "Fri", present: 27, absent: 4, late: 3 },
      { day: "Sat", present: 22, absent: 8, late: 4 },
      { day: "Sun", present: 18, absent: 16, late: 0 },
    ],
    patientCount: [
      { month: "Jul", count: 4210 }, { month: "Aug", count: 4580 },
      { month: "Sep", count: 4890 }, { month: "Oct", count: 5120 },
      { month: "Nov", count: 4760 }, { month: "Dec", count: 5340 },
    ],
    serviceDistribution: [
      { name: "Outpatient", value: 45, color: "#0EA5A4" },
      { name: "Vaccination", value: 20, color: "#0284C7" },
      { name: "Maternal", value: 15, color: "#10B981" },
      { name: "Child Care", value: 12, color: "#F59E0B" },
      { name: "Other", value: 8, color: "#8B5CF6" },
    ],
    medicineForecast: [
      { week: "W1", actual: 420, predicted: 410 },
      { week: "W2", actual: 380, predicted: 395 },
      { week: "W3", actual: 450, predicted: 445 },
      { week: "W4", actual: 410, predicted: 420 },
      { week: "W5", actual: null, predicted: 480 },
      { week: "W6", actual: null, predicted: 510 },
    ],
  },
  chatHistory: [
    { role: "assistant", text: "வணக்கம்! I'm நலம்Bot, your AI healthcare assistant. How can I help you today? You can ask me about dashboards, medicine stock, attendance, or any system feature." },
  ],
};

// ============================================================
// ICONS (SVG inline)
// ============================================================
const Icon = {
  Logo: () => (
    <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8">
      <circle cx="18" cy="18" r="18" fill="url(#logoGrad)" />
      <path d="M12 18h4v-6h4v12h4V18h4" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <defs><linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36"><stop stopColor="#0EA5A4" /><stop offset="1" stopColor="#0284C7" /></linearGradient></defs>
    </svg>
  ),
  Dashboard: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>,
  PHC: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9,22 9,12 15,12 15,22" /></svg>,
  Attendance: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></svg>,
  Medicine: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" /></svg>,
  AI: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="12" cy="12" r="3" /><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" /></svg>,
  Alert: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  Chart: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
  Report: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14,2 14,8 20,8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10,9 9,9 8,9" /></svg>,
  Chat: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>,
  Settings: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>,
  Bell: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" /></svg>,
  Menu: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>,
  X: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  Search: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  Send: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>,
  Download: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7,10 12,15 17,10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"><polyline points="20,6 9,17 4,12" /></svg>,
  Service: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>,
  User: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  Moon: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" /></svg>,
  Sun: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>,
  Map: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><polygon points="1,6 1,22 8,18 16,22 23,18 23,2 16,6 8,2 1,6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" /></svg>,
  Fingerprint: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M12 22C6.5 22 2 17.5 2 12S6.5 2 12 2s10 4.5 10 10" /><path d="M12 18c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5" /><path d="M12 14c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1" /></svg>,
  QR: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="5" y="5" width="3" height="3" /><rect x="16" y="5" width="3" height="3" /><rect x="5" y="16" width="3" height="3" /><path d="M14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z" /></svg>,
  Globe: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" /></svg>,
  Logout: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16,17 21,12 16,7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>,
};

// ============================================================
// MINI BAR CHART COMPONENT
// ============================================================
function MiniBarChart({ data, valueKey, color = "#0EA5A4", height = 60 }) {
  const max = Math.max(...data.map(d => d[valueKey]));
  return (
    <div className="flex items-end gap-1" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t transition-all duration-500"
            style={{ height: `${(d[valueKey] / max) * (height - 16)}px`, background: color, opacity: 0.7 + (i / data.length) * 0.3 }}
          />
        </div>
      ))}
    </div>
  );
}

// ============================================================
// MINI LINE CHART COMPONENT
// ============================================================
function MiniLineChart({ data, width = 200, height = 60 }) {
  const max = Math.max(...data.map(d => d.count));
  const min = Math.min(...data.map(d => d.count));
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((d.count - min) / (max - min)) * height;
    return `${x},${y}`;
  });
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0EA5A4" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0EA5A4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={pts.join(" ")} fill="none" stroke="#0EA5A4" strokeWidth="2" />
      <polygon points={`0,${height} ${pts.join(" ")} ${width},${height}`} fill="url(#lineGrad)" />
    </svg>
  );
}

// ============================================================
// DONUT CHART COMPONENT
// ============================================================
function DonutChart({ data, size = 120 }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let cumulativePercent = 0;
  const r = 40, cx = 60, cy = 60;
  const circumference = 2 * Math.PI * r;

  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      {data.map((d, i) => {
        const offset = circumference * (1 - cumulativePercent / 100);
        const dashArray = `${(d.value / total) * circumference} ${circumference}`;
        const el = (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={d.color} strokeWidth="16"
            strokeDasharray={dashArray} strokeDashoffset={offset}
            style={{ transform: "rotate(-90deg)", transformOrigin: "60px 60px" }} />
        );
        cumulativePercent += (d.value / total) * 100;
        return el;
      })}
      <text x={cx} y={cy - 6} textAnchor="middle" className="text-xs" fill="currentColor" fontSize="10" fontWeight="bold">Total</text>
      <text x={cx} y={cy + 10} textAnchor="middle" fill="#0EA5A4" fontSize="14" fontWeight="bold">{total}%</text>
    </svg>
  );
}

// ============================================================
// STOCK PROGRESS BAR
// ============================================================
function StockBar({ stock, min, max, name }) {
  const pct = Math.round((stock / max) * 100);
  const isLow = stock <= min;
  const color = isLow ? "#EF4444" : pct < 50 ? "#F59E0B" : "#10B981";
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-sm">
        <span className="font-medium truncate">{name}</span>
        <span style={{ color }} className="font-semibold">{stock.toLocaleString()}</span>
      </div>
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
      </div>
    </div>
  );
}

// ============================================================
// LANDING PAGE
// ============================================================
function LandingPage({ onLogin }) {
  const [lang, setLang] = useState("en");
  const stats = [
    { label: "PHC Centers", value: "847", icon: "🏥" },
    { label: "Doctors Monitored", value: "3,200+", icon: "👨‍⚕️" },
    { label: "Daily Patients", value: "52,000", icon: "🩺" },
    { label: "Districts Covered", value: "38", icon: "📍" },
  ];
  const features = [
    { icon: "⚡", title: "Real-time Monitoring", desc: "Live tracking of doctors, stock, and services across all PHCs." },
    { icon: "🤖", title: "AI-Powered Insights", desc: "Predictive analytics for medicine shortages and absenteeism." },
    { icon: "🗺️", title: "Interactive Heatmaps", desc: "Visual district-level health system performance maps." },
    { icon: "🔔", title: "Smart Alerts", desc: "Instant notifications for critical gaps and emergencies." },
    { icon: "📊", title: "Analytics Dashboard", desc: "Comprehensive government compliance reports and charts." },
    { icon: "🌐", title: "Offline Support", desc: "Works in rural areas with poor connectivity via sync." },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 text-white overflow-hidden">
      {/* NAV */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Icon.Logo />
            <div>
              <div className="font-bold text-lg leading-none" style={{ fontFamily: "Georgia, serif" }}>நலம்AI</div>
              <div className="text-xs text-cyan-400">NalamAI</div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-300">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#stats" className="hover:text-white transition-colors">Impact</a>
            <a href="#about" className="hover:text-white transition-colors">About</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setLang(l => l === "en" ? "ta" : "en")}
              className="flex items-center gap-1 text-xs text-gray-300 hover:text-white px-3 py-1.5 rounded-full border border-white/20 hover:border-white/40 transition-all">
              <Icon.Globe />{lang === "en" ? "தமிழ்" : "English"}
            </button>
            <button onClick={onLogin}
              className="px-5 py-2 rounded-full text-sm font-semibold transition-all"
              style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
              Login
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="pt-32 pb-20 px-6 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: "#0EA5A4" }} />
          <div className="absolute top-40 right-1/4 w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ background: "#0284C7" }} />
        </div>
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-8 border" style={{ background: "rgba(14,165,164,0.1)", borderColor: "rgba(14,165,164,0.3)", color: "#0EA5A4" }}>
            🏛️ Government of Tamil Nadu · Health & Family Welfare
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight">
            <span style={{ fontFamily: "Georgia, serif", background: "linear-gradient(135deg, #0EA5A4, #38BDF8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>நலம்AI</span>
          </h1>
          <h2 className="text-2xl md:text-3xl font-bold mb-4 text-gray-100">
            AI-Powered Healthcare Monitoring
          </h2>
          <p className="text-gray-400 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
            Centralized digital intelligence for Tamil Nadu's Primary Health Centres — connecting 847 PHCs with real-time AI monitoring, predictive analytics, and transparent governance.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={onLogin} className="px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 shadow-2xl"
              style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
              Access Dashboard →
            </button>
            <button className="px-8 py-4 rounded-xl font-bold text-lg border border-white/20 hover:border-white/40 transition-all hover:bg-white/5">
              Watch Demo
            </button>
          </div>
        </div>

        {/* FLOATING CARDS */}
        <div className="max-w-5xl mx-auto mt-20 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "Doctor Attendance", value: "87%", sub: "Present Today", color: "#10B981", trend: "↑ 3%" },
            { title: "Stock Alerts", value: "3", sub: "Critical Items", color: "#EF4444", trend: "⚠ Action Needed" },
            { title: "Patients Served", value: "5,340", sub: "This Month", color: "#0EA5A4", trend: "↑ 12%" },
          ].map((c, i) => (
            <div key={i} className="p-5 rounded-2xl border backdrop-blur-xl" style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}>
              <div className="text-xs text-gray-400 mb-1">{c.title}</div>
              <div className="text-3xl font-black mb-1" style={{ color: c.color }}>{c.value}</div>
              <div className="text-xs text-gray-400">{c.sub}</div>
              <div className="mt-2 text-xs" style={{ color: c.color }}>{c.trend}</div>
            </div>
          ))}
        </div>
      </section>

      {/* STATS */}
      <section id="stats" className="py-16 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <div key={i} className="text-center p-6 rounded-2xl border" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)" }}>
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-2xl font-black text-white mb-1">{s.value}</div>
              <div className="text-xs text-gray-400">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-3xl font-black text-center mb-12">Built for Modern Healthcare</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl border hover:border-cyan-500/30 transition-all group" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)" }}>
                <div className="text-3xl mb-3">{f.icon}</div>
                <h4 className="font-bold text-white mb-2">{f.title}</h4>
                <p className="text-sm text-gray-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 px-6 border-t border-white/10 text-center">
        <div className="text-sm text-gray-500">
          © 2024 Government of Tamil Nadu · Health & Family Welfare Department · NalamAI v2.0
        </div>
      </footer>
    </div>
  );
}

// ============================================================
// LOGIN PAGE
// ============================================================
function LoginPage({ onLogin }) {
  const [selectedRole, setSelectedRole] = useState("");
  const [loginMethod, setLoginMethod] = useState("password");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [biometricStep, setBiometricStep] = useState(0);
  const [qrScanned, setQrScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roles = [
    { id: "ddhs", label: "DDHS Administrator", icon: "🏛️" },
    { id: "district", label: "District Health Officer", icon: "🏥" },
    { id: "phc", label: "PHC Medical Officer", icon: "👨‍⚕️" },
    { id: "doctor", label: "Doctor", icon: "🩺" },
    { id: "nurse", label: "Nurse", icon: "💊" },
    { id: "pharmacist", label: "Pharmacist", icon: "🧪" },
    { id: "health_worker", label: "Health Worker", icon: "👷" },
    { id: "admin", label: "System Admin", icon: "⚙️" },
  ];

  const handlePasswordLogin = () => {
    if (!selectedRole || !username || !password) { setError("Please fill all fields."); return; }
    setLoading(true); setError("");
    setTimeout(() => { setLoading(false); onLogin({ role: selectedRole, name: "Dr. Karthik Rajan", username }); }, 1200);
  };

  const handleBiometric = () => {
    if (!selectedRole) { setError("Please select a role."); return; }
    setBiometricStep(1);
    setTimeout(() => { setBiometricStep(2); setTimeout(() => { setBiometricStep(3); setTimeout(() => onLogin({ role: selectedRole, name: "Dr. Karthik Rajan" }), 800); }, 1200); }, 1500);
  };

  const handleQR = () => {
    if (!selectedRole) { setError("Please select a role."); return; }
    setQrScanned(false);
    setTimeout(() => { setQrScanned(true); setTimeout(() => onLogin({ role: selectedRole, name: "Dr. Karthik Rajan" }), 1000); }, 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative" style={{ background: "linear-gradient(135deg, #0f172a 0%, #0c1a2e 50%, #041f2e 100%)" }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: "#0EA5A4" }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: "#0284C7" }} />
      </div>

      <div className="w-full max-w-md relative">
        <div className="p-8 rounded-3xl shadow-2xl border backdrop-blur-xl" style={{ background: "rgba(15,23,42,0.8)", borderColor: "rgba(255,255,255,0.1)" }}>
          {/* HEADER */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4"><Icon.Logo /></div>
            <h1 className="text-2xl font-black text-white" style={{ fontFamily: "Georgia, serif" }}>நலம்AI Login</h1>
            <p className="text-sm text-gray-400 mt-1">Secure Government Healthcare Portal</p>
          </div>

          {/* ROLE SELECT */}
          <div className="mb-5">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Select Your Role</label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
              {roles.map(r => (
                <button key={r.id} onClick={() => setSelectedRole(r.id)}
                  className={`p-2.5 rounded-xl text-left text-xs transition-all border ${selectedRole === r.id ? "border-cyan-500/60 text-white" : "border-white/10 text-gray-400 hover:border-white/20"}`}
                  style={selectedRole === r.id ? { background: "rgba(14,165,164,0.15)" } : { background: "rgba(255,255,255,0.03)" }}>
                  <span className="mr-1.5">{r.icon}</span>{r.label}
                </button>
              ))}
            </div>
          </div>

          {/* METHOD TABS */}
          <div className="flex gap-2 mb-5">
            {[["password", "🔑 Password"], ["biometric", "👆 Biometric"], ["qr", "📱 QR Code"]].map(([m, l]) => (
              <button key={m} onClick={() => { setLoginMethod(m); setBiometricStep(0); setQrScanned(false); }}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all border ${loginMethod === m ? "border-cyan-500 text-cyan-400" : "border-white/10 text-gray-400 hover:border-white/20"}`}
                style={loginMethod === m ? { background: "rgba(14,165,164,0.1)" } : { background: "rgba(255,255,255,0.03)" }}>
                {l}
              </button>
            ))}
          </div>

          {/* PASSWORD FORM */}
          {loginMethod === "password" && (
            <div className="space-y-3">
              <input value={username} onChange={e => setUsername(e.target.value)}
                placeholder="Employee ID / Username"
                className="w-full px-4 py-3 rounded-xl text-sm text-white bg-white/5 border border-white/10 focus:outline-none focus:border-cyan-500/60 transition-colors placeholder-gray-500" />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-4 py-3 rounded-xl text-sm text-white bg-white/5 border border-white/10 focus:outline-none focus:border-cyan-500/60 transition-colors placeholder-gray-500" />
              {error && <p className="text-red-400 text-xs">{error}</p>}
              <button onClick={handlePasswordLogin}
                disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
                {loading ? "Authenticating..." : "Login Securely"}
              </button>
            </div>
          )}

          {/* BIOMETRIC */}
          {loginMethod === "biometric" && (
            <div className="text-center">
              <div className={`w-28 h-28 mx-auto rounded-full border-4 flex items-center justify-center mb-4 transition-all ${biometricStep === 0 ? "border-gray-600" : biometricStep === 1 ? "border-yellow-400 animate-pulse" : biometricStep === 2 ? "border-cyan-400" : "border-green-400"}`}
                style={biometricStep > 0 ? { background: "rgba(14,165,164,0.1)" } : {}}>
                <span className="text-4xl">{biometricStep === 3 ? "✅" : "👆"}</span>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                {biometricStep === 0 ? "Press the button to scan fingerprint" : biometricStep === 1 ? "Scanning fingerprint..." : biometricStep === 2 ? "Verifying identity..." : "Authentication successful!"}
              </p>
              {error && <p className="text-red-400 text-xs mb-3">{error}</p>}
              {biometricStep === 0 && (
                <button onClick={handleBiometric} className="w-full py-3 rounded-xl font-bold text-sm" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
                  Start Fingerprint Scan
                </button>
              )}
            </div>
          )}

          {/* QR */}
          {loginMethod === "qr" && (
            <div className="text-center">
              <div className={`w-40 h-40 mx-auto rounded-2xl border-4 flex items-center justify-center mb-4 transition-all ${qrScanned ? "border-green-400" : "border-cyan-500 animate-pulse"}`}
                style={{ background: "rgba(14,165,164,0.05)" }}>
                {qrScanned ? <span className="text-5xl">✅</span> : (
                  <div className="grid grid-cols-5 gap-1 p-2">
                    {Array.from({ length: 25 }).map((_, i) => (
                      <div key={i} className="w-3 h-3 rounded-sm" style={{ background: Math.random() > 0.5 ? "#0EA5A4" : "transparent" }} />
                    ))}
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-400 mb-4">{qrScanned ? "QR verified! Logging in..." : "Scan this QR with your phone"}</p>
              {error && <p className="text-red-400 text-xs mb-3">{error}</p>}
              {!qrScanned && (
                <button onClick={handleQR} className="w-full py-3 rounded-xl font-bold text-sm" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
                  Simulate QR Scan
                </button>
              )}
            </div>
          )}

          <p className="text-center text-xs text-gray-500 mt-5">
            🔒 256-bit encrypted · Govt. of Tamil Nadu
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================
function StatCard({ title, value, sub, icon, color = "#0EA5A4", trend, dark }) {
  return (
    <div className={`p-5 rounded-2xl border transition-all hover:shadow-lg group ${dark ? "bg-gray-800/50 border-gray-700/50" : "bg-white border-gray-100"}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: `${color}20` }}>
          {icon}
        </div>
        {trend && <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${trend.startsWith("↑") ? "bg-green-100 text-green-700" : trend.startsWith("↓") ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>{trend}</span>}
      </div>
      <div className="text-2xl font-black mb-0.5" style={{ color }}>{value}</div>
      <div className={`text-sm font-medium ${dark ? "text-gray-300" : "text-gray-700"}`}>{title}</div>
      {sub && <div className={`text-xs mt-0.5 ${dark ? "text-gray-500" : "text-gray-400"}`}>{sub}</div>}
    </div>
  );
}

// ============================================================
// DDHS DASHBOARD
// ============================================================
function DDHSDashboard({ dark }) {
  const criticalAlerts = MOCK_DATA.alerts.filter(a => a.type === "critical" && !a.read);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>DDHS Central Dashboard</h2>
          <p className={`text-sm mt-0.5 ${dark ? "text-gray-400" : "text-gray-500"}`}>Chengalpattu District · Live Monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-green-500 font-medium">Live</span>
        </div>
      </div>

      {criticalAlerts.length > 0 && (
        <div className="p-4 rounded-2xl border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800/40">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-red-500">🚨</span>
            <span className="font-bold text-red-700 dark:text-red-400 text-sm">{criticalAlerts.length} Critical Alerts Require Attention</span>
          </div>
          {criticalAlerts.map(a => (
            <div key={a.id} className="text-xs text-red-600 dark:text-red-400 ml-6 mb-1">• {a.title}</div>
          ))}
        </div>
      )}

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="PHC Centers" value="8" sub="All Districts" icon="🏥" color="#0EA5A4" trend="↑ 2" dark={dark} />
        <StatCard title="Doctors Present" value="14/17" sub="Today" icon="👨‍⚕️" color="#0284C7" trend="82%" dark={dark} />
        <StatCard title="Patients Today" value="707" sub="Across all PHCs" icon="🩺" color="#10B981" trend="↑ 8%" dark={dark} />
        <StatCard title="Stock Alerts" value="3" sub="Require Reorder" icon="⚠️" color="#EF4444" trend="⚠ Critical" dark={dark} />
      </div>

      {/* PHC STATUS TABLE */}
      <div className={`rounded-2xl border overflow-hidden ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
        <div className="p-5 border-b border-current border-opacity-10 flex items-center justify-between">
          <h3 className={`font-bold ${dark ? "text-white" : "text-gray-900"}`}>PHC Status Overview</h3>
          <span className={`text-xs px-3 py-1 rounded-full ${dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-500"}`}>
            {new Date().toLocaleDateString("en-IN", { dateStyle: "medium" })}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={dark ? "bg-gray-700/30" : "bg-gray-50"}>
                {["PHC Name", "Type", "Doctors", "Patients", "Stock", "Performance", "Status"].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${dark ? "text-gray-400" : "text-gray-500"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_DATA.phcs.map((phc, i) => (
                <tr key={phc.id} className={`border-t transition-colors ${dark ? "border-gray-700/30 hover:bg-gray-700/20" : "border-gray-50 hover:bg-gray-50"}`}>
                  <td className={`px-4 py-3 font-semibold ${dark ? "text-white" : "text-gray-900"}`}>{phc.name}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${dark ? "bg-cyan-900/40 text-cyan-400" : "bg-cyan-50 text-cyan-700"}`}>{phc.type}</span></td>
                  <td className="px-4 py-3">
                    <span className={`font-bold ${phc.doctorsPresent === 0 ? "text-red-500" : phc.doctorsPresent < phc.doctorsTotal ? "text-yellow-500" : "text-green-500"}`}>
                      {phc.doctorsPresent}/{phc.doctorsTotal}
                    </span>
                  </td>
                  <td className={`px-4 py-3 ${dark ? "text-gray-300" : "text-gray-700"}`}>{phc.patients}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${phc.stockLevel}%`, background: phc.stockLevel < 30 ? "#EF4444" : phc.stockLevel < 60 ? "#F59E0B" : "#10B981" }} />
                      </div>
                      <span className="text-xs">{phc.stockLevel}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold" style={{ color: phc.performance < 50 ? "#EF4444" : phc.performance < 75 ? "#F59E0B" : "#10B981" }}>
                      {phc.performance}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${phc.status === "good" ? "bg-green-100 text-green-700" : phc.status === "warning" ? "bg-yellow-100 text-yellow-700" : phc.status === "critical" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}>
                      {phc.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Weekly Attendance Trend</h3>
          <div className="flex items-end gap-2 h-32">
            {MOCK_DATA.chartData.attendanceTrend.map((d, i) => {
              const total = d.present + d.absent + d.late;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-0.5 group">
                  <div className="w-full flex flex-col rounded-t overflow-hidden" style={{ height: 100 }}>
                    <div className="flex-1" style={{ background: "#EF444440", height: `${(d.absent / total) * 100}%` }} />
                    <div style={{ background: "#F59E0B60", height: `${(d.late / total) * 100}%` }} />
                    <div style={{ background: "#10B981", height: `${(d.present / total) * 100}%` }} />
                  </div>
                  <span className={`text-xs ${dark ? "text-gray-500" : "text-gray-400"}`}>{d.day}</span>
                </div>
              );
            })}
          </div>
          <div className="flex gap-4 mt-3 text-xs">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> Present</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500" /> Late</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400" /> Absent</span>
          </div>
        </div>

        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Monthly Patient Count</h3>
          <MiniLineChart data={MOCK_DATA.chartData.patientCount} height={100} />
          <div className="flex justify-between mt-2 text-xs">
            {MOCK_DATA.chartData.patientCount.map(d => (
              <span key={d.month} className={dark ? "text-gray-500" : "text-gray-400"}>{d.month}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PHC DASHBOARD  
// ============================================================
function PHCDashboard({ dark }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>Tambaram PHC Dashboard</h2>
        <p className={`text-sm mt-0.5 ${dark ? "text-gray-400" : "text-gray-500"}`}>Upgraded PHC · Chengalpattu District</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Patients Today" value="142" sub="As of 2:30 PM" icon="🩺" color="#0EA5A4" trend="↑ 12" dark={dark} />
        <StatCard title="Doctors Present" value="3/4" sub="1 on Leave" icon="👨‍⚕️" color="#0284C7" trend="75%" dark={dark} />
        <StatCard title="Stock Level" value="78%" sub="Adequate" icon="💊" color="#10B981" trend="↑ 5%" dark={dark} />
        <StatCard title="Services Today" value="8/10" sub="Running" icon="⚡" color="#8B5CF6" trend="Good" dark={dark} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Today's Services</h3>
          {[
            { name: "Outpatient", count: 98, max: 150, color: "#0EA5A4" },
            { name: "Vaccination", count: 24, max: 50, color: "#0284C7" },
            { name: "Maternal Health", count: 12, max: 20, color: "#10B981" },
            { name: "Child Care", count: 8, max: 30, color: "#F59E0B" },
          ].map(s => (
            <div key={s.name} className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span className={dark ? "text-gray-300" : "text-gray-700"}>{s.name}</span>
                <span className="font-semibold">{s.count}/{s.max}</span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${dark ? "bg-gray-700" : "bg-gray-100"}`}>
                <div className="h-full rounded-full transition-all" style={{ width: `${(s.count / s.max) * 100}%`, background: s.color }} />
              </div>
            </div>
          ))}
        </div>
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Medicine Stock Status</h3>
          <div className="space-y-3">
            {MOCK_DATA.medicines.slice(0, 5).map(m => (
              <StockBar key={m.id} name={m.name} stock={m.stock} min={m.min} max={m.max} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ATTENDANCE PAGE
// ============================================================
function AttendancePage({ dark }) {
  const [scanMode, setScanMode] = useState(null);
  const [scanned, setScanned] = useState(false);
  const stats = { present: 14, absent: 3, late: 2, total: 19 };

  const simulateScan = () => {
    setTimeout(() => setScanned(true), 1800);
  };

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>Attendance Management</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Present" value={stats.present} sub="Today" icon="✅" color="#10B981" dark={dark} />
        <StatCard title="Absent" value={stats.absent} sub="Alerts Sent" icon="❌" color="#EF4444" dark={dark} />
        <StatCard title="Late" value={stats.late} sub="After 9:30 AM" icon="⏰" color="#F59E0B" dark={dark} />
        <StatCard title="Attendance Rate" value={`${Math.round((stats.present / stats.total) * 100)}%`} sub="Today" icon="📊" color="#0284C7" dark={dark} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* CHECK-IN PANEL */}
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Mark Attendance</h3>
          <div className="flex gap-3 mb-5">
            {[["biometric", "👆 Biometric"], ["qr", "📱 QR Scan"]].map(([m, l]) => (
              <button key={m} onClick={() => { setScanMode(m); setScanned(false); }}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all ${scanMode === m ? "border-cyan-500 text-cyan-400" : dark ? "border-gray-600 text-gray-400" : "border-gray-200 text-gray-500"}`}
                style={scanMode === m ? { background: "rgba(14,165,164,0.1)" } : {}}>
                {l}
              </button>
            ))}
          </div>
          {scanMode && (
            <div className="text-center py-6">
              <div className={`w-24 h-24 mx-auto rounded-full border-4 flex items-center justify-center mb-3 transition-all ${scanned ? "border-green-400" : "border-cyan-500 animate-pulse"}`}>
                <span className="text-3xl">{scanned ? "✅" : scanMode === "biometric" ? "👆" : "📱"}</span>
              </div>
              <p className={`text-sm mb-4 ${dark ? "text-gray-400" : "text-gray-500"}`}>
                {scanned ? "Attendance marked successfully!" : scanMode === "biometric" ? "Place finger on scanner" : "Scan QR code"}
              </p>
              {!scanned && <button onClick={simulateScan} className="px-6 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>Simulate Scan</button>}
            </div>
          )}
        </div>

        {/* TODAY'S ATTENDANCE */}
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Today's Records</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {MOCK_DATA.attendance.map(a => (
              <div key={a.id} className={`flex items-center justify-between p-3 rounded-xl ${dark ? "bg-gray-700/30" : "bg-gray-50"}`}>
                <div>
                  <div className={`font-semibold text-sm ${dark ? "text-white" : "text-gray-900"}`}>{a.name}</div>
                  <div className={`text-xs ${dark ? "text-gray-400" : "text-gray-500"}`}>{a.phc}</div>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${a.status === "present" ? "bg-green-100 text-green-700" : a.status === "absent" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {a.status.toUpperCase()}
                  </span>
                  {a.checkIn && <div className={`text-xs mt-1 ${dark ? "text-gray-400" : "text-gray-400"}`}>{a.checkIn}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MEDICINE STOCK PAGE
// ============================================================
function MedicineStockPage({ dark }) {
  const [filter, setFilter] = useState("all");
  const filtered = MOCK_DATA.medicines.filter(m => {
    if (filter === "low") return m.stock <= m.min;
    if (filter === "critical") return m.stock <= m.min * 0.5;
    if (filter === "reorder") return m.reorderPending;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>Medicine Stock Management</h2>
          <p className={`text-sm ${dark ? "text-gray-400" : "text-gray-500"}`}>AI-powered inventory tracking and auto-reorder</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
          <Icon.Download /> Export Inventory
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Items" value={MOCK_DATA.medicines.length} icon="💊" color="#0EA5A4" dark={dark} />
        <StatCard title="Low Stock" value="3" sub="Below minimum" icon="⚠️" color="#F59E0B" trend="⚠ Alert" dark={dark} />
        <StatCard title="Critical" value="1" sub="Insulin" icon="🚨" color="#EF4444" trend="⚠ Urgent" dark={dark} />
        <StatCard title="Reorders" value="3" sub="Pending" icon="🔄" color="#8B5CF6" dark={dark} />
      </div>

      <div className="flex gap-2 flex-wrap">
        {[["all", "All Items"], ["low", "Low Stock"], ["critical", "Critical"], ["reorder", "Reorder Pending"]].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${filter === k ? "border-cyan-500 text-cyan-500" : dark ? "border-gray-600 text-gray-400" : "border-gray-200 text-gray-500"}`}
            style={filter === k ? { background: "rgba(14,165,164,0.1)" } : {}}>
            {l}
          </button>
        ))}
      </div>

      <div className={`rounded-2xl border overflow-hidden ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={dark ? "bg-gray-700/30" : "bg-gray-50"}>
                {["Medicine", "Category", "Current Stock", "Min Stock", "Status", "Expiry", "Action"].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${dark ? "text-gray-400" : "text-gray-500"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(m => {
                const pct = Math.round((m.stock / m.max) * 100);
                const isLow = m.stock <= m.min;
                const status = m.stock <= m.min * 0.3 ? "Critical" : isLow ? "Low" : pct > 60 ? "Adequate" : "Normal";
                const statusColor = status === "Critical" ? "red" : status === "Low" ? "yellow" : "green";
                return (
                  <tr key={m.id} className={`border-t ${dark ? "border-gray-700/30 hover:bg-gray-700/10" : "border-gray-50 hover:bg-gray-50"}`}>
                    <td className={`px-4 py-3 font-semibold ${dark ? "text-white" : "text-gray-900"}`}>{m.name}</td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600"}`}>{m.category}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: isLow ? "#EF4444" : "#10B981" }} />
                        </div>
                        <span className="font-bold" style={{ color: isLow ? "#EF4444" : "#10B981" }}>{m.stock.toLocaleString()}</span>
                      </div>
                    </td>
                    <td className={`px-4 py-3 ${dark ? "text-gray-400" : "text-gray-500"}`}>{m.min.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full bg-${statusColor}-100 text-${statusColor}-700`}>
                        {status}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-xs ${dark ? "text-gray-400" : "text-gray-500"}`}>
                      <span className={new Date(m.expiry) < new Date(Date.now() + 90 * 24 * 3600 * 1000) ? "text-red-500 font-semibold" : ""}>{m.expiry}</span>
                    </td>
                    <td className="px-4 py-3">
                      {m.reorderPending ? (
                        <span className="text-xs font-medium text-orange-500">🔄 Reordering</span>
                      ) : isLow ? (
                        <button className="text-xs px-3 py-1 rounded-lg text-white font-semibold" style={{ background: "#EF4444" }}>Request Reorder</button>
                      ) : (
                        <span className="text-xs text-green-500">✓ OK</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// AI PREDICTION PAGE
// ============================================================
function AIPredictionPage({ dark }) {
  const [activeModel, setActiveModel] = useState("medicine");

  return (
    <div className="space-y-6">
      <div>
        <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>AI Prediction Engine</h2>
        <p className={`text-sm ${dark ? "text-gray-400" : "text-gray-500"}`}>ML-powered forecasts using scikit-learn models</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        {[["medicine", "💊 Medicine Demand"], ["absenteeism", "👷 Absenteeism Risk"], ["disease", "🦠 Disease Trends"]].map(([k, l]) => (
          <button key={k} onClick={() => setActiveModel(k)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all ${activeModel === k ? "text-white border-transparent" : dark ? "border-gray-600 text-gray-400" : "border-gray-200 text-gray-600"}`}
            style={activeModel === k ? { background: "linear-gradient(135deg, #0EA5A4, #0284C7)" } : {}}>
            {l}
          </button>
        ))}
      </div>

      {activeModel === "medicine" && (
        <div className="space-y-6">
          <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`font-bold ${dark ? "text-white" : "text-gray-900"}`}>Medicine Demand Forecast — Next 6 Weeks</h3>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${dark ? "bg-cyan-900/40 text-cyan-400" : "bg-cyan-50 text-cyan-600"}`}>RandomForest Model · 94% Accuracy</span>
            </div>
            <div className="flex items-end gap-2 h-40 mb-4">
              {MOCK_DATA.chartData.medicineForecast.map((d, i) => {
                const isActual = d.actual !== null;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    {isActual ? (
                      <div className="w-full rounded-t" style={{ height: `${(d.actual / 600) * 130}px`, background: "#0EA5A4" }} />
                    ) : (
                      <div className="w-full rounded-t border-2 border-dashed border-cyan-400" style={{ height: `${(d.predicted / 600) * 130}px`, background: "rgba(14,165,164,0.15)" }} />
                    )}
                    <span className={`text-xs ${dark ? "text-gray-500" : "text-gray-400"}`}>{d.week}</span>
                    <span className="text-xs font-bold" style={{ color: isActual ? "#0EA5A4" : "#60A5FA" }}>{d.actual ?? d.predicted}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded" style={{ background: "#0EA5A4" }} /> Actual</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded border-2 border-dashed border-cyan-400" /> Predicted</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: "Paracetamol", trend: "↑ +18%", note: "Seasonal flu predicted", color: "#F59E0B", action: "Increase stock by 500 units" },
              { name: "Insulin", trend: "↑ +35%", note: "Diabetic camp next month", color: "#EF4444", action: "Emergency reorder required" },
              { name: "ORS Sachets", trend: "↑ +22%", note: "Summer heat expected", color: "#0284C7", action: "Pre-stock 800 units" },
            ].map(m => (
              <div key={m.name} className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
                <div className="font-bold mb-1" style={{ color: m.color }}>{m.trend}</div>
                <div className={`font-semibold mb-1 ${dark ? "text-white" : "text-gray-900"}`}>{m.name}</div>
                <div className={`text-xs mb-3 ${dark ? "text-gray-400" : "text-gray-500"}`}>{m.note}</div>
                <div className={`text-xs px-3 py-2 rounded-lg font-medium ${dark ? "bg-gray-700 text-gray-300" : "bg-gray-50 text-gray-600"}`}>
                  🤖 AI Recommends: {m.action}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeModel === "absenteeism" && (
        <div className="space-y-4">
          <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
            <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Absenteeism Risk Scores — This Week</h3>
            <div className="space-y-3">
              {[
                { name: "Dr. Anand Kumar", phc: "Guduvanchery", risk: 92, reason: "3 consecutive absences detected" },
                { name: "Dr. Priya Sundaram", phc: "Pallavaram", risk: 78, reason: "Frequent Monday absences pattern" },
                { name: "Dr. Nithya R.", phc: "Urapakkam", risk: 45, reason: "Occasional late check-ins" },
                { name: "Dr. Murugan S.", phc: "Chromepet", risk: 12, reason: "Excellent attendance record" },
              ].map(d => (
                <div key={d.name} className={`flex items-center gap-4 p-3 rounded-xl ${dark ? "bg-gray-700/30" : "bg-gray-50"}`}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    style={{ background: d.risk > 70 ? "#EF4444" : d.risk > 40 ? "#F59E0B" : "#10B981" }}>
                    {d.risk}%
                  </div>
                  <div className="flex-1">
                    <div className={`font-semibold text-sm ${dark ? "text-white" : "text-gray-900"}`}>{d.name}</div>
                    <div className={`text-xs ${dark ? "text-gray-400" : "text-gray-500"}`}>{d.phc} · {d.reason}</div>
                  </div>
                  <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${d.risk}%`, background: d.risk > 70 ? "#EF4444" : d.risk > 40 ? "#F59E0B" : "#10B981" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModel === "disease" && (
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Disease Trend Analysis — Next Month</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { disease: "Seasonal Flu", trend: "↑ High", expected: "+34% cases", color: "#EF4444", action: "Increase Paracetamol stock" },
              { disease: "Dengue", trend: "↑ Moderate", expected: "+18% cases", color: "#F59E0B", action: "Prepare ORS and IV fluids" },
              { disease: "Diarrhea", trend: "↑ High", expected: "+28% cases", color: "#F59E0B", action: "Pre-stock ORS sachets" },
              { disease: "Hypertension", trend: "→ Stable", expected: "Normal levels", color: "#10B981", action: "Maintain current Amlodipine stock" },
            ].map(d => (
              <div key={d.disease} className={`p-4 rounded-xl border ${dark ? "bg-gray-700/30 border-gray-600/30" : "bg-gray-50 border-gray-100"}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-bold ${dark ? "text-white" : "text-gray-900"}`}>{d.disease}</span>
                  <span className="font-bold text-sm" style={{ color: d.color }}>{d.trend}</span>
                </div>
                <div className={`text-sm mb-2 ${dark ? "text-gray-300" : "text-gray-600"}`}>Expected: {d.expected}</div>
                <div className={`text-xs px-3 py-1.5 rounded-lg ${dark ? "bg-gray-600 text-gray-300" : "bg-white text-gray-600"}`}>🤖 {d.action}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// ALERTS PAGE
// ============================================================
function AlertsPage({ dark }) {
  const [filter, setFilter] = useState("all");
  const filtered = MOCK_DATA.alerts.filter(a => filter === "all" ? true : a.type === filter);

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>Alerts & Notifications</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Critical" value={MOCK_DATA.alerts.filter(a => a.type === "critical").length} icon="🚨" color="#EF4444" dark={dark} />
        <StatCard title="Warnings" value={MOCK_DATA.alerts.filter(a => a.type === "warning").length} icon="⚠️" color="#F59E0B" dark={dark} />
        <StatCard title="Unread" value={MOCK_DATA.alerts.filter(a => !a.read).length} icon="🔔" color="#0284C7" dark={dark} />
        <StatCard title="Resolved" value={MOCK_DATA.alerts.filter(a => a.read).length} icon="✅" color="#10B981" dark={dark} />
      </div>
      <div className="flex gap-2">
        {["all", "critical", "warning", "info", "success"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize border transition-all ${filter === f ? "border-cyan-500 text-cyan-500 bg-cyan-500/10" : dark ? "border-gray-600 text-gray-400" : "border-gray-200 text-gray-500"}`}>
            {f}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map(a => (
          <div key={a.id} className={`p-4 rounded-2xl border flex gap-4 ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"} ${!a.read ? "border-l-4" : ""}`}
            style={!a.read ? { borderLeftColor: a.type === "critical" ? "#EF4444" : a.type === "warning" ? "#F59E0B" : "#0284C7" } : {}}>
            <div className="text-2xl flex-shrink-0">
              {a.type === "critical" ? "🚨" : a.type === "warning" ? "⚠️" : a.type === "success" ? "✅" : "ℹ️"}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={`font-bold text-sm ${dark ? "text-white" : "text-gray-900"}`}>{a.title}</div>
                  <div className={`text-xs mt-0.5 ${dark ? "text-gray-300" : "text-gray-600"}`}>{a.message}</div>
                  <div className={`text-xs mt-1.5 ${dark ? "text-gray-500" : "text-gray-400"}`}>📍 {a.phc} · {a.time}</div>
                </div>
                <div className="flex-shrink-0">
                  {!a.read && <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${a.type === "critical" ? "bg-red-100 text-red-700" : a.type === "warning" ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700"}`}>NEW</span>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// ANALYTICS PAGE
// ============================================================
function AnalyticsPage({ dark }) {
  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>PHC Performance Analytics</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PERFORMANCE COMPARISON */}
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>PHC Performance Scores</h3>
          <div className="space-y-3">
            {MOCK_DATA.phcs.sort((a, b) => b.performance - a.performance).map(phc => (
              <div key={phc.id} className="flex items-center gap-3">
                <div className={`text-xs w-32 truncate font-medium ${dark ? "text-gray-300" : "text-gray-700"}`}>{phc.name}</div>
                <div className="flex-1 h-5 rounded-full overflow-hidden" style={{ background: dark ? "#374151" : "#F3F4F6" }}>
                  <div className="h-full rounded-full flex items-center justify-end pr-2 text-xs text-white font-bold transition-all"
                    style={{ width: `${phc.performance}%`, background: phc.performance >= 80 ? "#10B981" : phc.performance >= 60 ? "#F59E0B" : "#EF4444" }}>
                    {phc.performance}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SERVICE DISTRIBUTION */}
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Service Distribution</h3>
          <div className="flex items-center gap-6">
            <DonutChart data={MOCK_DATA.chartData.serviceDistribution} size={140} />
            <div className="space-y-2 flex-1">
              {MOCK_DATA.chartData.serviceDistribution.map(d => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                    <span className={`text-xs ${dark ? "text-gray-300" : "text-gray-600"}`}>{d.name}</span>
                  </div>
                  <span className="text-xs font-bold" style={{ color: d.color }}>{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* METRICS TABLE */}
      <div className={`rounded-2xl border overflow-hidden ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
        <div className="p-4 border-b border-opacity-10 border-current">
          <h3 className={`font-bold ${dark ? "text-white" : "text-gray-900"}`}>Detailed PHC Metrics</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={dark ? "bg-gray-700/30" : "bg-gray-50"}>
              <tr>
                {["PHC", "Patients/Day", "Doctor Coverage", "Stock Level", "Score", "Rank"].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${dark ? "text-gray-400" : "text-gray-500"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOCK_DATA.phcs.sort((a, b) => b.performance - a.performance).map((phc, i) => (
                <tr key={phc.id} className={`border-t ${dark ? "border-gray-700/30" : "border-gray-50"}`}>
                  <td className={`px-4 py-3 font-semibold ${dark ? "text-white" : "text-gray-900"}`}>{phc.name}</td>
                  <td className={`px-4 py-3 ${dark ? "text-gray-300" : "text-gray-600"}`}>{phc.patients}</td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${phc.doctorsPresent === phc.doctorsTotal ? "text-green-500" : phc.doctorsPresent === 0 ? "text-red-500" : "text-yellow-500"}`}>
                      {phc.doctorsTotal > 0 ? Math.round((phc.doctorsPresent / phc.doctorsTotal) * 100) : 0}%
                    </span>
                  </td>
                  <td className="px-4 py-3"><span className={phc.stockLevel < 40 ? "text-red-500 font-semibold" : "text-green-500 font-semibold"}>{phc.stockLevel}%</span></td>
                  <td className="px-4 py-3"><span className="font-black" style={{ color: phc.performance >= 80 ? "#10B981" : phc.performance >= 60 ? "#F59E0B" : "#EF4444" }}>{phc.performance}</span></td>
                  <td className="px-4 py-3">
                    <span className={`font-bold text-xs px-2 py-0.5 rounded-full ${i === 0 ? "bg-yellow-100 text-yellow-700" : i === 1 ? "bg-gray-100 text-gray-600" : i === 2 ? "bg-orange-100 text-orange-700" : dark ? "bg-gray-700 text-gray-400" : "bg-gray-100 text-gray-500"}`}>
                      #{i + 1}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// HEALTHCARE SERVICES PAGE
// ============================================================
function ServicesPage({ dark }) {
  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>Healthcare Services</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Outpatients" value="3,240" sub="This Month" icon="🏥" color="#0EA5A4" trend="↑ 12%" dark={dark} />
        <StatCard title="Vaccinations" value="1,456" sub="This Month" icon="💉" color="#0284C7" trend="↑ 8%" dark={dark} />
        <StatCard title="Maternal Care" value="342" sub="Active Cases" icon="🤱" color="#10B981" trend="↑ 5%" dark={dark} />
        <StatCard title="Child Care" value="891" sub="Under 5 Years" icon="👶" color="#8B5CF6" trend="↑ 3%" dark={dark} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Outpatient Records — Today</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {Array.from({ length: 8 }, (_, i) => ({
              id: `OP-${2024100 + i}`,
              name: ["Ravi Kumar", "Meena S.", "Arjun T.", "Kavitha R.", "Siva P.", "Preethi M.", "Bala K.", "Anbu D."][i],
              age: [34, 52, 28, 45, 67, 23, 41, 58][i],
              diagnosis: ["Fever", "Diabetes checkup", "Skin infection", "BP monitoring", "Joint pain", "Viral fever", "Eye infection", "Back pain"][i],
              doctor: ["Dr. Karthik", "Dr. Lakshmi", "Dr. Karthik", "Dr. Murugan", "Dr. Lakshmi", "Dr. Karthik", "Dr. Murugan", "Dr. Lakshmi"][i],
            })).map(r => (
              <div key={r.id} className={`flex items-center justify-between p-3 rounded-xl text-sm ${dark ? "bg-gray-700/30" : "bg-gray-50"}`}>
                <div>
                  <span className={`font-semibold ${dark ? "text-white" : "text-gray-900"}`}>{r.name}</span>
                  <span className={`text-xs ml-2 ${dark ? "text-gray-400" : "text-gray-400"}`}>Age {r.age}</span>
                  <div className={`text-xs ${dark ? "text-gray-400" : "text-gray-500"}`}>{r.diagnosis}</div>
                </div>
                <div className={`text-xs text-right ${dark ? "text-gray-400" : "text-gray-500"}`}>
                  <div>{r.doctor}</div>
                  <div className={`text-xs px-2 py-0.5 rounded-full mt-1 ${dark ? "bg-gray-600 text-gray-300" : "bg-cyan-50 text-cyan-600"}`}>{r.id}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={`p-5 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Vaccination Drive Status</h3>
          {[
            { vaccine: "BCG", target: 50, done: 48, color: "#10B981" },
            { vaccine: "Polio", target: 120, done: 98, color: "#0284C7" },
            { vaccine: "DTP", target: 80, done: 72, color: "#0EA5A4" },
            { vaccine: "MMR", target: 60, done: 31, color: "#F59E0B" },
            { vaccine: "Hepatitis B", target: 40, done: 40, color: "#10B981" },
          ].map(v => (
            <div key={v.vaccine} className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span className={dark ? "text-gray-300" : "text-gray-700"}>{v.vaccine}</span>
                <span className="font-semibold">{v.done}/{v.target}</span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${dark ? "bg-gray-700" : "bg-gray-100"}`}>
                <div className="h-full rounded-full transition-all" style={{ width: `${(v.done / v.target) * 100}%`, background: v.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// REPORTS PAGE
// ============================================================
function ReportsPage({ dark }) {
  const reports = [
    { name: "Monthly Attendance Report", type: "PDF", size: "2.3 MB", date: "Dec 2024", icon: "📊" },
    { name: "Medicine Stock Report", type: "PDF", size: "1.8 MB", date: "Dec 2024", icon: "💊" },
    { name: "PHC Performance Analysis", type: "PDF", size: "3.1 MB", date: "Dec 2024", icon: "🏥" },
    { name: "Government Compliance Report", type: "PDF", size: "4.5 MB", date: "Q3 2024", icon: "🏛️" },
    { name: "Patient Statistics Export", type: "CSV", size: "856 KB", date: "Dec 2024", icon: "📈" },
    { name: "AI Prediction Summary", type: "PDF", size: "1.2 MB", date: "Dec 2024", icon: "🤖" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>Reports</h2>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
          + Generate New Report
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((r, i) => (
          <div key={i} className={`p-5 rounded-2xl border flex items-center gap-4 ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
            <div className="text-3xl">{r.icon}</div>
            <div className="flex-1">
              <div className={`font-semibold ${dark ? "text-white" : "text-gray-900"}`}>{r.name}</div>
              <div className={`text-xs mt-0.5 ${dark ? "text-gray-400" : "text-gray-500"}`}>{r.type} · {r.size} · {r.date}</div>
            </div>
            <button className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${dark ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
              <Icon.Download /> Download
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// CHATBOT PAGE
// ============================================================
function ChatbotPage({ dark }) {
  const [messages, setMessages] = useState(MOCK_DATA.chatHistory);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const SYSTEM_PROMPT = `You are நலம்Bot, an AI assistant for NalamAI — the Tamil Nadu Government's AI-powered healthcare monitoring platform. You help healthcare staff, doctors, administrators, and DDHS officials understand the platform.

Key facts about NalamAI:
- Monitors 847 PHCs across 38 districts in Tamil Nadu
- Tracks doctor attendance via biometric and QR scanning
- Monitors medicine stock levels and triggers auto-reorders
- Uses ML (RandomForest, LSTM) for demand prediction
- Provides real-time alerts for absenteeism and stock shortages
- Generates government compliance reports

You are helpful, professional, and can respond in both English and Tamil. Keep answers concise and relevant to healthcare administration.`;

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [...messages, userMsg].map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text })),
        }),
      });
      const data = await resp.json();
      const text = data.content?.map(c => c.text || "").join("") || "I couldn't process that. Please try again.";
      setMessages(prev => [...prev, { role: "assistant", text }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", text: "I'm having trouble connecting right now. Please try again in a moment." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>🤖</div>
        <div>
          <h2 className={`text-xl font-black ${dark ? "text-white" : "text-gray-900"}`}>நலம்Bot</h2>
          <p className={`text-xs ${dark ? "text-gray-400" : "text-gray-500"}`}>AI Healthcare Assistant · Powered by Claude</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-green-500">Online</span>
        </div>
      </div>

      <div className={`flex-1 rounded-2xl border p-4 overflow-y-auto space-y-4 min-h-96 ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-gray-50 border-gray-100"}`}>
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
            {m.role === "assistant" && (
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>🤖</div>
            )}
            <div className={`max-w-xs md:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed ${m.role === "user" ? "text-white" : dark ? "bg-gray-700 text-gray-200" : "bg-white text-gray-800 shadow-sm"}`}
              style={m.role === "user" ? { background: "linear-gradient(135deg, #0EA5A4, #0284C7)" } : {}}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>🤖</div>
            <div className={`px-4 py-3 rounded-2xl text-sm ${dark ? "bg-gray-700 text-gray-400" : "bg-white text-gray-400"}`}>
              <span className="animate-pulse">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
          placeholder="Ask about dashboards, attendance, medicine stock..."
          className={`flex-1 px-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 transition-colors ${dark ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500" : "bg-white border-gray-200 text-gray-900 placeholder-gray-400"}`} />
        <button onClick={sendMessage} disabled={loading || !input.trim()}
          className="px-4 py-3 rounded-xl text-white font-semibold transition-all hover:opacity-90 disabled:opacity-40"
          style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
          <Icon.Send />
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {["How does attendance work?", "Show medicine alerts", "What is NalamAI?", "AI prediction explained"].map(q => (
          <button key={q} onClick={() => setInput(q)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${dark ? "border-gray-600 text-gray-400 hover:border-cyan-500 hover:text-cyan-400" : "border-gray-200 text-gray-500 hover:border-cyan-500 hover:text-cyan-500"}`}>
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// PROFILE PAGE
// ============================================================
function ProfilePage({ user, dark }) {
  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>Profile</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-6 rounded-2xl border text-center ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl text-white font-bold"
            style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
            {user.name?.charAt(0) || "D"}
          </div>
          <div className={`font-black text-lg ${dark ? "text-white" : "text-gray-900"}`}>{user.name || "Dr. Karthik Rajan"}</div>
          <div className={`text-sm ${dark ? "text-gray-400" : "text-gray-500"}`}>{user.role?.toUpperCase() || "DDHS ADMIN"}</div>
          <div className="mt-4">
            <span className="text-xs px-3 py-1 rounded-full text-white font-medium" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>Active</span>
          </div>
        </div>

        <div className={`md:col-span-2 p-6 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>User Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ["Employee ID", "TN-HFW-2024-001"],
              ["Department", "Health & Family Welfare"],
              ["District", "Chengalpattu"],
              ["Email", "karthik@tnhealth.gov.in"],
              ["Phone", "+91 98765 43210"],
              ["Joined", "January 2020"],
            ].map(([k, v]) => (
              <div key={k}>
                <div className={`text-xs uppercase font-semibold mb-0.5 ${dark ? "text-gray-500" : "text-gray-400"}`}>{k}</div>
                <div className={`font-medium ${dark ? "text-gray-200" : "text-gray-800"}`}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`p-6 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
        <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>Recent Activity</h3>
        <div className="space-y-3">
          {[
            { action: "Viewed DDHS Dashboard", time: "2 minutes ago", icon: "📊" },
            { action: "Approved medicine reorder — Amoxicillin", time: "1 hour ago", icon: "✅" },
            { action: "Sent alert to Guduvanchery PHC", time: "3 hours ago", icon: "🔔" },
            { action: "Generated Monthly Report", time: "Yesterday", icon: "📄" },
            { action: "Updated attendance settings", time: "2 days ago", icon: "⚙️" },
          ].map((a, i) => (
            <div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${dark ? "bg-gray-700/30" : "bg-gray-50"}`}>
              <span className="text-lg">{a.icon}</span>
              <div className="flex-1">
                <div className={`text-sm font-medium ${dark ? "text-gray-200" : "text-gray-700"}`}>{a.action}</div>
                <div className={`text-xs ${dark ? "text-gray-500" : "text-gray-400"}`}>{a.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SETTINGS PAGE
// ============================================================
function SettingsPage({ dark }) {
  const [settings, setSettings] = useState({
    emailAlerts: true, smsAlerts: true, pushNotifs: true,
    autoReorder: true, biometric: true, darkMode: dark,
    language: "en", refreshRate: "30",
  });
  const toggle = k => setSettings(s => ({ ...s, [k]: !s[k] }));

  const Toggle = ({ k }) => (
    <button onClick={() => toggle(k)}
      className={`w-11 h-6 rounded-full transition-all relative ${settings[k] ? "bg-cyan-500" : dark ? "bg-gray-600" : "bg-gray-300"}`}>
      <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${settings[k] ? "left-6" : "left-1"}`} />
    </button>
  );

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>Settings</h2>
      {[
        {
          title: "Notifications", items: [
            { key: "emailAlerts", label: "Email Alerts", desc: "Receive alerts via government email" },
            { key: "smsAlerts", label: "SMS Alerts", desc: "Critical alerts via SMS" },
            { key: "pushNotifs", label: "Push Notifications", desc: "Browser push notifications" },
          ]
        },
        {
          title: "System", items: [
            { key: "autoReorder", label: "Auto Medicine Reorder", desc: "Automatically request reorder when stock is low" },
            { key: "biometric", label: "Biometric Attendance", desc: "Enable fingerprint scan for check-in" },
          ]
        },
      ].map(section => (
        <div key={section.title} className={`p-6 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <h3 className={`font-bold mb-4 ${dark ? "text-white" : "text-gray-900"}`}>{section.title}</h3>
          <div className="space-y-4">
            {section.items.map(item => (
              <div key={item.key} className="flex items-center justify-between">
                <div>
                  <div className={`font-medium text-sm ${dark ? "text-gray-200" : "text-gray-800"}`}>{item.label}</div>
                  <div className={`text-xs ${dark ? "text-gray-500" : "text-gray-400"}`}>{item.desc}</div>
                </div>
                <Toggle k={item.key} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function NalamAI() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");
  const [unread] = useState(3);

  const nav = [
    { id: "dashboard", label: "Dashboard", icon: <Icon.Dashboard /> },
    { id: "phc", label: "PHC Monitor", icon: <Icon.PHC /> },
    { id: "attendance", label: "Attendance", icon: <Icon.Attendance /> },
    { id: "services", label: "Services", icon: <Icon.Service /> },
    { id: "medicine", label: "Medicine Stock", icon: <Icon.Medicine /> },
    { id: "ai", label: "AI Predictions", icon: <Icon.AI /> },
    { id: "alerts", label: "Alerts", icon: <Icon.Alert />, badge: unread },
    { id: "analytics", label: "Analytics", icon: <Icon.Chart /> },
    { id: "reports", label: "Reports", icon: <Icon.Report /> },
    { id: "chatbot", label: "நலம்Bot", icon: <Icon.Chat /> },
    { id: "map", label: "PHC Map", icon: <Icon.Map /> },
    { id: "profile", label: "Profile", icon: <Icon.User /> },
    { id: "settings", label: "Settings", icon: <Icon.Settings /> },
  ];

  const handleLogin = (userData) => { setUser(userData); setPage("app"); };
  const handleLogout = () => { setUser(null); setPage("landing"); };

  if (page === "landing") return <LandingPage onLogin={() => setPage("login")} />;
  if (page === "login") return <LoginPage onLogin={handleLogin} />;

  const renderPage = () => {
    switch (activePage) {
      case "dashboard": return <DDHSDashboard dark={dark} />;
      case "phc": return <PHCDashboard dark={dark} />;
      case "attendance": return <AttendancePage dark={dark} />;
      case "services": return <ServicesPage dark={dark} />;
      case "medicine": return <MedicineStockPage dark={dark} />;
      case "ai": return <AIPredictionPage dark={dark} />;
      case "alerts": return <AlertsPage dark={dark} />;
      case "analytics": return <AnalyticsPage dark={dark} />;
      case "reports": return <ReportsPage dark={dark} />;
      case "chatbot": return <ChatbotPage dark={dark} />;
      case "profile": return <ProfilePage user={user || {}} dark={dark} />;
      case "settings": return <SettingsPage dark={dark} />;
      case "map": return <MapPage dark={dark} />;
      default: return <DDHSDashboard dark={dark} />;
    }
  };

  return (
    <div className={`min-h-screen flex ${dark ? "bg-gray-900" : "bg-gray-50"}`} style={{ fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      {/* SIDEBAR */}
      <aside className={`fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300 ${sidebarOpen ? "w-64" : "w-16"} ${dark ? "bg-gray-900 border-gray-700/50" : "bg-white border-gray-100"} border-r`}>
        {/* LOGO */}
        <div className={`flex items-center gap-3 px-4 py-5 border-b ${dark ? "border-gray-700/50" : "border-gray-100"}`}>
          <Icon.Logo />
          {sidebarOpen && (
            <div className="overflow-hidden">
              <div className="font-black text-base leading-none" style={{ fontFamily: "Georgia, serif", color: "#0EA5A4" }}>நலம்AI</div>
              <div className={`text-xs ${dark ? "text-gray-500" : "text-gray-400"}`}>NalamAI v2.0</div>
            </div>
          )}
        </div>

        {/* NAV */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {nav.map(item => (
            <button key={item.id} onClick={() => { setActivePage(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all relative group ${activePage === item.id
                ? dark ? "text-cyan-400 bg-cyan-900/20" : "text-cyan-600 bg-cyan-50"
                : dark ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}>
              <div className={`flex-shrink-0 ${activePage === item.id ? "text-cyan-500" : ""}`}>{item.icon}</div>
              {sidebarOpen && <span className="truncate">{item.label}</span>}
              {item.badge && (
                <span className="absolute right-3 top-2.5 w-5 h-5 rounded-full text-xs font-bold text-white flex items-center justify-center" style={{ background: "#EF4444" }}>
                  {item.badge}
                </span>
              )}
              {activePage === item.id && <div className="absolute left-0 top-0 w-0.5 h-full rounded-r-full bg-cyan-500" />}
            </button>
          ))}
        </nav>

        {/* USER */}
        <div className={`p-3 border-t ${dark ? "border-gray-700/50" : "border-gray-100"}`}>
          <button onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all ${dark ? "text-gray-400 hover:text-red-400 hover:bg-red-900/20" : "text-gray-500 hover:text-red-500 hover:bg-red-50"}`}>
            <Icon.Logout />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-16"}`}>
        {/* TOPBAR */}
        <header className={`sticky top-0 z-30 flex items-center gap-4 px-6 py-4 border-b ${dark ? "bg-gray-900 border-gray-700/50" : "bg-white border-gray-100"}`}>
          <button onClick={() => setSidebarOpen(v => !v)} className={`p-1.5 rounded-lg transition-colors ${dark ? "text-gray-400 hover:text-gray-200" : "text-gray-400 hover:text-gray-700"}`}>
            <Icon.Menu />
          </button>

          <div className={`flex items-center gap-2 flex-1 max-w-md px-3 py-1.5 rounded-xl text-sm ${dark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-400"}`}>
            <Icon.Search />
            <input placeholder="Search PHCs, medicines, doctors..." className="bg-transparent outline-none flex-1 text-sm" />
          </div>

          <div className="ml-auto flex items-center gap-3">
            <button onClick={() => setDark(v => !v)} className={`p-2 rounded-xl transition-colors ${dark ? "text-gray-400 hover:text-gray-200 bg-gray-800" : "text-gray-400 hover:text-gray-700 bg-gray-100"}`}>
              {dark ? <Icon.Sun /> : <Icon.Moon />}
            </button>
            <button onClick={() => setActivePage("alerts")} className={`relative p-2 rounded-xl transition-colors ${dark ? "text-gray-400 hover:text-gray-200 bg-gray-800" : "text-gray-400 hover:text-gray-700 bg-gray-100"}`}>
              <Icon.Bell />
              {unread > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs text-white font-bold flex items-center justify-center" style={{ background: "#EF4444" }}>{unread}</span>}
            </button>
            <button onClick={() => setActivePage("profile")} className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ background: "linear-gradient(135deg, #0EA5A4, #0284C7)" }}>
              {user?.name?.charAt(0) || "D"}
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 p-6 overflow-auto">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

// ============================================================
// MAP PAGE
// ============================================================
function MapPage({ dark }) {
  const [selected, setSelected] = useState(null);

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-black ${dark ? "text-white" : "text-gray-900"}`}>PHC Location Map</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`md:col-span-2 rounded-2xl border overflow-hidden ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}
          style={{ height: 480, position: "relative", background: dark ? "#1f2937" : "#f0f9ff" }}>
          {/* Simulated Map */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-full h-full p-8">
              <div className="text-center mb-4">
                <span className={`text-sm font-medium ${dark ? "text-gray-400" : "text-gray-500"}`}>Chengalpattu District — PHC Locations</span>
              </div>
              <div className="relative w-full" style={{ height: 380 }}>
                {/* Grid lines for map feel */}
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="absolute w-full border-b border-dashed opacity-10" style={{ top: `${(i + 1) * 16.6}%`, borderColor: "#0EA5A4" }} />
                ))}
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="absolute h-full border-r border-dashed opacity-10" style={{ left: `${(i + 1) * 16.6}%`, borderColor: "#0EA5A4" }} />
                ))}

                {MOCK_DATA.phcs.map((phc) => {
                  const x = ((phc.lng - 79.9) / 0.3) * 85 + 5;
                  const y = ((13.0 - phc.lat) / 0.15) * 80 + 5;
                  const color = phc.status === "good" ? "#10B981" : phc.status === "warning" ? "#F59E0B" : phc.status === "critical" ? "#EF4444" : "#0EA5A4";
                  return (
                    <button key={phc.id} onClick={() => setSelected(selected?.id === phc.id ? null : phc)}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
                      style={{ left: `${x}%`, top: `${y}%` }}>
                      <div className={`w-4 h-4 rounded-full border-2 border-white shadow-lg transition-transform group-hover:scale-150 ${selected?.id === phc.id ? "scale-150" : ""}`}
                        style={{ background: color }} />
                      <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-1 text-xs font-semibold whitespace-nowrap px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity ${dark ? "bg-gray-800 text-white" : "bg-white text-gray-800"} shadow`}>
                        {phc.name}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-4 justify-center text-xs mt-2">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Good</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500" /> Warning</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Critical</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {selected && (
            <div className={`p-4 rounded-2xl border ${dark ? "bg-cyan-900/20 border-cyan-800/30" : "bg-cyan-50 border-cyan-100"}`}>
              <div className="font-bold text-cyan-600 mb-2">{selected.name}</div>
              <div className="text-xs space-y-1">
                {[
                  ["Type", selected.type],
                  ["Doctors", `${selected.doctorsPresent}/${selected.doctorsTotal}`],
                  ["Patients Today", selected.patients],
                  ["Stock Level", `${selected.stockLevel}%`],
                  ["Performance", `${selected.performance}%`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className={dark ? "text-gray-400" : "text-gray-500"}>{k}</span>
                    <span className={`font-semibold ${dark ? "text-gray-200" : "text-gray-800"}`}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className={`p-4 rounded-2xl border ${dark ? "bg-gray-800/40 border-gray-700/50" : "bg-white border-gray-100"}`}>
            <h3 className={`font-bold text-sm mb-3 ${dark ? "text-white" : "text-gray-900"}`}>PHC List</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {MOCK_DATA.phcs.map(phc => (
                <button key={phc.id} onClick={() => setSelected(selected?.id === phc.id ? null : phc)}
                  className={`w-full flex items-center gap-2 p-2.5 rounded-xl text-left text-sm transition-all ${selected?.id === phc.id ? dark ? "bg-cyan-900/20" : "bg-cyan-50" : dark ? "hover:bg-gray-700/30" : "hover:bg-gray-50"}`}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: phc.status === "good" ? "#10B981" : phc.status === "warning" ? "#F59E0B" : "#EF4444" }} />
                  <span className={`font-medium text-xs ${dark ? "text-gray-300" : "text-gray-700"}`}>{phc.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
