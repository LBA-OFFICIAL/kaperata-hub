import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage, deleteToken, isSupported as pushSupported } from 'firebase/messaging';
import { getAuth, onAuthStateChanged, signInAnonymously, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword, linkWithCredential, EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { getFirestore, getDoc, deleteField, collection, query, where, onSnapshot, doc, setDoc, updateDoc, addDoc, serverTimestamp, getDocs, limit, deleteDoc, orderBy, writeBatch, arrayUnion, arrayRemove, runTransaction, Timestamp } from 'firebase/firestore'; 
import { Heart, ChevronDown, Play, Gift, ChevronLeft, BookOpen, Package, Users, Calendar, Award, Bell, LogOut, Home, Plus, ShieldCheck, Menu, X, Sparkles, Loader2, Coffee, Download, Lock, BadgeCheck, MapPin, Pen, Send, MessageSquare, TrendingUp, Mail, Trash2, Search, CheckCircle2, Settings2, ChevronRight, Facebook, Instagram, LifeBuoy, Banknote, AlertTriangle, AlertCircle, History, Cake, User, Trophy, Clock, Briefcase, Music, Database, Image as ImageIcon, RefreshCcw, GraduationCap, AlertOctagon, FileText, FileBarChart, ClipboardList, CheckSquare2, ExternalLink as Link2, BarChart2, Smile, UserCheck, Printer } from 'lucide-react';

let firebaseConfig;
if (typeof __firebase_config !== 'undefined') { try { firebaseConfig = JSON.parse(__firebase_config); } catch (e) { firebaseConfig = {}; } } 
else { firebaseConfig = { apiKey: "AIzaSyByPoN0xDIfomiNHLQh2q4OS0tvhY9a_5w", authDomain: "kaperata-hub.firebaseapp.com", projectId: "kaperata-hub", storageBucket: "kaperata-hub.firebasestorage.app", messagingSenderId: "760060001621", appId: "1:760060001621:web:1d0439eff2fb2d2e1143dc", measurementId: "G-D2YNL39DSF" }; }
const app = initializeApp(firebaseConfig); const auth = getAuth(app); const db = getFirestore(app);
const AUTH_SUFFIX = '@lba-hub.app';
const authEmail = (mid, v = 0) => String(mid).trim().toLowerCase() + (Number(v) > 0 ? '.' + Number(v) : '') + AUTH_SUFFIX;
const authPw = (p) => { const x = String(p); return x.length >= 6 ? x : x + '~LBA26'; };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const getSecondaryAuth = () => { const a = getApps().find(x => x.name === 'secondary') || initializeApp(firebaseConfig, 'secondary'); return getAuth(a); };
const createAuthAccount = async (mid, pw, v = 0) => { const sec = getSecondaryAuth(); let uid; try { const c = await createUserWithEmailAndPassword(sec, authEmail(mid, v), authPw(pw)); uid = c.user.uid; } catch (e) { if (e && e.code === 'auth/email-already-in-use') { const c = await signInWithEmailAndPassword(sec, authEmail(mid, v), authPw(pw)); uid = c.user.uid; } else throw e; } try { await signOut(sec); } catch (e) {} return uid; };
const rawAppId = typeof __app_id !== 'undefined' ? __app_id : 'lba-portal-v13'; const appId = rawAppId.replace(/[\/.]/g, '_'); 

const ORG_LOGO_URL = "https://lh3.googleusercontent.com/d/1aYqARgJoEpHjqWJONprViSsEUAYHNqUL";
const APP_ICON_URL = "https://lh3.googleusercontent.com/d/1_MAy5RIPYHLuof-DoKcMPvN_dIM3fIwY";
const OFFICER_TITLES = ["President", "Vice President", "Secretary", "Assistant Secretary", "Treasurer", "Auditor", "Business Manager", "P.R.O.", "Public Relations Officer", "Overall Committee Head"];
const COMMITTEE_TITLES = ["Committee Head", "Committee Member"];
const PROGRAMS = ["CAKO", "CLOCA", "CLOHS", "HRA", "ITM/ITTM"];
const REG_PROGRAMS = [...PROGRAMS, "FACULTY"];
const POSITION_CATEGORIES = ["Member", "Officer", "Committee", "Execomm", "Alumni", "Org Adviser", "Blacklisted"];
const MONTHS = [{ value: 1, label: "January" }, { value: 2, label: "February" }, { value: 3, label: "March" }, { value: 4, label: "April" }, { value: 5, label: "May" }, { value: 6, label: "June" }, { value: 7, label: "July" }, { value: 8, label: "August" }, { value: 9, label: "September" }, { value: 10, label: "October" }, { value: 11, label: "November" }, { value: 12, label: "December" }];
const DEFAULT_MASTERCLASS_MODULES = [{ id: 1, title: "Basic Coffee Knowledge & History", short: "Basics" }, { id: 2, title: "Equipment Familiarization", short: "Equipment" }, { id: 3, title: "Manual Brewing", short: "Brewing" }, { id: 4, title: "Espresso Machine", short: "Espresso" }, { id: 5, title: "Signature Beverage (Advanced)", short: "Sig Bev" }];
const TASK_BOARD_URL = 'https://lba-task-board.vercel.app/';
const PORTALS = [
  { id: 'member', label: 'Member', short: 'Members', blurb: 'For general members of the association.' },
  { id: 'staff', label: 'Officer & Committee', short: 'Officers & Committees', blurb: 'For officers and committee members.' },
  { id: 'alumni', label: 'Alumni', short: 'Alumni', blurb: 'For LBA alumni.' },
];
const portalOf = (p) => { if (!p) return 'member'; if (p.role === 'superadmin') return 'staff'; const c = String(p.positionCategory || '').toUpperCase(); if (c === 'OFFICER' || c === 'COMMITTEE' || c === 'ORG ADVISER') return 'staff'; if (c === 'ALUMNI') return 'alumni'; if (c === 'EXECOMM') return 'execomm'; return 'member'; };
const loginTabOf = (p) => { const g = portalOf(p); return g === 'execomm' ? 'member' : g; };
const monthsSince = (iso) => { const t = iso ? new Date(iso).getTime() : NaN; return isNaN(t) ? Infinity : (Date.now() - t) / 2629800000; };
const engagementOf = (d) => { if (!d || !d.lastSeen) return 'New'; const m = monthsSince(d.lastSeen); return m < 12 ? 'Active' : m < 24 ? 'Dormant' : 'Inactive'; };
const ENG_CLASS = { Active: 'bg-green-100 text-green-700', New: 'bg-blue-100 text-blue-700', Dormant: 'bg-amber-100 text-amber-700', Inactive: 'bg-red-100 text-red-700' };
const makeVcf = (c) => { const esc = (v) => String(v || '').replace(/[\n,;]/g, ' '); const lines = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + esc(c.name), 'ORG:' + esc(c.currentCompany || (c.business && c.business.name) || ''), 'TITLE:' + esc(c.currentRole)]; if (c.phone) lines.push('TEL:' + esc(c.phone)); if (c.email) lines.push('EMAIL:' + esc(c.email)); const l = c.links || {}; ['linkedin', 'facebook', 'instagram', 'website'].forEach(k => { if (l[k]) lines.push('URL:' + esc(l[k])); }); lines.push('NOTE:LPU Baristas Association Alumni' + (c.gradYear ? ', Class of ' + c.gradYear : '')); lines.push('END:VCARD'); return lines.join('\r\n'); };
const linkHref = (u) => { const v = String(u || '').trim(); if (!v) return ''; return /^https?:\/\//i.test(v) ? v : 'https://' + v; };
const OPS_EVENT_TYPES = ['Training / Workshop', 'Internal Barista Competition', 'Inter-school / Industry Competition', 'Cupping / Sensory Session', "B'Cafe Operation / Pop-up Cafe", 'Coffee Expo / Trade Fair', 'Community Outreach', 'Joint Workshop with other organizations', 'Fundraising / Sales', 'General Assembly / Recognition Night', 'Member Engagement / Team Building', 'Other'];
const UN_SDGS = ['1 No Poverty', '2 Zero Hunger', '3 Good Health and Well-being', '4 Quality Education', '5 Gender Equality', '6 Clean Water and Sanitation', '7 Affordable and Clean Energy', '8 Decent Work and Economic Growth', '9 Industry, Innovation and Infrastructure', '10 Reduced Inequalities', '11 Sustainable Cities and Communities', '12 Responsible Consumption and Production', '13 Climate Action', '14 Life Below Water', '15 Life on Land', '16 Peace, Justice and Strong Institutions', '17 Partnerships for the Goals'];
const GIVE_WAYS = [
  { id: 'mentorship', label: 'Technical & industry mentorship', hint: 'Serve as a judge, coach, speaker or panel evaluator' },
  { id: 'governance', label: 'Operational & governance advising', hint: 'Review plans, audit SOPs or mentor the officers' },
  { id: 'inkind', label: 'Sponsorship & in-kind donation', hint: 'Equipment, beans, syrups, supplies or a brand sponsor' },
  { id: 'funds', label: 'Financial support (Alumni Seed Fund)', hint: 'A cash amount for this event or project' },
  { id: 'career', label: 'Career & internship pipeline', hint: 'OJT, internship, part-time or job referrals for members' },
];
const EMPTY_PLAN = { name: '', targetDate: '', venue: '', description: '', eventType: '', budget: '', sdgs: [], supportWanted: [], audience: '', participants: '', judges: 0, host: false, mentors: 0, equipment: '', status: 'published' };
const EMPTY_PLEDGE = { way: '', amount: '', item: '', role: 'Judge', careerType: 'Internship / OJT', details: '', message: '' };
const peso = (n) => '₱' + Number(n || 0).toLocaleString();
const ALUMNI_TIERS = ['General Alumni Member', 'Executive Alumni Fellow'];
const DEFAULT_ALUMNI_SECTIONS = [
  { id: 'quals', title: 'Membership Qualifications', intro: 'To keep the association strong while welcoming different levels of past involvement:', items: [
    'Academic standing: a bona fide graduate of Lyceum of the Philippines University - Manila (any college, though primarily CITHM).',
    'Prior organizational standing: an officially registered LBA member for at least two (2) consecutive semesters during your undergraduate stay.',
    'Good moral and disciplinary record: you left the organization in good standing, free from unresolved financial liabilities, unreturned organizational equipment, or major disciplinary infractions under the LBA Constitution and By-Laws.' ] },
  { id: 'tiers', title: 'Membership Tiers', intro: 'Optional tiers while the program is being finalized:', items: [
    'General Alumni Member: any graduated former member in good standing.',
    'Executive Alumni Fellow: former Executive Board Officers, Committee Heads, or Founding Members who completed at least one full academic year of leadership service.' ] },
  { id: 'benefits', title: 'Alumni Benefits', intro: 'Tangible professional, social and skill-based incentives:', items: [
    'Priority access and VIP invitations: complimentary or discounted passes to flagship events, open brewing competitions (e.g. KAPEstahan), cupping sessions and pop-up cafe runs (B\'Cafe).',
    'Industry and career network: access to a private alumni directory and job board connecting graduates in specialty cafes, hotels, roasteries and F&B management.',
    'Continued learning and calibration: free admission to advanced Masterclass modules, guest roaster workshops and sensory calibration sessions hosted on campus.',
    'Alumni spotlight and branding: features on LBA\'s official social media channels highlighting alumni-owned cafes, coffee carts or career milestones in hospitality.',
    'Advisory and judging credentials: official invitations and certificates of recognition when serving as competition judges, guest speakers or panel evaluators.' ] },
  { id: 'support', title: 'Ways to Give Back', intro: 'Low-friction ways to help without managing day-to-day student operations:', items: [
    'Technical and industry mentorship: judge internal throwdowns and brewing competitions, lead advanced Masterclass sessions, or coach student competitors.',
    'Operational and governance advising: review annual operational plans, audit SOPs and mentor incoming Executive Board officers during transitions.',
    'Sponsorships and in-kind donations: donate specialty coffee beans, brewing gear, syrups or consumables, or connect the org with brand sponsors and roasteries.',
    'Financial and endowment support: contribute to an Alumni Seed Fund for competition registration fees, equipment maintenance or member scholarship grants.',
    'Career and internship pipelines: refer current LBA members for OJT, internships, part-time barista shifts or entry-level hospitality roles.' ] },
  { id: 'reports', title: 'Reports You Can Expect', intro: 'Structured transparency so you can see the impact of your involvement:', items: [
    'Semester / annual accomplishment report: major events, training milestones, competition placements and membership growth.',
    'Audited financial and stewardship report: income vs. expenses each semester, plus a donor and sponsor utilization report for alumni cash, beans and equipment contributions.',
    'Equipment and asset inventory audit: condition and lifecycle of major brewing equipment (espresso machines, grinders, brewers).',
    'Leadership transition and officer directory: an annual roster of newly elected Executive Board officers and how to reach them.',
    'Impact and graduation tracker: data on graduating LBA seniors, including who needs internship or job referrals.' ] },
];
const BADGE_KINDS = [
  { id: 'always', label: 'Everyone (automatic)', hint: '' },
  { id: 'category', label: 'Position category (automatic)', hint: 'Member, Officer, Committee, Execomm or Alumni' },
  { id: 'years', label: 'Years in LBA (automatic)', hint: 'Number of school years since joining' },
  { id: 'volunteer', label: 'Volunteer shifts (automatic)', hint: 'Number of volunteer shifts joined' },
  { id: 'modules', label: 'Legacy Masterclass modules (automatic)', hint: 'Number of old Masterclass modules attended' },
  { id: 'master', label: 'Legacy Masterclass certification (automatic)', hint: '' },
  { id: 'manual', label: 'Awarded by an officer (manual)', hint: 'Give it with "Give Accolade" using the exact badge name' },
];
const DEFAULT_BADGES = [
  { id: 'member', name: 'Member', icon: '☕', desc: 'Join the LPU Baristas\' Association.', kind: 'always', value: '' },
  { id: 'officer', name: 'Officer', icon: '🛡️', desc: 'Serve as an officer of the association. Yours to keep after your term.', kind: 'category', value: 'Officer' },
  { id: 'committee', name: 'Committee', icon: '🎗️', desc: 'Serve in one of the committees. Yours to keep after your term.', kind: 'category', value: 'Committee' },
  { id: 'execomm', name: 'Execomm', icon: '💼', desc: 'Serve on the executive board. Yours to keep after your term.', kind: 'category', value: 'Execomm' },
  { id: 'alumni', name: 'Alumni', icon: '🎓', desc: 'Be recognised as an LBA alumnus.', kind: 'category', value: 'Alumni' },
  { id: 'veteran', name: 'Veteran', icon: '🏅', desc: 'Stay with LBA for one school year or more.', kind: 'years', value: 1 },
  { id: 'vol1', name: 'Volunteer', icon: '🤚', desc: 'Join your first volunteer shift at an event.', kind: 'volunteer', value: 1 },
  { id: 'vol4', name: 'Inter. Volunteer', icon: '🔥', desc: 'Join 4 volunteer shifts.', kind: 'volunteer', value: 4 },
  { id: 'vol9', name: 'Adv. Volunteer', icon: '🚀', desc: 'Join 9 volunteer shifts.', kind: 'volunteer', value: 9 },
  { id: 'vol15', name: 'Super Volunteer', icon: '👑', desc: 'Join 15 volunteer shifts.', kind: 'volunteer', value: 15 },
  { id: 'mc1', name: 'Masterclass Attendee', icon: '🌱', desc: 'Attended at least one of the old Masterclass modules.', kind: 'modules', value: 1 },
  { id: 'mcmaster', name: 'Certified Master Barista', icon: '🏆', desc: 'Completed the legacy Masterclass: Modules 1 and 2 plus two of Modules 3 to 5.', kind: 'master', value: '' },
];
const COMMITTEES_INFO = [
  { id: "Arts", title: "Arts & Creatives", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80", description: "The creative soul of LBA. We handle all visual assets, stage decorations, and artistic direction.", roles: ["Pubmats & Posters", "Merch Design", "Venue Styling"] },
  { id: "Events", title: "Events & Logistics", image: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80", description: "The backbone of operations. We plan flows, manage logistics, and ensure smooth gatherings.", roles: ["Program Flow", "Logistics", "Crowd Control"] },
  { id: "Marketing", title: "Marketing & PR", image: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80", description: "The voice of the association. Social media, public relations, photo & video documentation, and external partnerships.", roles: ["Social Media", "Photo & Video", "Copywriting", "Partnerships"] },
  { id: "Care", title: "Member\u2019s Care & Ethics", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80", description: "Looking after our members. We track member progress, issue ID laces, handle renewals, monitor member count and keep engagement high.", roles: ["Progress Tracking", "ID Lace Issuance", "Renewals", "Member Count", "Engagement"] }
];
const normCommittee = (c) => (c === 'Media' || c === 'PR') ? 'Marketing' : (c || '');
const committeeTitle = (id) => (COMMITTEES_INFO.find(c => c.id === id) || {}).title || id || '';
const EMAIL_RULE_MSG = "Please use your LPU network email (for example name@lpu.edu.ph) or a Gmail address (name@gmail.com).";
const isAllowedEmail = (v) => { const e = String(v || '').trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return false; const d = e.split('@')[1]; return d === 'gmail.com' || /(^|\.)lpu[a-z]*\.edu\.ph$/.test(d); };
const isValidStudentId = (v) => /^[0-9A-Za-z-]{5,20}$/.test(String(v || '').trim());
const EXEC_ROLES = [
  { position: "President", duties: [
    "Serve as the Chief Executive Officer of LBA and preside over all Executive Board meetings and General Assemblies.",
    "Represent LBA in all university assemblies, Student Affairs Office (SAO) briefings, CITHM council meetings, and external industry partnerships.",
    "Co-sign all official correspondence, financial requisition vouchers, activity proposals, and contracts, subject to the endorsement of the Faculty Adviser.",
    "Ensure strict enforcement of this Constitution, the LBA Master Manual, and LPU regulations." ] },
  { position: "Vice President", duties: [
    "Assume the duties and powers of the President in the event of the latter\u2019s temporary absence, incapacity, resignation, or removal.",
    "Directly supervise all Functional Committee Heads and Supplementary Officers.",
    "Chair the Member\u2019s Care & Ethics Committee and oversee internal officer discipline, demerit tracking, and performance evaluations." ] },
  { position: "Secretary", duties: [
    "Serve as official custodian of all physical and digital organizational records, minutes of meetings, membership rosters, and official correspondence.",
    "Manage the Three-Tier Archiving System (Physical Campus Locker, Cloud Repository, and SAO Annual Bid Book) in accordance with the Master Manual.",
    "Ensure the SAO Annual Bid Book is updated within seven (7) business days following every completed event." ] },
  { position: "Assistant Secretary", duties: [
    "Assist the Secretary in taking accurate minutes during Executive Board meetings and General Assemblies.",
    "Monitor and record member attendance and tardiness across all assemblies, workshops, and meetings.",
    "Assist in filing physical receipts, maintaining the Campus Locker inventory log, and uploading scanned documents to the Cloud Repository.",
    "Co-compile documentation for the SAO Annual Bid Book under the supervision of the Secretary." ] },
  { position: "Treasurer", duties: [
    "Serve as official custodian of all organizational funds, fee collections, bank/digital accounts, and petty cash boxes.",
    "Issue Official Receipts (ORs) for all funds received and maintain an accurate, real-time master ledger.",
    "Disburse funds strictly through approved Requisition Vouchers bearing dual signatures (Treasurer + Auditor + President/Adviser)." ] },
  { position: "Auditor", duties: [
    "Conduct independent monthly audits of all financial records, bank balances, petty cash boxes, and B\u2019Cafe inventory logs.",
    "Verify all pre-event budget proposals and audit all post-event liquidations and Official Receipts.",
    "Certify and co-sign all semesterly and annual financial statements prior to presentation to the General Assembly, Adviser, and SAO." ] },
  { position: "Public Relations Officer", duties: [
    "Direct LBA\u2019s branding, public relations, publicity campaigns, and official social media platforms.",
    "Supervise media documentation, graphic production, and external promotional communications." ] },
  { position: "Business Manager", duties: [
    "Solicit corporate sponsorships, brand partnerships, and external funding for LBA events and competitions, subject to Adviser and SAO approval.",
    "Manage approved income-generating projects, merchandise design, production, and sales tracking.",
    "Draft sponsorship packages, Memoranda of Agreement (MOAs), and external partnership proposals for review by the President and Adviser.",
    "Turn over all collected revenues and sales logs immediately to the Treasurer and Auditor for verification and receipting." ] },
  { position: "Overall Committee Head", duties: [
    "Act as the primary operational coordinator and direct link between the Vice President and all four (4) Functional Committee Heads.",
    "Synchronize task delegations, event timelines, and workforce allocation across Arts & Creatives, Events & Logistics, Marketing & PR, and Member\u2019s Care & Ethics.",
    "Conduct regular check-ins with Committee Heads to monitor deliverable progress, resolve cross-committee bottlenecks, and track attendance/tardiness compliance.",
    "Consolidate committee post-event evaluation reports and submit performance summaries to the Vice President." ] }
];
const EXEC_POSITIONS = EXEC_ROLES.map(r => r.position);
const slugOf = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'note';
const YEAR_CYCLE = [
  { id: 'start', title: 'Start of the term (new officers)', items: [
    'Read the Handover Notes for your position, then ask the outgoing officer anything that is unclear.',
    'Registry: set each new officer and committee member\'s position. Tag outgoing officers as Execomm and fill in who they guide and for how long.',
    'Terminal > Security: rotate the daily key and security keys so the old team no longer has them.',
    'Update the GCash number and payment settings if the treasurer changed.',
    'Standing & Sanctions: confirm the semester dates for the new term.',
    'Post a welcome in the Grind Report and update the Operations Plan for alumni support.' ] },
  { id: 'sem_start', title: 'Start of each semester', items: [
    'Set the semester dates (Standing & Sanctions > Semester dates).',
    'Open registration and turn on Renewal mode when renewals begin.',
    'Make sure orientation videos and the Training Academy are ready for new members.',
    'Create the required events, tick Attendance required, and mark officer and committee meetings as Internal meeting.' ] },
  { id: 'during', title: 'During the semester (weekly)', items: [
    'Verify GCash payments and record cash payments.',
    'Care and officers: clear the Excuse Requests queue within the 3-day window.',
    'Take attendance at every required event, and check the Attendance page after each one.',
    'Mid-semester: review members below 70% and remind them before they fall under 60%.',
    'Record any misconduct case in Standing & Sanctions with the incident report, notice to explain and minutes references.' ] },
  { id: 'sem_end', title: 'End of each semester', items: [
    'Review final attendance. Members below 60% need a Tier 2 case recorded.',
    'Decide pending sanction cases. Tier 1 cases clear on their own at the semester end.',
    'Admin Desk > Close Semester: download a backup, then close the semester to save attendance and start the next one.',
    'Award badges, check the inventory count and send the financial report to the adviser.',
    'Renewal: remind members with expiring membership.' ] },
  { id: 'end', title: 'End of the term (outgoing officers)', items: [
    'Write or update your Handover Notes: duties, files and links, deadlines, ongoing work, lessons and contacts.',
    'Introduce your successor to the people they will work with.',
    'Hand over passwords and accounts through the adviser, never through the Hub or group chats.',
    'You become Execomm and guide your successor for one year.' ] },
];
const EXEC_QUESTIONS = [
  "Describe a time you led a team or project through a real challenge. What was the situation, what did you do, and what was the result?",
  "Tell us about a disagreement with a teammate or fellow officer. How did you handle it, and what happened afterwards?",
  "Share a time you made a mistake or missed a deadline in a group. What did you do to fix it, and what did you learn?",
  "A member who used to be active has stopped showing up. What would you do to bring them back?",
  "Describe a time you had to make an unpopular decision for the good of the group. How did you communicate it?"
];
const EMPTY_OFFICER_FORM = { role: '', intro: '', whyFit: '', resumeLink: '', plan: '', answers: ['', '', '', '', ''] };
// Newest-first ordering that also works for a post that is still being saved (createdAt not set yet) and for old posts without createdAt.
const postTime = (x) => { if (x && x.createdAt && x.createdAt.toMillis) return x.createdAt.toMillis(); if (x && x.createdAt) { const t = new Date(x.createdAt).getTime(); if (!isNaN(t)) return t; } if (x && x.date) { const t = new Date(x.date).getTime(); if (!isNaN(t)) return t; } return Date.now(); };
const isRecentPost = (x) => Date.now() - postTime(x) < 3 * 24 * 60 * 60 * 1000;
const cleanRef = (v) => String(v || '').replace(/\D/g, '');
const PENDING_MSG = "Your GCash payment is still waiting for an officer to confirm it. This unlocks as soon as it is confirmed.";
const isRefUsed = async (ref) => { try { const r = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'payrefs', String(ref))); return r.exists(); } catch (e) { return false; } };
const EMPTY_ITEM = { name: '', category: '', quantity: '0', unit: 'pcs', reorderLevel: '5', notes: '' };
const MANUAL_SECTIONS = [
  { title: "Excuse requests and your standing", level: 'all', items: [
    "Attendance is checked every semester and you need at least 60%. This applies to everyone, including officers and committee members, who also have internal meetings.",
    "My attendance this semester on your Dashboard shows your percentage against the 60% line, your present, absent and excused counts, and each event. Check it after every event.",
    "Brewy is the little 3D barista in the corner. She follows your cursor, blinks, waves, and shows different moods: happy, excited, sleepy at night, surprised, worried when you have a reminder, in love, or winking. Tap him and he hops. She swaps the coffee cup for the season on her own: a parol during the ber months (September to November), a gift for Christmas (1 to 25 December), a party popper for New Year (26 December to 6 January), a heart balloon on 13 to 15 February, a wrench on Labor Day (1 May), a Philippine flag on Independence Day (10 to 12 June), National Heroes Day, Bonifacio Day and Rizal Day, a pumpkin pail for Halloween (28 to 31 October), and a birthday cupcake on your birthday. Each holiday also brings a greeting in her bubble. Movement stops automatically if your device is set to reduce motion.",
    "Brewy reminds you to register for upcoming events, to file an excuse request before an event you cannot attend, and to file one within 3 days if you missed a required event.",
    "If you cannot attend, open Get Involved > Excuse Request. Pick the event, explain why and add a proof link if you have one. File before the event or within 3 days after it.",
    "Member's Care reviews your request first. Then an officer co-signs it. Only after both do the absence stop counting against you.",
    "Your Dashboard shows your standing: Good Standing, Warning, Probation, Under investigation or Blacklisted. Probation and above stop you from volunteering and from applying for committee, officer or alumni places.",
    "If a case is counted against you, you can appeal to the Faculty Adviser within 7 days. The case shows the date until which you can appeal.",
  ] },
  { title: "Standing & Sanctions (officers and Member's Care)", level: 'staff', items: [
    "Case deadlines: every open case shows its next step and due date. By default the Notice to Explain is due 3 days after the case is recorded, the decision 7 days after the Notice, the appeal window is 7 days after the decision, and the adviser rules on an appeal within 7 days. Change these numbers on the Standing & Sanctions page to match your By-Laws. Late cases turn red, show in Past deadline, and appear in Needs Attention and in Brewy's reminders. A member who is Blacklisted (or whose standing reaches Blacklisted) is locked out of the Hub: after signing in they see only their standing, the case and a Sign out button, and the digital ID shows Blacklisted instead of Active.",
    "Open Member's Care Desk > Standing & Sanctions. Record a case with the member, tier, offense, date and what happened. Add the incident report number, the misconduct case number, the Notice to Explain reference and the minutes reference.",
    "A case is not counted until you use Decide. Counting needs the Notice to Explain reference and date. Tier 2 and Tier 3 also need the minutes reference where the deliberation is recorded. Only officers can decide.",
    "Tier 1 stops counting when the semester ends. Tier 2 stops after one year and puts the member on probation until the end of the semester. Tier 3 does not clear and needs the Executive Board with the adviser to lift. A Tier 3 report shows the member as Under investigation straight away.",
    "Three Tier 1 cases in a semester, or one Tier 2, mean probation. Two Tier 2 cases in a year, or one Tier 3, reach the blacklist threshold. Set the position to Blacklisted in the Registry after the Executive Board confirms.",
    "Excuse Requests: Member's Care approves first, then a different officer co-signs. Set the semester dates on the Standing & Sanctions page. In Attendance, use Record a sanction for members who are below 60%. Mark an event as an Internal meeting when creating it so only officers and committee are counted.",
  ] },
  { title: "Signing up and logging in", level: 'all', items: [
    "The login page has three tabs: Members, Officers & Committees, and Alumni. Pick the tab that matches your account. Execomm (former officers who guide the next officers for one year) log in on the Members tab like everyone else. Once you are tagged as Execomm, a Guide Desk appears in your menu. Execomm is an honorary position and is not an alumni membership.",
    "New members: on the Members tab tap Not Yet Registered? Brew With Us! (shown only while registration is open). Fill in your name, LPU Student ID number, email (your LPU network email or a Gmail address both work), program (faculty and advisers choose Faculty / Adviser, which needs no program.. The registration fee is waived by the Payment Bypass key as for any exempt member. Afterwards the super admin tags them Org Adviser (Faculty Adviser) in the Registry: renewal then never applies, as for Alumni, they are not tracked for attendance or sanction standing, and they get an officer-level view with an Adviser Overview of every report), birthday and a password.",
    "When you finish, the Hub gives you a Member ID that looks like LBA2627-10001. Write it down: you log in with the Member ID and your password, not with your email or your LPU Student ID.",
    "Officers and committee members: use the Officers & Committees tab. Only active officers and committee members can log in there. New officers register with the Leader Key an officer gives them.",
    "Forgot your password or Member ID? Tap the help link on the login page and message any officer through Messenger."
  ] },
  { title: "Your dashboard and account", level: 'all', items: [
    "The Dashboard shows your membership status, Member ID, achievements and volunteer shifts.",
    "Open Settings (your profile) to update your name, nickname, email, Student ID, photo link and birthday. Your photo appears on your digital ID; until you add a photo link, a friendly capybara stands in. Emails must be an LPU network address or Gmail.",
    "Settings also shows whether your ID lace has been issued yet."
  ] },
  { title: "Orientation videos", level: 'all', items: [
    "When videos are required you will see them the first time you open the Hub: a short introduction to LBA and the app, then a membership orientation about roles, responsibilities, infractions and misconduct, and opportunities.",
    "Watch each video to the end (YouTube videos need at least 90% watched; skipping ahead does not count), tick the boxes, and for the orientation type your full name to confirm that you understood.",
    "You can rewatch both videos any time from Orientation Videos in the menu."
  ] },
  { title: "Renewing your membership", level: 'all', items: [
    "When Renewal Season is open and your membership shows Expired, a Renew option appears on your dashboard.",
    "Pay by GCash and enter the 13-digit reference number, the name of the GCash sender and the date you paid, or pay in cash to an officer, who gives you the Daily Cash Key to type in.",
    "GCash payments are checked by an officer against the GCash records. Until it is confirmed your access is limited (you can browse, but cannot join events, vote, post or apply). If a payment is rejected you will see the reason and can try again.",
    "Officers, committee members, execomm, alumni and advisers do not pay renewal fees."
  ] },
  { title: "Events, volunteering and attendance", level: 'all', items: [
    "Check in with a code: at some events an officer shows a 6-character code. Open Events, find the Check in box at the top, type the code and press Check in. You are marked present right away. The box only appears on the day of the event, and the code works only while the officer keeps check-in open. Training Academy sessions are still recorded by an officer.",
    "Passwords need at least 8 characters. If an officer resets your password you will be asked to choose a new one before you can use the Hub.",
    "What's Brewing? lists upcoming events. Some events run on several dates and times.",
    "If an event needs volunteers, tap a shift to sign up. You can leave a shift before it starts.",
    "Attendance is checked by officers on the event day. Past events stay in the list for reference."
  ] },
  { title: "Training Academy, Barista Diaries and the Brew Crew", level: 'all', items: [
    "The Barista Training Academy is coming soon. Your past Masterclass attendance is kept safe for when it opens.",
    "Barista Diaries is the photo journal of the organisation. Brew Crew shows the current officers and committees.",
    "Legacy Story tells the history of LBA."
  ] },
  { title: "Join the Team (committees and executive board)", level: 'all', items: [
    "Committees: choose Arts & Creatives, Events & Logistics, Marketing & PR or Member\u2019s Care & Ethics and tap Apply Now.",
    "Executive Board: read the Executive Board Positions list for each role\u2019s responsibilities, choose a position, paste a link to your resume, write a short self-introduction, explain why you fit, and answer the leadership questions.",
    "You can have one application in progress at a time. Your status shows on the same page: Pending, For Interview, Accepted or Closed. Watch your email for interview details.",
    "Your membership must be active to apply."
  ] },
  { title: "Announcements, polls and suggestions", level: 'all', items: [
    "Grind Report holds announcements. Member's Corner has polls and a suggestion box for ideas and concerns."
  ] },
  { title: "Birthdays (officers and Member's Care)", level: 'officer', items: [
    "Open Birthdays for a month calendar. Tap a day to see who is celebrating, use the arrows to change month, and check Coming up for the next 30 days.",
    "A dot shows on the menu on the day someone has a birthday. Birthdays come from the date members entered when they signed up."
  ] },
  { title: "Registry (officers)", level: 'officer', items: [
    "Execomm: change the position category to Execomm to tag a former officer. The Hub sets a one-year guide period from today. For people who already finished serving before the Hub started, open the pencil (Edit Member Details) on their row and enter the position guided and the guide start and end dates. If the end date has passed, their Guide Desk shows the guide year as completed.",
    "Search by name, Member ID, Student ID or email. Use the filter to see active, inactive, officers, committee members, ID laces issued or ID laces pending.",
    "CSV exports the whole registry (including Student ID and ID lace status). Email opens a message to the members you ticked.",
    "ID Lace: tap the Pending/Issued button on a member to record that their lace was handed over. If your Inventory has an item called ID Lace, its stock goes down by one automatically (and back up if you undo).",
    "Only a System Admin can change a member's category, title, committee or status. Changing someone back to Member automatically sets their title to Member."
  ] },
  { title: "Verifying payments (officers)", level: 'officer', items: [
    "Open Payments. Each waiting payment shows the reference number, amount, sender name and date. Find the same reference in the GCash app under Transactions.",
    "Tap Confirm if it matches: the member gets full access and your name is recorded. Tap Reject if it is not found and give a reason; the member can then pay again.",
    "Reference numbers that were already used by someone else are blocked automatically. Any officer can verify, and payments waiting 7 days or more are flagged in red."
  ] },
  { title: "Inventory (officers)", level: 'officer', items: [
    "Open Inventory and tap Add Item. Give it a name, category, current quantity, unit and a reorder level.",
    "Use the minus and plus buttons for quick changes, or Adjust to enter an amount and a reason (for example Received from supplier). Every change is saved in the item's history.",
    "Items at or below their reorder level are flagged Low Stock and counted at the top of the page.",
    "To track ID laces, add an item named ID Lace with the number you have on hand."
  ] },
  { title: "Terminal (System Admins)", level: 'admin', items: [
    "Daily Cash Key: the code members need when paying cash. The Hub makes a new random key by itself each day, the first time an officer opens it. You can still rotate it by hand and the new key works immediately. If a key is ever missing, the Hub creates one for you.",
    "Security Vault: the leader keys for officers, committee heads and committee members. Rotate them after every recruitment. There are no built-in keys any more: a key that has not been created cannot be used to sign up, and the Hub creates any missing key when an officer logs in.",
    "Applications: review applications from Join the Team. Use the mail icon to invite for interview, the check to accept (the member's role updates automatically) and the X to decline. Your email app opens with a ready message.",
    "Importing members: Registry > Import accepts a CSV with a Name column; Email, Program, Category, Title, Committee, Status, Joined, Student ID and ID Lace are optional. Rows whose Member ID already exists are skipped.",
    "System controls: maintenance mode, open/close registration, renewal season and payment methods.",
    "Reset password: the member gets a temporary password and must choose their own the next time they log in; they cannot use the Hub until they do.",
    "Fix Member ID (Registry): moves the member's attendance, excuse requests, sanction cases and applications to the new ID along with the record. The member then needs a password reset. The old Sanitize Database button has been removed because it could damage every record."
  ] },
  { title: "Badges and App Feedback", level: 'all', items: [
    "Badges shows every badge, what it is for, and how close you are to earning it. Some are earned automatically (for example by attending events or volunteering) and some are given by an officer.",
    "Badges for a committee you served on stay with you even after your term ends.",
    "App Feedback (under Community) lets you rate the Hub and send suggestions or report a problem. Officers read every entry and mark it reviewed, planned or done."
  ] },
  { title: "Overview page (officers and committees)", level: 'staff', items: [
    "Officers and committee members open on the Overview page. It comes first in the menu, ahead of My Dashboard.",
    "Advisers see an Adviser Overview: the same Summary of Reports plus open sanction cases, excuse requests and average attendance, and no Needs Attention list. Summary of Reports shows the numbers at a glance: members and how many are active, expired members, paid members (GCash and cash), open applications, upcoming events and low-stock items. Tap a tile to open that page.",
    "Needs Your Attention lists what is waiting: GCash payments to verify, alumni applications, alumni pledges, committee applications, new app feedback, birthdays today and low stock. When it says All clear, nothing is waiting.",
    "Officers see all the tiles. The Care committee sees the member and inventory tiles. Other committee members see events and announcements.",
    "The LBA Task Board link (in the menu and on the Overview page) opens the team's task manager in a new tab."
  ] },
  { title: "Attendance and Badges Tracker (officers and Member's Care)", level: 'officer', items: [
    "Open Attendance to see each member's attendance across events and filter who is missing. Attendance is monitored by Member's Care. Two consecutive unexcused absences, or below 70% at mid-semester, call for a Written Advisory Notice (Tier 1). Three unexcused absences, or below 60% at the end of the semester, mean probation (Tier 2). The panel interview is no longer used.",
    "Badges Tracker shows what badges each member has earned and what they are still working on. Use Give Accolade for badges that are awarded by an officer."
  ] },
  { title: "Alumni corner (alumni)", level: 'alumni', items: [
    "Who can join: graduates of LPU Manila who were LBA members for at least two consecutive semesters and left in good standing.",
    "To apply, open the Alumni tab on the login page and tap Graduated? Apply for Alumni Membership. Fill in the form and choose a password. You get a Member ID right away, but you can log in only after an officer approves your application.",
    "Support an Event is the alumni program: it lists the events and projects that need help, and you choose how to give back.",
    "Alumni Board is for alumni only. Post an invitation to fellow alumni (a reunion, coffee night, networking) and tap I'm interested on invitations you want to join. Members cannot see it. You can remove your own posts.",
    "Alumni Directory lists alumni. Tap anyone to open their digital business card, then use Save contact or Copy details.",
    "My card: in Settings (your profile), fill in the Alumni Career & Business Card section with your headline, current job, work history, business, competitions and links. Tick the box only if you want your email and phone shown on your card. Only alumni, committee members and officers can see the directory.",
    "Support an Event lists the events and projects the officers have planned. Tap Pledge support, choose how you want to help, and write in detail what you offer: financial support (the amount), an in-kind donation (the equipment or product), mentorship (as a judge, coach or speaker), operational and governance advising, or a career and internship pipeline. Your pledges appear under My pledges, and you can withdraw one until an officer responds.",
    "If you have not logged in for a long time you are marked Dormant or Inactive in the officers' list and may be hidden from the directory. Logging in again makes you Active."
  ] },
  { title: "Operations Plan (officers)", level: 'officer', items: [
    "Open Operations Plan and tap New event / project. Enter the name, target date, venue, description and event type (choose from the list), the budget proposal, the UN Sustainable Development Goals it supports, the target audience and expected number, and what it needs: judges, mentors or coaches, a host and equipment.",
    "Tick the kinds of alumni or sponsor support you want (mentorship, advising, in-kind donations, financial support, career pipeline). Alumni see these tags when they choose how to help.",
    "Visibility: Draft is seen by officers only, Published lets alumni see it and pledge, Closed stops new pledges. Use Edit, Unpublish, Close pledges or Delete on each plan.",
    "Open a plan to see its pledges and the total cash pledged. Accept or Decline each pledge, and mark it Fulfilled once the support has been received. Contact the alumnus directly to arrange the details.",
    "When cash or equipment arrives from an alumnus, tap Mark received + issue receipt on the accepted pledge. Confirm the amount or item, the date, the mode of payment and reference number, then issue. The Acknowledgement Receipt (AR) opens ready to print or save as PDF: give a copy to the alumnus and keep one on file. The alumnus can also open it under My pledges.",
    "Anything marked received without a receipt shows a red Receipt needed tag, a dot on the Operations Plan menu and a line in Needs Your Attention. Mentorship, advising and career pledges do not need a receipt; mark those Fulfilled.",
    "For equipment, also add the item to Inventory so it is tracked. Hand donated cash to the Treasurer."
  ] },
  { title: "Handover & Year Cycle (officers and committees)", level: 'staff', items: [
    "Open Team Toolkit > Handover & Year Cycle. Handover notes keep one page per position: duties, files and links, recurring deadlines, ongoing work, lessons and contacts. Write yours while you hold the role. Never put passwords there.",
    "The Year cycle checklist lists what to do at the start of the term, each semester, weekly, at the end of each semester and when you hand over. Your ticks are saved on your own device.",
    "Overview reminds you when your position has no handover notes yet, when members fall below 60% attendance, and when someone reached the blacklist threshold and the Registry position still needs updating." ] },
  { title: "Event safety, cancelling and backups (officers and committees)", level: 'staff', items: [
    "Editing an event keeps who registered, who attended and who was excused. Changing the date or the attendance required setting of an event that has already happened asks you to confirm, because it changes every member's percentage.",
    "Delete on an event with no registrations or attendance removes it. If it already has records, the Hub cancels it instead: it is hidden from members, left out of attendance and Brewy reminders, and kept in history. Open Events > Cancelled events and press Restore to bring it back.",
    "Only officers and committees can change events. Members can only register themselves or sign up for a shift.",
    "Super admin: Reports Center > Full backup downloads one file with all records. Do it once a month and keep it in the LBA Drive. Needs Your Attention reminds you when a month has passed.",
    "If a save does not work you now see a message (for example no permission or no connection) instead of nothing happening. Screenshot it and send it to the super admin." ] },
  { title: "Reports Center and downloads (officers and committees)", level: 'staff', items: [
    "Open Team Toolkit > Reports Center to download reports as CSV files. Each person sees only the reports their role allows: committee members see events, the alumni directory and handover notes; Member's Care and officers also see attendance, excuses, sanctions, standing, badges, birthdays and inventory; officers also see the registry, payments, operations plans, pledges, Alumni Board posts and feedback; the super admin also sees applications and the activity log.",
    "The same Download CSV button sits at the top of each section (Events, Attendance, Excuse Requests, Standing & Sanctions, Badges Tracker, Birthdays, Payments, Operations Plan, Alumni Directory, Handover, App Feedback, Registry, Inventory), so you can download what you are looking at.",
    "Files open in Excel or Google Sheets, with Filipino names shown correctly. A report with no rows asks you before it downloads an empty file.",
    "Reports hold personal information. Save them only in the LBA Drive, share them only with officers who need them, and delete personal copies when the task is done." ] },
  { title: "Phone alerts", level: 'all', items: [
    "Open Settings > Phone alerts and press Turn on alerts. Allow notifications when your phone asks. After that, the Hub can alert you even when it is closed: new announcements and events, event reminders, and election filing and voting.",
    "On iPhone: open the Hub in Safari, tap Share, then Add to Home Screen. Open the Hub from your Home Screen icon, then turn on alerts in Settings. Alerts do not work in a normal Safari tab on iPhone.",
    "You can choose which kinds of alerts you get, send yourself a test, or turn alerts off for one phone at any time. If you use the Hub on two phones, turn alerts on in each one.",
    "Officers and committees also get a morning and an evening alert (8 AM and 8 PM) to check the Hub, with counts of payments, excuse requests and late cases waiting.",
    "Officers can send a phone alert themselves from Settings > Phone alerts. System Admins: the one-time setup is in the same card (web key) and in the Phone Alerts setup guide." ] },
  { title: "Close Semester (officers)", level: 'officer', items: [
    "Open Admin Desk > Close Semester at the end of each semester. The page checks that no sanction cases or excuse requests are waiting, and that a backup was downloaded in the last 24 hours (a System Admin does this in Reports Center).",
    "Closing saves every member's attendance for the semester as a permanent record you can download later under Closed semesters, then moves the Hub to the next semester dates. Check the next dates before you close.",
    "You can also tick the box to record a Tier 2 case for every member under 60%. These cases still need a Notice to Explain and a decision before they count. Tier 1 cases stop counting by themselves at the semester end.",
    "A semester can be closed only once. Closing does not delete events, members or cases." ] },
  { title: "Elections (all members)", level: 'all', items: [
    "Open Get Involved > Elections. When an officer opens candidacy filing you can file for a position with a short platform. Officers review every candidacy before it appears on the ballot.",
    "When voting opens, choose a candidate for each position (or leave it empty to abstain) and press Submit my ballot. You can vote only once and cannot change it. Your ballot has no name on it: officers can see that you voted, not how you voted.",
    "Alumni, expired members and blacklisted members cannot vote. Results appear here once an officer closes voting and counts the ballots. An officer who is a candidate cannot count the votes.",
    "Officers: create an election, add positions (one per line, add | 3 for three seats), open filing, approve candidates, open voting with a closing time, then press Close voting and count. The Hub does not change anyone's position by itself. Update the Registry once winners are proclaimed." ] },
  { title: "Alumni Desk (officers)", level: 'officer', items: [
    "Pending applications: check each applicant against your old membership records (semesters as a member, good standing), then Approve or Decline. A decline can include a reason that the applicant sees.",
    "Alumni tiers: set each alumnus to General Alumni Member or Executive Alumni Fellow.",
    "Sync directory from registry adds existing Alumni accounts to the directory. Run it once, and again after adding accounts by hand. Execomm accounts are not alumni and are not listed.",
    "Alumni engagement shows who is Active (logged in within 12 months), Dormant (12 to 24 months) or Inactive (over 24). Archive hides someone from the directory, Restore brings them back, and the copy button gathers the emails of dormant and inactive alumni for a check-in message.",
    "Alumni Board: officers can read and remove any alumni invitation. Members cannot see the board."
  ] },
  { title: "If something looks wrong", level: 'all', items: [
    "Refresh the page first. If a page shows a red error box, send a screenshot of it to lbaofficial.pr@gmail.com.",
    "Questions about membership, ID laces or renewals go to the Member’s Care & Ethics Committee or any officer."
  ] }
];
const parseVideo = (url) => {
  const u = String(url || '').trim(); if (!u) return null; let m;
  m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/); if (m) return { kind: 'youtube', id: m[1] };
  m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/); if (m) return { kind: 'iframe', src: `https://drive.google.com/file/d/${m[1]}/preview` };
  if (/facebook\.com|fb\.watch/i.test(u)) return { kind: 'iframe', src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false` };
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(u)) return { kind: 'file', src: u };
  if (/^https:\/\//i.test(u)) return { kind: 'iframe', src: u };
  return null;
};
const loadYT = () => new Promise((resolve) => {
  if (window.YT && window.YT.Player) return resolve(window.YT);
  const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (prev) prev(); resolve(window.YT); };
  if (!document.getElementById('yt-iframe-api')) { const t = document.createElement('script'); t.id = 'yt-iframe-api'; t.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(t); }
});
// Plays a video. When gated, it reports back (onUnlocked) only after the member has really watched it:
// YouTube = at least 90% of the video played (skipping ahead does not count); video files = played to the end without seeking ahead;
// other embeds (Google Drive, Facebook) cannot be tracked, so they unlock after the minimum watch time set by the admin.
const VideoPlayer = ({ url, minSeconds = 60, gated = false, onUnlocked }) => {
  const info = useMemo(() => parseVideo(url), [url]);
  const hostRef = useRef(null); const doneRef = useRef(false); const maxRef = useRef(0);
  const [pct, setPct] = useState(0); const [done, setDone] = useState(false); const [mode, setMode] = useState('yt'); const [left, setLeft] = useState(Number(minSeconds) || 60);
  const unlock = () => { if (doneRef.current) return; doneRef.current = true; setDone(true); if (onUnlocked) onUnlocked(); };
  useEffect(() => {
    if (!gated || !info || info.kind !== 'youtube' || mode !== 'yt') return;
    let player = null, timer = null, cancelled = false, played = 0, last = null;
    const fallback = setTimeout(() => { if (!cancelled && !player) setMode('timer'); }, 10000);
    loadYT().then((YT) => {
      if (cancelled || !hostRef.current) return;
      const el = document.createElement('div'); hostRef.current.appendChild(el);
      player = new YT.Player(el, { videoId: info.id, width: '100%', height: '100%', playerVars: { rel: 0, modestbranding: 1, playsinline: 1 }, events: { onReady: () => clearTimeout(fallback) } });
      timer = setInterval(() => { try {
        if (!player || !player.getPlayerState) return;
        const st = player.getPlayerState(); const cur = player.getCurrentTime(); const dur = player.getDuration();
        if (st === 1 && last != null) { const d = cur - last; const rate = player.getPlaybackRate ? player.getPlaybackRate() : 1; if (d > 0 && d <= 2.5 * rate) played += d; }
        last = cur;
        if (dur > 0) { setPct(Math.min(100, Math.round(played / dur * 100))); if (played >= 0.9 * dur) unlock(); }
      } catch (e) {} }, 1000);
    });
    return () => { cancelled = true; clearTimeout(fallback); if (timer) clearInterval(timer); try { if (player && player.destroy) player.destroy(); } catch (e) {} if (hostRef.current) hostRef.current.innerHTML = ''; };
  }, [gated, info, mode]);
  useEffect(() => {
    if (!gated || !info) return;
    if (!(info.kind === 'iframe' || (info.kind === 'youtube' && mode === 'timer'))) return;
    const t = setInterval(() => setLeft((l) => { if (l <= 1) { clearInterval(t); unlock(); return 0; } return l - 1; }), 1000);
    return () => clearInterval(t);
  }, [gated, info, mode]);
  if (!info) return <p className="text-xs font-bold text-red-600">The video link is missing or not valid.</p>;
  const frame = "aspect-video w-full rounded-xl overflow-hidden bg-black";
  let body;
  if (info.kind === 'youtube' && gated && mode === 'yt') body = <div ref={hostRef} className={frame}></div>;
  else if (info.kind === 'youtube') body = <iframe className={frame} src={`https://www.youtube.com/embed/${info.id}?rel=0`} title="Video" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen></iframe>;
  else if (info.kind === 'file') body = <video className={frame} src={info.src} controls playsInline controlsList="nodownload" onTimeUpdate={(e) => { const v = e.currentTarget; if (v.currentTime > maxRef.current + 1.5) v.currentTime = maxRef.current; else maxRef.current = Math.max(maxRef.current, v.currentTime); if (gated && v.duration) setPct(Math.min(100, Math.round(maxRef.current / v.duration * 100))); }} onEnded={() => { if (gated) unlock(); }}></video>;
  else body = <iframe className={frame} src={info.src} title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen></iframe>;
  return (<div>{body}{gated && (<p className={`text-[11px] font-black uppercase mt-2 ${done ? 'text-green-600' : 'text-gray-500'}`}>{done ? 'Video completed ✓' : ((info.kind === 'iframe' || mode === 'timer') ? `You can continue in ${left}s` : `Watched ${pct}% · watch at least 90% to continue`)}</p>)}</div>);
};
const VideoGate = ({ cfg, profile, step, stepNo, stepTotal, onAck, canSkip, onSkip }) => {
  const v = (cfg && cfg[step]) || {}; const [ready, setReady] = useState(false); const [checks, setChecks] = useState([false, false, false, false]); const [name, setName] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { setReady(false); setChecks([false, false, false, false]); setName(''); setBusy(false); }, [step]);
  const items = step === 'intro' ? ['I have watched the introduction video.'] : ['I understand the roles and responsibilities of members and officers.', 'I understand what counts as an infraction or misconduct, and the consequences.', 'I know the opportunities available to me in LBA.', 'I agree to follow the LBA rules and Master Manual.'];
  const allChecked = items.every((_, i) => checks[i]); const nameOk = step === 'intro' || name.trim().length >= 5;
  return (
    <div className="fixed inset-0 z-[300] overflow-y-auto bg-[#FFF8E7] text-[#3E2723]">
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">
        <div><p className="text-[10px] font-black uppercase text-amber-600 tracking-widest">Step {stepNo} of {stepTotal} · Required before you enter the Hub</p><h2 className="font-serif text-3xl font-black uppercase mt-1">{v.title || (step === 'intro' ? 'Welcome to the Kaperata Hub' : 'Membership Orientation')}</h2><p className="text-xs font-bold text-gray-600 mt-2">{step === 'intro' ? 'A short video about LBA, this app and what you can do as a member.' : 'This video covers roles, responsibilities, infractions and misconduct, and the opportunities in LBA.'} Hi {String(profile.name || '').split(' ')[0]}, please watch it fully.</p></div>
        <VideoPlayer key={step + (v.url || '')} url={v.url} minSeconds={v.minSeconds} gated onUnlocked={() => setReady(true)} />
        <div className={`space-y-3 ${ready ? '' : 'opacity-40 pointer-events-none'}`}>
          {items.map((t, i) => (<label key={i} className="flex items-start gap-3 text-xs font-bold cursor-pointer"><input type="checkbox" className="mt-0.5 w-4 h-4" checked={!!checks[i]} onChange={(e) => setChecks(checks.map((c, k) => k === i ? e.target.checked : c))} /><span>{t}</span></label>))}
          {step === 'orientation' && (<div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Type your full name to confirm</label><input type="text" className="w-full p-3 border border-amber-200 rounded-xl text-sm font-bold uppercase bg-white" value={name} onChange={(e) => setName(e.target.value)} placeholder="YOUR FULL NAME" /></div>)}
          <button disabled={!ready || !allChecked || !nameOk || busy} onClick={async () => { setBusy(true); await onAck(step, step === 'orientation' ? { signedName: name.trim() } : {}); setBusy(false); }} className="w-full py-4 rounded-xl font-black uppercase text-xs bg-[#3E2723] text-[#FDB813] disabled:opacity-40">{busy ? 'Saving...' : (step === 'intro' && stepTotal > stepNo ? 'I understand · Next video' : 'I have watched and understood · Continue')}</button>
        </div>
        {!ready && <p className="text-[10px] font-bold text-gray-400 uppercase">The confirmation unlocks when the video is done.</p>}
        {canSkip && <button onClick={onSkip} className="text-[10px] font-black uppercase text-gray-400 underline">Admin: skip for now</button>}
        <p className="text-[10px] text-gray-400 font-bold">Video not playing? Contact an officer at lbaofficial.pr@gmail.com.</p>
      </div>
    </div>);
};
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error('Page error:', error); }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null }); }
  render() {
    if (this.state.error) return (<div className="bg-red-50 border-2 border-red-200 rounded-[32px] p-8 text-red-900 max-w-2xl mx-auto mt-10"><h3 className="font-black uppercase text-lg mb-2">This page hit a problem</h3><p className="text-xs font-bold mb-4">Please refresh. If it keeps happening, send a screenshot of this box to lbaofficial.pr@gmail.com.</p><pre className="text-[10px] whitespace-pre-wrap bg-white/70 p-3 rounded-xl border border-red-100">{String((this.state.error && this.state.error.message) || this.state.error)}</pre></div>);
    return this.props.children;
  }
}
const gmailUrl = ({ to = '', bcc = '', subject = '', body = '' }) => 'https://mail.google.com/mail/?view=cm&fs=1' + (to ? '&to=' + encodeURIComponent(to) : '') + (bcc ? '&bcc=' + encodeURIComponent(bcc) : '') + (subject ? '&su=' + encodeURIComponent(subject) : '') + (body ? '&body=' + encodeURIComponent(body) : '');
const openGmail = (opts) => { const url = gmailUrl(opts); const w = window.open(url, '_blank', 'noopener'); if (!w) window.location.href = url; };
const SOCIAL_LINKS = { facebook: "https://fb.com/lpubaristas.official", instagram: "https://instagram.com/lpubaristas.official", tiktok: "https://tiktok.com/@lpubaristas.official", email: "lbaofficial.pr@gmail.com", pr_email: "lbaofficial.pr@gmail.com" };

const getDirectLink = (url) => { if (!url || typeof url !== 'string') return ""; if (url.includes('drive.google.com')) { const idMatch = url.match(/[-\w]{25,}/); if (idMatch) return `https://lh3.googleusercontent.com/d/${idMatch[0]}`; } return url; };
const CAPY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#CDE8C4"/><circle cx="30" cy="40" r="7.5" fill="#8d5b32"/><circle cx="90" cy="40" r="7.5" fill="#8d5b32"/><circle cx="30" cy="40" r="3.6" fill="#d39a74"/><circle cx="90" cy="40" r="3.6" fill="#d39a74"/><path d="M26 54c0-14 12-22 34-22s34 8 34 22v34c0 14-10 22-34 22S26 102 26 88z" fill="#b07a48"/><path d="M34 70c0-7 9-11 26-11s26 4 26 11v20c0 10-8 16-26 16s-26-6-26-16z" fill="#c9965e"/><ellipse cx="42" cy="55" rx="4.6" ry="5.4" fill="#2b1810"/><ellipse cx="78" cy="55" rx="4.6" ry="5.4" fill="#2b1810"/><circle cx="43.6" cy="53" r="1.7" fill="#fff"/><circle cx="79.6" cy="53" r="1.7" fill="#fff"/><path d="M36 47q5-4 10-1M74 46q5-3 10 1" fill="none" stroke="#7a4d26" stroke-width="2" stroke-linecap="round"/><ellipse cx="33" cy="70" rx="6" ry="3.8" fill="#f0a08a" opacity=".55"/><ellipse cx="87" cy="70" rx="6" ry="3.8" fill="#f0a08a" opacity=".55"/><ellipse cx="60" cy="66" rx="16" ry="8" fill="#4b2f1b"/><ellipse cx="53" cy="65" rx="3" ry="3.6" fill="#170c07"/><ellipse cx="67" cy="65" rx="3" ry="3.6" fill="#170c07"/><path d="M52 88q8 6 16 0" fill="none" stroke="#6b4426" stroke-width="3" stroke-linecap="round"/><path d="M60 73v9" stroke="#6b4426" stroke-width="2.4" stroke-linecap="round"/></svg>';
const CAPY_URI = 'data:image/svg+xml;utf8,' + encodeURIComponent(CAPY_SVG);
const avatarSrc = (m) => getDirectLink(m && m.photoUrl) || CAPY_URI;
const capyFallback = (e) => { if (e.currentTarget.src !== CAPY_URI) e.currentTarget.src = CAPY_URI; };
const isLockedProfile = (p, standing) => !!p && p.role !== 'superadmin' && (String(p.positionCategory || '').toUpperCase() === 'BLACKLISTED' || standing === 'Blacklisted');
const generateCSV = (headers, rows, filename) => { const csvContent = [headers.join(','), ...rows.map(row => row.map(cell => `"${(cell || '').toString().replace(/"/g, '""')}"`).join(','))].join('\n'); const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' }); const link = document.createElement("a"); if (link.download !== undefined) { const url = URL.createObjectURL(blob); link.setAttribute("href", url); link.setAttribute("download", filename); link.style.visibility = 'hidden'; document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url); } };
let _lastErrAt = 0;
const notifyErr = (err) => { try { console.error(err); } catch (x) {} const now = Date.now(); if (now - _lastErrAt < 1500) return; _lastErrAt = now; const code = String((err && err.code) || ''); const raw = String((err && err.message) || ''); const msg = /permission-denied|insufficient permissions/i.test(code + raw) ? 'You do not have permission to do that, or the change was refused.' : /unavailable|network|offline/i.test(code + raw) ? 'No connection. Please check your internet and try again.' : (raw || 'Something went wrong.'); try { alert('Could not save. ' + msg); } catch (x) {} };
const getMemberIdMeta = () => { const now = new Date(); const month = now.getMonth() + 1; const year = now.getFullYear(); let syStart = year % 100; let syEnd = (year + 1) % 100; if (month < 8) { syStart = (year - 1) % 100; syEnd = year % 100; } return { sy: `${syStart}${syEnd}`, sem: (month >= 8 || month <= 12) && month >= 8 ? "1" : "2" }; };
const generateLBAId = (category, currentCount = 0) => { const { sy, sem } = getMemberIdMeta(); const padded = String(Number(currentCount) + 1).padStart(4, '0'); return `LBA${sy}-${sem}${padded}`; };
const EMPTY_TASK = { title: '', description: '', deadline: '', link: '', status: 'pending', notes: '', projectId: '', committee: '', assigneeId: '', assigneeName: '' };
const randomKey = (len = 6) => { const charset = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; const u = new Uint32Array(len); window.crypto.getRandomValues(u); return Array.from(u, n => charset[n % charset.length]).join(''); };
const getDailyCashPasskey = () => { const now = new Date(); return `KBA-${now.getDate()}-${(now.getMonth() + 1) + (now.getFullYear() % 100)}`; };
// One source of truth for the cash key: the rotated key stored by an officer, or the date-based fallback.
const getActiveCashKey = (keys) => (keys && keys.dailyKey) ? keys.dailyKey : getDailyCashPasskey();
const formatDate = (dateStr) => { if (!dateStr) return ""; const d = new Date(dateStr); if (isNaN(d.getTime())) return ""; return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
const getEventDay = (dateStr) => { if (!dateStr) return "?"; const d = new Date(dateStr); return isNaN(d.getTime()) ? "?" : d.getDate(); };
const getEventMonth = (dateStr) => { if (!dateStr) return "???"; const d = new Date(dateStr); return isNaN(d.getTime()) ? "???" : d.toLocaleString('default', { month: 'short' }).toUpperCase(); };
const getEventDateParts = (startStr, endStr) => { if (!startStr) return { day: '?', month: '?' }; const start = new Date(startStr); const startMonth = start.toLocaleString('default', { month: 'short' }).toUpperCase(); const startDay = start.getDate(); if (!endStr || startStr === endStr) return { day: `${startDay}`, month: startMonth }; const end = new Date(endStr); const endMonth = end.toLocaleString('default', { month: 'short' }).toUpperCase(); const endDay = end.getDate(); return startMonth === endMonth ? { day: `${startDay}-${endDay}`, month: startMonth } : { day: `${startDay}-${endDay}`, month: `${startMonth}/${endMonth}` }; };

const MaintenanceBanner = () => (<div className="w-full bg-[#3E2723] text-[#FDB813] text-center py-2 px-4 flex items-center justify-center gap-2 font-black text-[10px] uppercase animate-pulse border-b-2 border-[#FDB813]"><Coffee size={14} /><span>Machine Calibration in Progress • Some Features Unavailable</span></div>);
const StatIcon = ({ icon: Icon, variant = 'default' }) => { const colors = { amber: 'bg-amber-100 text-amber-600', indigo: 'bg-indigo-100 text-indigo-600', green: 'bg-green-100 text-green-600', blue: 'bg-blue-100 text-blue-600', red: 'bg-red-100 text-red-600', default: 'bg-gray-100 text-gray-600' }; return <div className={`p-3 rounded-2xl ${colors[variant] || colors.default}`}><Icon size={24} /></div>; };
const BirthdayDecor = () => (<><style>{`@keyframes lbaFall{0%{transform:translateY(-15%) rotate(0deg);opacity:0}10%{opacity:1}100%{transform:translateY(115%) rotate(360deg);opacity:0}}`}</style><div className="absolute inset-0 pointer-events-none overflow-hidden z-20">{['🎉','🎈','🎂','✨','🎊','🧁','🎈','🎉','🍰','✨'].map((e, i) => (<span key={i} style={{ position: 'absolute', left: (4 + i * 10) + '%', top: 0, fontSize: 16 + (i % 3) * 6, animation: `lbaFall ${4 + (i % 4)}s linear ${i * 0.5}s infinite` }}>{e}</span>))}</div></>);
const BirthdayBanner = ({ name }) => (<div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 text-white p-8 shadow-2xl border-4 border-white text-center"><BirthdayDecor /><div className="relative z-30"><div className="text-5xl mb-2">🎂</div><h3 className="font-serif text-3xl md:text-4xl font-black uppercase tracking-wide">Happy Birthday, {name}!</h3><p className="font-bold text-white/95 mt-2">The whole KAPErata family is raising a cup to you today. Enjoy your special day! ☕🎈</p></div></div>);
const MemberCard = ({ m }) => (<div key={m?.memberId || m?.name} className="bg-white p-6 rounded-[32px] border border-amber-100 flex flex-col items-center text-center shadow-md shadow-amber-900/10 w-full sm:w-64"><img src={getDirectLink(m?.photoUrl) || `https://ui-avatars.com/api/?name=${m?.name}&background=FDB813&color=3E2723`} className="w-20 h-20 rounded-full border-4 border-[#3E2723] mb-4 object-cover"/><h4 className="font-black text-xs uppercase mb-1">{m?.name}</h4>{m?.nickname && <p className="text-[10px] text-gray-500 mb-2">"{m.nickname}"</p>}<span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-[8px] font-black uppercase">{m?.specificTitle}</span></div>);
const DataPrivacyFooter = () => (<div className="w-full py-8 mt-12 border-t border-amber-900/10 text-[#3E2723]/40 text-center"><div className="flex items-center justify-center gap-2 mb-2 font-black uppercase text-[10px] tracking-widest"><ShieldCheck size={12} /> Data Privacy Statement</div><p className="text-[9px] leading-relaxed max-w-lg mx-auto px-4">LPU Baristas' Association (LBA) is committed to protecting your personal data strictly for membership management.</p><div className="mt-4 flex justify-center gap-4 text-[9px] font-bold uppercase tracking-wider"><span>© {new Date().getFullYear()} LBA</span></div></div>);

const numWords = (v) => { let n = Math.floor(Number(v) || 0); if (!n) return 'Zero'; const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']; const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']; const t = (x) => x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? '-' + a[x % 10] : ''); const h = (x) => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? t(x % 100) : ''); const parts = []; [[1e9, 'Billion'], [1e6, 'Million'], [1e3, 'Thousand']].forEach(([m, nm]) => { if (n >= m) { parts.push(h(Math.floor(n / m)) + ' ' + nm); n %= m; } }); if (n) parts.push(h(n)); return parts.join(' '); };
const ReceiptDoc = ({ r, onClose }) => {
  const isCash = r.way === 'funds'; const amt = Number(r.amount) || 0; const cents = Math.round((amt - Math.floor(amt)) * 100);
  return (
    <div className="fixed inset-0 z-[130] flex items-start md:items-center justify-center bg-black/70 backdrop-blur-sm p-3 overflow-y-auto">
      <style>{`@media print{body *{visibility:hidden!important}#ar-print,#ar-print *{visibility:visible!important}#ar-print{position:absolute;left:0;top:0;width:100%;box-shadow:none!important;border:none!important}.ar-noprint{display:none!important}}`}</style>
      <div className="w-full max-w-xl my-4">
        <div className="ar-noprint flex justify-end gap-2 mb-2"><button onClick={() => { try { window.print(); } catch (e) { alert('Printing is not available here.'); } }} className="px-4 py-2 rounded-full bg-[#FDB813] text-[#3E2723] text-[10px] font-black uppercase">Print / Save as PDF</button><button onClick={onClose} className="px-4 py-2 rounded-full bg-white text-[#3E2723] text-[10px] font-black uppercase">Close</button></div>
        <div id="ar-print" className="bg-white text-[#1f1a17] rounded-2xl border-2 border-[#3E2723] p-8 space-y-4 shadow-2xl">
          <div className="text-center border-b-2 border-[#3E2723] pb-3"><img src={getDirectLink(ORG_LOGO_URL)} alt="" className="w-14 h-14 object-contain mx-auto mb-1" /><p className="font-serif text-xl font-black uppercase">LPU Baristas' Association</p><p className="text-[10px] font-bold uppercase text-gray-500">College of International Tourism and Hospitality Management · Lyceum of the Philippines University, Manila</p><p className="font-black uppercase tracking-widest mt-2">Acknowledgement Receipt</p></div>
          <div className="flex justify-between text-xs font-bold"><span>AR No.: <b>{r.no}</b></span><span>Date: <b>{r.date}</b></span></div>
          <p className="text-sm leading-relaxed">Received from <b>{r.alumniName}</b> ({r.memberId}), LBA Alumni, the {isCash ? 'amount of' : 'following in-kind donation'}:</p>
          {isCash ? (<div className="border border-gray-300 rounded-xl p-3 text-center"><p className="text-2xl font-black">{peso(amt)}</p><p className="text-xs font-bold uppercase">{numWords(amt)} Pesos{cents ? ` and ${String(cents).padStart(2, '0')}/100` : ''} Only</p></div>) : (<div className="border border-gray-300 rounded-xl p-3 text-sm space-y-1"><p><b>Item:</b> {r.item}</p><p><b>Quantity:</b> {r.qty || 1}</p>{r.value ? <p><b>Estimated value:</b> {peso(r.value)}</p> : null}<p><b>Condition:</b> {r.condition || 'Good'}</p></div>)}
          <p className="text-sm"><b>For:</b> {r.planName}</p>
          <p className="text-sm"><b>Mode:</b> {r.mode}{r.ref ? ' · Ref. ' + r.ref : ''}</p>
          {r.remarks && <p className="text-sm"><b>Remarks:</b> {r.remarks}</p>}
          <p className="text-xs text-gray-600">This donation is gratefully acknowledged and will be used for the purpose stated above. Thank you for your continued support of LBA.</p>
          <div className="grid grid-cols-2 gap-6 pt-8 text-center text-[10px] font-bold uppercase"><div><div className="border-t border-black pt-1">{r.issuedBy}</div><div className="text-gray-500">{r.issuedTitle || 'Officer'} · Received by</div></div><div><div className="border-t border-black pt-1">&nbsp;</div><div className="text-gray-500">Treasurer / Auditor · Noted by</div></div></div>
          <p className="text-[9px] text-gray-400 text-center">Issued {r.issuedAt ? new Date(r.issuedAt).toLocaleString() : ''} through the KAPErata Hub</p>
        </div>
      </div>
    </div>);
};
const ymd = (d) => d.toLocaleDateString('en-CA');
const addDays = (str, n) => { const d = new Date(str + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const addYear = (str) => { const d = new Date(str + 'T00:00:00'); d.setFullYear(d.getFullYear() + 1); return ymd(d); };
const defaultSemester = () => { const t = new Date(); const y = t.getFullYear(); return t.getMonth() >= 7 ? { semStart: y + '-08-01', semEnd: y + '-12-31' } : { semStart: y + '-01-01', semEnd: y + '-07-31' }; };
const TIER_OFFENSES = {
  1: ['Late to a meeting, duty or call time', 'Absent from one required activity without notice', 'Missing uniform or ID lace', 'Unfinished post-event duty', 'Minor disrespect', 'Careless handling of org materials', 'Other Tier 1 (describe below)'],
  2: ['Three unexcused absences from required activities', 'Below 60% attendance for the semester', 'No-show to an accepted volunteer shift', 'Leaving a post during an event', 'Falsifying attendance', "Misusing or failing to return org equipment or B'Cafe items", 'Unpaid financial liability', 'Bullying or disrespect toward members or partners', 'Breaking event or partner rules', 'Other Tier 2 (describe below)'],
  3: ['Hazing', 'Harassment or discrimination', 'Embezzlement, theft or misuse of funds', 'Nepotism or abuse of power', 'Falsified payments or documents', 'Violence or threats', 'Alcohol or drugs at LBA activities', 'Serious damage to property', 'Conduct that brings LBA or LPU into disrepute', 'Other Tier 3 (describe below)'],
};
const TIER_BODY = { 1: 'Any officer', 2: 'Executive Board (majority), adviser informed', 3: 'Executive Board (three-fourths, excluding the person concerned), under the Faculty Adviser' };
const TIER_STYLE = { 1: 'bg-yellow-100 text-yellow-800', 2: 'bg-orange-100 text-orange-700', 3: 'bg-red-100 text-red-700' };
const STAND_STYLE = { 'Good Standing': 'bg-green-100 text-green-700', Warning: 'bg-yellow-100 text-yellow-800', Probation: 'bg-orange-100 text-orange-700', 'Under investigation': 'bg-purple-100 text-purple-700', Blacklisted: 'bg-red-100 text-red-700' };
const STAND_BLOCKED = ['Blacklisted', 'Under investigation', 'Probation'];
const STAND_HELP = { 'Good Standing': 'You have full privileges.', Warning: 'You keep full privileges. The next infraction counts toward probation.', Probation: 'You cannot volunteer for events or apply for committee, officer or alumni places until probation ends. Regular attendance is still required.', 'Under investigation': 'A serious report is being investigated. You cannot volunteer or apply until it is decided.', Blacklisted: 'Membership privileges are withdrawn. Only the Executive Board with the Faculty Adviser can lift this.' };
const SAN_STATUS = { recorded: 'Recorded, waiting for explanation and decision', investigating: 'Under investigation', counted: 'Counted', appealed: 'Appeal pending', dismissed: 'Dismissed', lifted: 'Lifted' };
const standingOf = (list) => {
  const today = ymd(new Date()); const L = Array.isArray(list) ? list : [];
  const active = L.filter(e => ['counted', 'appealed'].includes(e.status) && (!e.clearsOn || e.clearsOn >= today));
  const t1 = active.filter(e => Number(e.tier) === 1).length; const t2 = active.filter(e => Number(e.tier) === 2); const t3 = active.filter(e => Number(e.tier) === 3).length;
  const pending3 = L.some(e => Number(e.tier) === 3 && ['recorded', 'investigating'].includes(e.status));
  const probT2 = t2.some(e => !e.probationUntil || e.probationUntil >= today);
  let standing = 'Good Standing';
  if (t3 >= 1 || t2.length >= 2) standing = 'Blacklisted';
  else if (pending3) standing = 'Under investigation';
  else if (probT2 || t1 >= 3) standing = 'Probation';
  else if (t1 >= 1 || t2.length >= 1) standing = 'Warning';
  return { standing, active, blocked: STAND_BLOCKED.includes(standing) };
};
const SAN_DEF = { nteIssueDays: 3, decideDays: 7, adviserDays: 7, appealDays: 7 };
const sanCfg = (cfg) => ({ nteIssueDays: Number(cfg && cfg.nteIssueDays) || SAN_DEF.nteIssueDays, decideDays: Number(cfg && cfg.decideDays) || SAN_DEF.decideDays, adviserDays: Number(cfg && cfg.adviserDays) || SAN_DEF.adviserDays, appealDays: Number(cfg && cfg.appealDays) || SAN_DEF.appealDays });
const sanDue = (x, cfg) => {
  const c = sanCfg(cfg); const today = ymd(new Date()); let stage = '', due = '', info = false;
  const rec = x.createdAt && x.createdAt.toDate ? ymd(x.createdAt.toDate()) : (x.incidentDate || today);
  if (['recorded', 'investigating'].includes(x.status)) { if (!x.nteDate) { stage = 'Issue the Notice to Explain'; due = addDays(rec, c.nteIssueDays); } else { stage = 'Decide the case'; due = addDays(x.nteDate, c.decideDays); } }
  else if (x.status === 'appealed') { stage = 'Adviser ruling on the appeal'; due = addDays(x.appealFiledAt || x.decidedAt || today, c.adviserDays); }
  else if (x.status === 'counted' && x.appealUntil && x.appealUntil >= today && !x.appealResult) { stage = 'Appeal window closes'; due = x.appealUntil; info = true; }
  if (!due) return null; const days = Math.round((new Date(due + 'T00:00:00') - new Date(today + 'T00:00:00')) / 86400000);
  return { stage, due, days, info, overdue: !info && days < 0, soon: !info && days >= 0 && days <= 2 };
};
const StandingBadge = ({ s }) => (<span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${STAND_STYLE[s] || 'bg-gray-100 text-gray-600'}`}>{s}</span>);
const AttendanceCard = ({ a, min, watch }) => {
  if (!a) return null; const tone = a.pct === null ? 'bg-gray-300' : a.pct < min ? 'bg-red-500' : a.pct < watch ? 'bg-amber-400' : 'bg-green-500'; const msg = a.pct === null ? 'No required events have been counted yet this semester.' : a.pct < min ? 'You are below the ' + min + '% requirement. Attend the next required events, or file an excuse request for any you could not attend.' : a.pct < watch ? 'You are above ' + min + '% but close to the line. Every required event now counts.' : 'You are on track. Keep it up!';
  return (
    <div className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 max-w-3xl mx-auto w-full">
      <div className="flex flex-wrap items-center gap-3"><ClipboardList size={20} className="text-amber-600"/><h3 className="font-black uppercase text-sm">My attendance this semester</h3><span className="ml-auto font-black text-2xl text-[#3E2723]">{a.pct === null ? '-' : a.pct + '%'}</span></div>
      <div className="relative h-3 rounded-full bg-gray-100 mt-3 overflow-hidden"><div className={`h-full ${tone}`} style={{ width: (a.pct || 0) + '%' }} /><div className="absolute top-0 bottom-0 w-0.5 bg-[#3E2723]" style={{ left: min + '%' }} /></div>
      <p className="text-[10px] font-bold uppercase text-gray-400 mt-1">The dark line is the {min}% requirement</p>
      <p className="text-xs font-bold text-gray-600 mt-2">{msg}</p>
      <div className="grid grid-cols-3 gap-2 mt-3 text-center">{[['Present', a.present], ['Absent', a.absent], ['Excused', a.excused]].map(([l, v]) => (<div key={l} className="bg-amber-50 rounded-2xl py-2"><p className="text-lg font-black text-[#3E2723]">{v}</p><p className="text-[9px] font-black uppercase text-gray-500">{l}</p></div>))}</div>
      {a.mine.length > 0 && (<details className="mt-3"><summary className="cursor-pointer text-[10px] font-black uppercase text-amber-700">See each event</summary><div className="mt-2 divide-y divide-amber-50">{a.mine.slice(0, 20).map(x => (<div key={x.ev.id} className="flex items-center justify-between gap-2 py-2 text-xs"><span className="font-bold text-[#3E2723] min-w-0 truncate">{x.ev.name} <span className="text-gray-400 font-normal">{x.ev.startDate}</span></span><span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${x.present ? 'bg-green-100 text-green-700' : x.excused ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>{x.present ? 'Present' : x.excused ? 'Excused' : 'Absent'}</span></div>))}</div></details>)}
    </div>);
};
const StandingCard = ({ info, entries }) => {
  const today = ymd(new Date()); const shown = (entries || []).filter(e => e.status !== 'dismissed').sort((a, b) => String(b.incidentDate).localeCompare(String(a.incidentDate)));
  return (
    <div className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 max-w-3xl mx-auto w-full">
      <div className="flex flex-wrap items-center gap-3"><ShieldCheck size={20} className="text-amber-600"/><h3 className="font-black uppercase text-sm">Your standing</h3><StandingBadge s={info.standing} /></div>
      <p className="text-xs font-bold text-gray-600 mt-2">{STAND_HELP[info.standing]}</p>
      {shown.length > 0 && (<div className="mt-4 space-y-2">{shown.map(e => (<div key={e.id} className="border border-amber-100 rounded-2xl p-3 text-xs">
        <div className="flex flex-wrap items-center gap-2"><span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${TIER_STYLE[e.tier] || ''}`}>Tier {e.tier}</span><span className="font-black uppercase flex-1 min-w-0">{e.offense}</span><span className="text-[9px] font-black uppercase text-gray-500">{SAN_STATUS[e.status] || e.status}</span></div>
        <p className="text-[10px] font-bold text-gray-400 mt-1">Incident date {e.incidentDate}{e.caseNo ? ' · Case ' + e.caseNo : ''}{e.nteNo ? ' · Notice to Explain ' + e.nteNo : ''}</p>
        {e.status === 'counted' && e.appealUntil && e.appealUntil >= today && (<p className="text-[10px] font-bold text-blue-700 mt-1">You may appeal to the Faculty Adviser until {e.appealUntil}.</p>)}
        {['counted', 'appealed'].includes(e.status) && (<p className="text-[10px] font-bold text-gray-500 mt-1">{e.clearsOn ? 'Stops counting on ' + e.clearsOn : 'Does not clear on its own'}</p>)}
      </div>))}</div>)}
    </div>);
};
const isValidPhone = (v) => { const d = String(v || '').replace(/[\s()+-]/g, ''); return /^\d{10,13}$/.test(d); };
const BREWY_TIPS = [
  'Weigh your coffee and water. A 1:16 ratio (1 g coffee to 16 g water) is a friendly place to start.',
  'Brew with water just off the boil, about 90 to 96 C. Boiling water can scorch the grounds.',
  'Grind right before brewing. Whole beans stay fresh far longer than ground coffee.',
  'Too sour? Grind finer or brew a little longer. Too bitter? Grind coarser or shorten the brew.',
  'Rinse paper filters with hot water first. It removes the papery taste and warms the server.',
  'Store beans in a cool, dark, airtight container. Skip the fridge, it adds moisture and odors.',
  'Taste, then change one thing at a time: grind, dose, time or temperature. Write down what you tried.',
  'Clean your equipment every day. Old oils turn rancid and spoil even great beans.',
  'Latte art starts with good milk: stretch it gently, then swirl to a glossy, paint-like texture.',
  'Cupping tip: slurp loudly! It sprays the coffee across your whole palate so you taste more.',
  'Keep your profile up to date in Settings so officers can reach you.',
  'Check the Badges page to see what you can earn next.',
  'Got an idea for the Hub? Send it in App Feedback under Community.',
  'Drink water between tastings. It resets your palate and keeps you sharp.'
];
const brewySeason = (d) => {
  const m = d.getMonth() + 1, day = d.getDate(), y = d.getFullYear(); let k = null;
  try { const q = new URLSearchParams(window.location.search).get('brewy'); if (q) k = q; } catch (e) {}
  const lastMonAug = (() => { const e = new Date(y, 8, 0); while (e.getDay() !== 1) e.setDate(e.getDate() - 1); return e.getDate(); })();
  if (!k) { if (m === 12 && day === 30) k = 'rizal'; else if (m === 11 && day === 30) k = 'bonifacio'; else if (m === 8 && day === lastMonAug) k = 'heroes'; else if (m === 5 && day === 1) k = 'labor'; else if (m === 12 && day <= 25) k = 'xmas'; else if ((m === 12 && day >= 26) || (m === 1 && day <= 6)) k = 'newyear'; else if (m === 2 && day >= 13 && day <= 15) k = 'valentine'; else if (m === 6 && day >= 10 && day <= 12) k = 'ph'; else if (m === 10 && day >= 28) k = 'halloween'; else if (m >= 9 && m <= 11) k = 'ber'; }
  const ny = m === 12 ? y + 1 : y;
  const T = { xmas: 'Merry Christmas, LBA! Pasko na! Thank you for brewing this year with us.', newyear: 'Happy New Year ' + ny + '! Let us make this one a great brew.', valentine: 'Happy Hearts Day! Share a cup with someone you appreciate today.', ph: 'Maligayang Araw ng Kalayaan! Happy Independence Day, Philippines! Mabuhay!', halloween: 'Happy Halloween! Trick or treat... or a hot latte?', ber: 'The ber months are here! The Christmas countdown has begun. Pasko na naman!', rizal: 'Rizal Day today. Let us honor Dr. Jose Rizal and keep brewing with purpose.', bonifacio: 'Happy Bonifacio Day! Honoring Andres Bonifacio and the heroes of our freedom.', heroes: 'Happy National Heroes Day! Salamat sa lahat ng bayani, old and new.', labor: 'Happy Labor Day! Thank you to every barista and worker who keeps things brewing.' };
  const H = { rizal: 'ph', bonifacio: 'ph', heroes: 'ph', ber: 'parol' };
  return k && T[k] ? { key: k, hat: H[k] || k, text: T[k], yr: String(ny).slice(-2) } : null;
};
const BrewyEye = ({ cx, d, spark, small }) => (
  <g className="brewy-eye"><ellipse cx={cx} cy="56" rx="9.5" ry="12" fill="#2b1b17"/><ellipse cx={cx} cy="57.5" rx="7.6" ry="10" fill="url(#bwIris)"/><ellipse cx={cx} cy="58" rx={small ? 2.2 : 3.6} ry={small ? 3 : 5.2} fill="#2b1b17"/><circle cx={cx - 3.2 * d} cy="51.5" r={spark ? 4.4 : 3.6} fill="#fff"/><circle cx={cx + 3.4 * d} cy="62.5" r={spark ? 2.4 : 1.8} fill="#fff"/>{spark && <path d={'M' + (cx + 4.5 * d) + ' 48l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z'} fill="#fff"/>}<path d={'M' + (cx - 10 * d) + ' 50q' + (4 * d) + '-6 ' + (12 * d) + '-6'} fill="none" stroke="#2b1b17" strokeWidth="3" strokeLinecap="round"/></g>
);
const BrewyHeart = ({ cx }) => (<g><path d={'M' + cx + ' 67C' + (cx - 11) + ' 59 ' + (cx - 12) + ' 48 ' + (cx - 5) + ' 47c3 0 5 2 5 4c0-2 2-4 5-4c7 1 6 12-5 20z'} fill="#ef5350" stroke="#b71c1c" strokeWidth="1.6" strokeLinejoin="round"/><circle cx={cx - 4} cy="52" r="2" fill="#fff" opacity=".9"/></g>);
const BrewyFace = ({ mood }) => {
  const K = '#3E2723';
  if (mood === 'party') return (<g><path d="M32 56q9-10 18 0M60 56q9-10 18 0" fill="none" stroke={K} strokeWidth="3.2" strokeLinecap="round"/><path d="M48 66q7 12 14 0z" fill="#c62828" stroke={K} strokeWidth="2.2" strokeLinejoin="round"/></g>);
  if (mood === 'excited') return (<g><BrewyEye cx={40} d={1} spark/><BrewyEye cx={70} d={-1} spark/><path d="M47 67q8 11 16 0z" fill="#c62828" stroke={K} strokeWidth="2.2" strokeLinejoin="round"/><path d="M51 72q4 3 8 0" fill="#ef9a9a"/></g>);
  if (mood === 'sleepy') return (<g><path d="M30 57q10 7 20 0M60 57q10 7 20 0" fill="none" stroke="#2b1b17" strokeWidth="3.2" strokeLinecap="round"/><path d="M52 70q3 2.4 6 0" fill="none" stroke={K} strokeWidth="2.2" strokeLinecap="round"/><text x="84" y="30" fontSize="12" fontWeight="900" fill="#78909c">z</text><text x="92" y="20" fontSize="9" fontWeight="900" fill="#90a4ae">z</text></g>);
  if (mood === 'surprised') return (<g><BrewyEye cx={40} d={1} small/><BrewyEye cx={70} d={-1} small/><ellipse cx="55" cy="71" rx="3.4" ry="4.4" fill="#7b2d2d" stroke={K} strokeWidth="2"/><text x="86" y="34" fontSize="14" fontWeight="900" fill="#E65100">!</text></g>);
  if (mood === 'worried') return (<g><g transform="rotate(7 40 56)"><BrewyEye cx={40} d={1}/></g><g transform="rotate(-7 70 56)"><BrewyEye cx={70} d={-1}/></g><path d="M50 73q5-5 10 0" fill="none" stroke={K} strokeWidth="2.4" strokeLinecap="round"/><path d="M87 38q-4 6 0 9q4-3 0-9z" fill="#81d4fa" stroke="#29b6f6" strokeWidth="1.4"/></g>);
  if (mood === 'love') return (<g><BrewyHeart cx={40}/><BrewyHeart cx={70}/><path d="M49 68q6 9 12 0z" fill="#c62828" stroke={K} strokeWidth="2" strokeLinejoin="round"/></g>);
  if (mood === 'wink') return (<g><BrewyEye cx={40} d={1}/><path d="M61 58q9-9 18 0" fill="none" stroke="#2b1b17" strokeWidth="3.4" strokeLinecap="round"/><path d="M49 68q6 8 12 0" fill="none" stroke={K} strokeWidth="2.4" strokeLinecap="round"/></g>);
  return (<g><BrewyEye cx={40} d={1}/><BrewyEye cx={70} d={-1}/><path d="M51 69q2 3.4 4 0q2 3.4 4 0" fill="none" stroke={K} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></g>);
};
const BrewyHold = ({ season }) => {
  const K = '#3E2723';
  if (season === 'xmas') return (<g><rect x="77" y="89" width="16" height="14" rx="2" fill="#d32f2f" stroke={K} strokeWidth="2.2"/><rect x="83" y="89" width="4" height="14" fill="#fff" stroke={K} strokeWidth="1.2"/><rect x="77" y="94" width="16" height="3.6" fill="#fff" stroke={K} strokeWidth="1.2"/><path d="M85 89q-7-7-2-8q4 0 2 8q4-9 8-6q2 4-8 6z" fill="#66bb6a" stroke={K} strokeWidth="1.6" strokeLinejoin="round"/></g>);
  if (season === 'newyear') return (<g><path d="M79 103L88 87L95 94z" fill="#FDB813" stroke={K} strokeWidth="2.2" strokeLinejoin="round"/><path d="M83 97l6 3M85 93l6 3" stroke="#ec407a" strokeWidth="1.8"/><circle cx="92" cy="80" r="2" fill="#ec407a"/><circle cx="97" cy="86" r="2" fill="#29b6f6"/><circle cx="88" cy="76" r="1.8" fill="#66bb6a"/><path d="M91 89q4-8 2-12M93 91q7-5 9-9" fill="none" stroke="#ec407a" strokeWidth="1.6" strokeLinecap="round"/></g>);
  if (season === 'valentine') return (<g><path d="M80 96Q84 88 86 82" fill="none" stroke="#bcaaa4" strokeWidth="1.4"/><path d="M86 82C74 72 76 60 83 60c3 0 3 2 3 3c0-1 1-3 4-3c7 0 7 12-4 22z" transform="translate(0 -2)" fill="#ec407a" stroke={K} strokeWidth="2.2" strokeLinejoin="round"/><circle cx="82" cy="63" r="2" fill="#fff" opacity=".7"/></g>);
  if (season === 'ph') return (<g><path d="M81 105V68" stroke="#8d6e63" strokeWidth="2.6" strokeLinecap="round"/><path d="M82 69h19v7H82z" fill="#0038A8"/><path d="M82 76h19v7H82z" fill="#CE1126"/><path d="M82 69v14l8-7z" fill="#fff"/><circle cx="85" cy="76" r="1.5" fill="#FCD116"/><rect x="82" y="69" width="19" height="14" fill="none" stroke={K} strokeWidth="1.6"/></g>);
  if (season === 'halloween') return (<g><path d="M77 92q8-14 16 0" fill="none" stroke={K} strokeWidth="1.8"/><ellipse cx="85" cy="97" rx="9.5" ry="8" fill="#FB8C00" stroke={K} strokeWidth="2.2"/><path d="M80 90q-3 7 0 14M85 89v16M90 90q3 7 0 14" fill="none" stroke="#E65100" strokeWidth="1.2" opacity=".7"/><path d="M80 95l2 2-3 0zM90 95l-2 2 3 0zM81 101q4 3 8 0" fill="#3E2723" stroke="#3E2723" strokeWidth="1.2" strokeLinejoin="round"/></g>);
  if (season === 'parol') { const pts = []; for (let n = 0; n < 10; n++) { const r = n % 2 ? 5.5 : 13; const t = -Math.PI / 2 + n * Math.PI / 5; pts.push((86 + r * Math.cos(t)).toFixed(1) + ',' + (88 + r * Math.sin(t)).toFixed(1)); } return (<g><path d="M80 96Q84 92 86 78" fill="none" stroke="#bcaaa4" strokeWidth="1.4"/><polygon points={pts.join(' ')} fill="#FDB813" stroke={K} strokeWidth="2.2" strokeLinejoin="round"/><circle cx="86" cy="88" r="3.4" fill="#d32f2f" stroke={K} strokeWidth="1.4"/><path d="M83 101l-2 7M86 101v8M89 101l2 7" stroke="#d32f2f" strokeWidth="2.2" strokeLinecap="round"/></g>); }
  if (season === 'labor') return (<g><path d="M80 103L92 86" stroke={K} strokeWidth="7" strokeLinecap="round"/><path d="M80 103L92 86" stroke="#b0bec5" strokeWidth="4" strokeLinecap="round"/><path d="M89 81a5 5 0 1 0 8 5l-3-1 -1 -3z" fill="#b0bec5" stroke={K} strokeWidth="2" strokeLinejoin="round"/></g>);
  if (season === 'bday') return (<g><path d="M78 98h14l-2 8h-10z" fill="#f48fb1" stroke={K} strokeWidth="2.2" strokeLinejoin="round"/><path d="M77 98q1-9 8-9t8 9z" fill="#fff3e0" stroke={K} strokeWidth="2.2" strokeLinejoin="round"/><circle cx="82" cy="93" r="1.4" fill="#ec407a"/><circle cx="88" cy="94" r="1.4" fill="#29b6f6"/><rect x="84" y="80" width="2.6" height="9" fill="#FDB813" stroke={K} strokeWidth="1.2"/><path d="M85.3 79q-3-4 0-7q3 3 0 7z" fill="#FF7043" stroke="#E65100" strokeWidth="1"/></g>);
  return (<g><path d="M77 88h14l-2 12q-.5 3.6-4 3.6h-2q-3.5 0-4-3.6z" fill="url(#bwCup)" stroke={K} strokeWidth="2.2" strokeLinejoin="round"/><ellipse cx="84" cy="88.4" rx="7" ry="2" fill="#6D4C41" stroke={K} strokeWidth="1.5"/><path d="M91 91h1.8a3 3 0 0 1 0 6h-2.4" fill="none" stroke={K} strokeWidth="2"/><path d="M80 82q-3-3 0-6" className="brewy-s1" fill="none" stroke="#bcaaa4" strokeWidth="2" strokeLinecap="round"/><path d="M84 82q-3-3 0-6" className="brewy-s2" fill="none" stroke="#bcaaa4" strokeWidth="2" strokeLinecap="round"/><path d="M88 82q-3-3 0-6" className="brewy-s3" fill="none" stroke="#bcaaa4" strokeWidth="2" strokeLinecap="round"/></g>);
};
const BrewyFx = ({ season }) => {
  const C = { xmas: ['#e3f2fd', '#bbdefb', '#ffffff'], parol: ['#FDB813', '#d32f2f', '#66bb6a'], labor: ['#FDB813', '#8d6e63', '#ffffff'], newyear: ['#FDB813', '#ec407a', '#29b6f6', '#66bb6a'], bday: ['#FDB813', '#ec407a', '#29b6f6', '#66bb6a'], ph: ['#0038A8', '#CE1126', '#FCD116'], halloween: ['#FB8C00', '#7e57c2', '#212121'], valentine: ['#f48fb1', '#ef5350', '#f8bbd0'] }[season];
  if (!C) return null;
  const hearts = season === 'valentine';
  return (<div className="b3-fx" aria-hidden="true">{[8, 22, 36, 52, 66, 80].map((x, n) => (<span key={n} style={{ left: x + '%', animationDelay: (n * 0.55) + 's', background: hearts ? 'none' : C[n % C.length], color: C[n % C.length], border: season === 'xmas' ? '1px solid #90caf9' : 'none' }}>{hearts ? '♥' : ''}</span>))}</div>);
};
const Brewy3D = ({ mood, season, yr, hop, alertOn }) => {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const onMove = (e) => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); const dx = (e.clientX - (r.left + r.width / 2)) / 280; const dy = (e.clientY - (r.top + r.height / 3)) / 280; el.style.setProperty('--px', Math.max(-1, Math.min(1, dx)).toFixed(3)); el.style.setProperty('--py', Math.max(-1, Math.min(1, dy)).toFixed(3)); }); };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('pointermove', onMove); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={ref} className={'b3 b3-m-' + mood + (alertOn ? ' b3-alert' : '')} aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }}><defs>
        <radialGradient id="bwSkin" cx=".36" cy=".3" r=".85"><stop offset="0" stopColor="#FFF1E2"/><stop offset=".6" stopColor="#FFD9B8"/><stop offset="1" stopColor="#EDB08A"/></radialGradient>
        <linearGradient id="bwHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9C6B55"/><stop offset=".45" stopColor="#5D4037"/><stop offset="1" stopColor="#35201B"/></linearGradient>
        <linearGradient id="bwIris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6D4C41"/><stop offset=".55" stopColor="#E08E2B"/><stop offset="1" stopColor="#FFD27A"/></linearGradient>
        <linearGradient id="bwApron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8D5B45"/><stop offset="1" stopColor="#4E342E"/></linearGradient>
        <linearGradient id="bwShirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF"/><stop offset="1" stopColor="#E9DCC3"/></linearGradient>
        <linearGradient id="bwCup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF"/><stop offset=".6" stopColor="#F3EBDD"/><stop offset="1" stopColor="#D9CBB3"/></linearGradient>
        <radialGradient id="bwCap" cx=".35" cy=".25" r=".9"><stop offset="0" stopColor="#B07F63"/><stop offset="1" stopColor="#4E342E"/></radialGradient>
        <radialGradient id="bwShoe" cx=".4" cy=".3" r=".9"><stop offset="0" stopColor="#8D6E63"/><stop offset="1" stopColor="#3E2723"/></radialGradient>
        <radialGradient id="bwFloor" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#3E2723" stopOpacity=".38"/><stop offset="1" stopColor="#3E2723" stopOpacity="0"/></radialGradient>
      </defs></svg>
      <BrewyFx season={season}/>
      <div className="b3-ptr"><div className="b3-turn"><div className={'b3-hop' + (hop ? ' b3-hopnow' : '')}><div className="b3-bob">
        <div className="b3-p"><svg className="b3-l z-s" viewBox="0 -8 110 136"><ellipse cx="55" cy="121" rx="38" ry="7" fill="url(#bwFloor)"/></svg></div>
        <div className="b3-p"><svg className="b3-l z-lg" viewBox="0 -8 110 136">
          <ellipse cx="45" cy="116" rx="9" ry="5" fill="url(#bwShoe)" stroke="#3E2723" strokeWidth="2"/><ellipse cx="65" cy="116" rx="9" ry="5" fill="url(#bwShoe)" stroke="#3E2723" strokeWidth="2"/>
          <rect x="41" y="104" width="8" height="10" rx="3" fill="#5D4037" stroke="#3E2723" strokeWidth="2"/><rect x="61" y="104" width="8" height="10" rx="3" fill="#5D4037" stroke="#3E2723" strokeWidth="2"/>
        </svg></div>
        <div className="b3-p b3-torso"><svg className="b3-l z-t" viewBox="0 -8 110 136"><g transform="translate(0 -8)">
          <path d="M41 100q0-7 7-8h14q7 1 7 8l-1 11q-1 4-5 4H47q-5 0-6-4z" fill="url(#bwShirt)" stroke="#3E2723" strokeWidth="2.4" strokeLinejoin="round"/>
          <path d="M45 94h20l2 16q0 4-4 4H47q-4 0-4-4z" fill="url(#bwApron)" stroke="#3E2723" strokeWidth="2.4" strokeLinejoin="round"/>
          <rect x="55" y="101" width="8" height="5.5" rx="1.4" fill="#FDB813" stroke="#3E2723" strokeWidth="1.4"/>
        </g></svg></div>
        <div className="b3-p b3-armL"><svg className="b3-l z-al" viewBox="0 -8 110 136"><g transform="translate(0 -8)">
          <path d="M43 99q-5 3-5 9" fill="none" stroke="#E9DCC3" strokeWidth="7" strokeLinecap="round"/><path d="M43 99q-5 3-5 9" fill="none" stroke="#3E2723" strokeWidth="1.5" strokeLinecap="round" opacity=".45"/><g transform="translate(37 110)"><path d="M-5 -1q-2 -5 0 -6q2 0 2.4 3q.2 -4 2.4 -4q2.2 0 2 4q.6 -3.4 2.6 -3q2 .8 1 4.6q3 -1.4 3.4 .8q-.4 6 -5 9q-6 1 -8 -3.6z" fill="url(#bwSkin)" stroke="#3E2723" strokeWidth="1.5" strokeLinejoin="round"/></g>
        </g></svg></div>
        <div className="b3-p b3-armR"><svg className="b3-l z-ar" viewBox="0 -8 110 136"><g transform="translate(0 -8)">
          <path d="M66 98L79 102" fill="none" stroke="#E9DCC3" strokeWidth="7" strokeLinecap="round"/>
          <g transform="translate(6 7)"><BrewyHold season={season}/><circle cx="76.5" cy="96" r="4.6" fill="url(#bwSkin)" stroke="#3E2723" strokeWidth="1.8"/><path d="M80 92.5q4.6-.4 5 1.6M80.6 96.4q4.8-.2 4.8 1.8M81 100q3.6 0 3.8 1.6" fill="none" stroke="#3E2723" strokeWidth="1.5" strokeLinecap="round"/></g>
        </g></svg></div>
        <div className="b3-headp"><div className="b3-heads"><div className="b3-p"><svg className="b3-l z-h" viewBox="0 -8 110 136">
            <rect x="48" y="80" width="14" height="10" rx="4" fill="url(#bwSkin)" stroke="#3E2723" strokeWidth="2.2"/>
            <path d="M20 46C14 62 18 78 28 84C26 74 26 60 28 52z" fill="url(#bwHair)" stroke="#3E2723" strokeWidth="2.6" strokeLinejoin="round"/>
            <path d="M90 46C96 62 92 78 82 84C84 74 84 60 82 52z" fill="url(#bwHair)" stroke="#3E2723" strokeWidth="2.6" strokeLinejoin="round"/>
            <ellipse cx="55" cy="86" rx="14" ry="3.2" fill="#3E2723" opacity=".2"/>
            <circle cx="20.5" cy="58" r="5" fill="url(#bwSkin)" stroke="#3E2723" strokeWidth="2"/><circle cx="89.5" cy="58" r="5" fill="url(#bwSkin)" stroke="#3E2723" strokeWidth="2"/>
            <circle cx="55" cy="52" r="35" fill="url(#bwSkin)" stroke="#3E2723" strokeWidth="3"/>
          
            <BrewyFace mood={mood}/>
            <ellipse cx="29" cy="68" rx="5.5" ry="3.2" fill="#FF8A80" opacity=".6"/><ellipse cx="81" cy="68" rx="5.5" ry="3.2" fill="#FF8A80" opacity=".6"/>
            <path d="M26 67l2 3M29 66.5l2 3.2M79 66.5l2 3.2M82 67l2 3" stroke="#E57373" strokeWidth="1" strokeLinecap="round" opacity=".7"/>
            <path d="M26 38A31 31 0 0 1 40 22" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".35"/>
          
            <path d="M19 50C15 22 34 8 55 8s40 14 36 42c-3-9-7-14-13-17l-4 15-7-17-7 17-7-17-7 17-6-15c-6 3-10 8-12 17z" fill="url(#bwHair)" stroke="#3E2723" strokeWidth="2.8" strokeLinejoin="round"/>
            <path d="M30 28q10-11 25-12" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".32"/>
            <path d="M60 8q-2-9 7-8-3 3-1 7z" fill="url(#bwHair)" stroke="#3E2723" strokeWidth="2.2" strokeLinejoin="round"/>
          </svg></div>
          
        </div></div>
      </div></div></div></div>
    </div>);
};
const BrewBuddy = ({ messages, onGo }) => {
  const [open, setOpen] = useState(false); const [hop, setHop] = useState(false); const [i, setI] = useState(0); const [moodNow, setMoodNow] = useState('happy'); const [tapMood, setTapMood] = useState(null);
  const bday = messages.some(m => /happy birthday/i.test(m.text || '')); const hol = useMemo(() => brewySeason(new Date()), []);
  const msgs = useMemo(() => (hol ? [{ text: hol.text, kind: 'tip' }, ...messages] : messages), [hol, messages]); const has = msgs.length > 0;
  const season = bday ? 'bday' : (hol ? hol.hat : null);
  useEffect(() => { const h = new Date().getHours(); const pools = { valentine: ['love', 'wink', 'happy', 'love'], halloween: ['surprised', 'wink', 'excited', 'happy'], xmas: ['excited', 'happy', 'wink', 'love'], newyear: ['excited', 'happy', 'wink', 'excited'], ph: ['excited', 'happy', 'wink', 'excited'], parol: ['excited', 'happy', 'wink', 'love'], labor: ['happy', 'excited', 'wink', 'happy'] }; const pool = (h >= 22 || h < 5) ? ['sleepy', 'sleepy', 'happy', 'sleepy'] : (pools[hol && hol.hat] || ['happy', 'happy', 'wink', 'excited', 'love', 'surprised', 'happy']); const t = setInterval(() => setMoodNow(m => { let n = pool[Math.floor(Math.random() * pool.length)]; if (n === m) n = 'happy'; return n; }), 6500); return () => clearInterval(t); }, [hol]);
  const reminderOn = messages.some(m => m.kind === 'reminder') && !open;
  const mood = bday ? 'party' : (tapMood || (reminderOn ? 'worried' : moodNow));
  const poke = () => { setTapMood('surprised'); setTimeout(() => setTapMood('excited'), 650); setTimeout(() => setTapMood(null), 2200); };
  useEffect(() => { try { if (has && !sessionStorage.getItem('lba_brewy_seen') && !localStorage.getItem('lba_brewy_quiet')) { sessionStorage.setItem('lba_brewy_seen', '1'); setOpen(true); } } catch (e) {} }, [has]);
  const cur = msgs[i % Math.max(msgs.length, 1)] || { text: 'Hi! I am Brewy. Tap me any time for coffee tips and reminders.', kind: 'tip' };
  const hush = () => { setOpen(false); try { localStorage.setItem('lba_brewy_quiet', '1'); } catch (e) {} };
  return (
    <div className="fixed z-[60] right-3 bottom-3 md:right-6 md:bottom-6 flex flex-col items-end gap-2 pointer-events-none">
      <style>{`@keyframes brewyBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes brewyBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes brewySteam{0%{opacity:0;transform:translateY(4px)}40%{opacity:.8}100%{opacity:0;transform:translateY(-8px)}}.brewy-bob{animation:brewyBob 3s ease-in-out infinite}.brewy-eye{transform-box:fill-box;transform-origin:center;animation:brewyBlink 4.5s infinite}.brewy-s1{animation:brewySteam 2.4s ease-in-out infinite}.brewy-s2{animation:brewySteam 2.4s ease-in-out .8s infinite}.brewy-s3{animation:brewySteam 2.4s ease-in-out 1.6s infinite}@media (prefers-reduced-motion:reduce){.brewy-bob,.brewy-eye,.brewy-s1,.brewy-s2,.brewy-s3{animation:none}}.b3{position:relative;width:96px;height:119px;perspective:520px;perspective-origin:50% 38%}.b3-ptr,.b3-turn,.b3-hop,.b3-bob,.b3-p,.b3-headp,.b3-heads{position:absolute;inset:0;transform-style:preserve-3d}.b3-l{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.z-s{transform:translateZ(-18px)}.z-lg{transform:translateZ(-5px)}.z-t{transform:translateZ(0)}.z-al{transform:translateZ(4px)}.z-ar{transform:translateZ(9px)}.z-h{transform:translateZ(12px)}.z-f{transform:translateZ(24px)}.z-hf{transform:translateZ(30px)}.z-c{transform:translateZ(38px)}.b3-ptr{transform:rotateY(calc(var(--px,0)*12deg)) rotateX(calc(var(--py,0)*-7deg));transition:transform .2s ease-out}.b3-turn{animation:b3Turn 9s ease-in-out infinite}.b3-bob{animation:b3Bob 2.8s ease-in-out infinite}.b3-headp{transform-origin:50% 70%;transform:rotateY(calc(var(--px,0)*9deg)) rotateX(calc(var(--py,0)*-5deg));transition:transform .15s ease-out}.b3-heads{transform-origin:50% 70%;animation:b3Sway 3.6s ease-in-out infinite}.b3-torso{transform-origin:50% 100%;animation:b3Breathe 2.8s ease-in-out infinite}.b3-armL{transform-origin:39% 73%;animation:b3Swing 3.4s ease-in-out infinite}.b3-armR{transform-origin:60% 73%;animation:b3Wave 6s ease-in-out infinite}.b3-alert .b3-armR{animation:b3Wave 2.2s ease-in-out infinite}.b3-alert .b3-hop{animation:b3Hop 3.2s ease-in-out infinite}.b3-hopnow{animation:b3Hop .75s ease-out 1!important}@keyframes b3Turn{0%,100%{transform:rotateY(-10deg)}50%{transform:rotateY(10deg)}}@keyframes b3Bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}@keyframes b3Sway{0%,100%{transform:rotateZ(-2.5deg) rotateY(-4deg)}50%{transform:rotateZ(2.5deg) rotateY(4deg)}}@keyframes b3Breathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.03)}}@keyframes b3Swing{0%,100%{transform:rotateZ(-3deg)}50%{transform:rotateZ(5deg)}}@keyframes b3Wave{0%,55%,100%{transform:rotateZ(0)}62%{transform:rotateZ(-24deg)}70%{transform:rotateZ(-8deg)}78%{transform:rotateZ(-24deg)}86%{transform:rotateZ(-8deg)}93%{transform:rotateZ(-18deg)}}@keyframes b3Hop{0%,70%,100%{transform:translateY(0) scale(1,1)}78%{transform:translateY(0) scale(1.06,.92)}88%{transform:translateY(-16px) scale(.97,1.04)}96%{transform:translateY(0) scale(1.05,.94)}}.b3-fx{position:absolute;left:0;right:0;top:-6px;height:130px;pointer-events:none;overflow:visible}.b3-fx span{position:absolute;top:0;width:6px;height:6px;border-radius:50%;font-size:10px;line-height:6px;opacity:0;animation:b3Fall 3.6s linear infinite}@keyframes b3Fall{0%{opacity:0;transform:translateY(-4px) rotate(0)}15%{opacity:1}100%{opacity:0;transform:translateY(120px) rotate(200deg)}}.b3-m-excited .b3-armL{animation:b3Cheer .7s ease-in-out infinite}.b3-m-love .b3-armL{animation:b3Cheer 1.2s ease-in-out infinite}.b3-m-party .b3-armL{animation:b3Cheer .7s ease-in-out infinite}.b3-m-sleepy .b3-bob{animation-duration:5s}.b3-m-surprised .b3-hop{animation:b3Hop .75s ease-out 1}@keyframes b3Cheer{0%,100%{transform:rotateZ(0)}50%{transform:rotateZ(140deg)}}@media (prefers-reduced-motion:reduce){.b3-turn,.b3-bob,.b3-heads,.b3-torso,.b3-armL,.b3-armR,.b3-hop,.b3-hopnow,.b3-fx span{animation:none!important}.b3-fx{display:none}.b3-ptr,.b3-headp{transition:none}}`}</style>
      {open && (
        <div className="pointer-events-auto max-w-[280px] bg-white border-2 border-[#3E2723] rounded-2xl rounded-br-sm shadow-xl p-4 text-[#3E2723]">
          <div className="flex items-center justify-between mb-1"><span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${cur.kind === 'reminder' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{cur.kind === 'reminder' ? 'Reminder' : 'Brewy says'}</span><button onClick={() => setOpen(false)} aria-label="Close" className="text-gray-400 hover:text-gray-700"><X size={14} /></button></div>
          <p className="text-xs font-bold leading-relaxed">{cur.text}</p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {cur.go && <button onClick={() => { onGo(cur.go); setOpen(false); }} className="px-3 py-1.5 rounded-full bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Take me there</button>}
            {msgs.length > 1 && <button onClick={() => setI((i + 1) % msgs.length)} className="px-3 py-1.5 rounded-full bg-amber-100 text-[#3E2723] text-[10px] font-black uppercase">Next</button>}
            <button onClick={hush} className="text-[10px] font-black uppercase text-gray-400 underline ml-auto">Hush</button>
          </div>
        </div>)}
      <button onClick={() => { setOpen(o => !o); setHop(true); setTimeout(() => setHop(false), 800); poke(); try { localStorage.removeItem('lba_brewy_quiet'); } catch (e) {} }} aria-label="Brewy the chibi barista" title="Brewy: tips and reminders" className="pointer-events-auto relative">
        {reminderOn && <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-500 border-2 border-white animate-pulse z-10"></span>}
        <Brewy3D mood={mood} season={season} yr={hol ? hol.yr : ''} hop={hop} alertOn={reminderOn} />
      </button>
    </div>);
};
const CHECKIN_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const genCheckinCode = () => { const a = new Uint32Array(6); try { window.crypto.getRandomValues(a); } catch (e) { for (let i = 0; i < 6; i++) a[i] = Math.floor(Math.random() * 4294967295); } return Array.from(a).map(n => CHECKIN_CHARS[n % CHECKIN_CHARS.length]).join(''); };
const codeRef = (eid) => doc(db, 'artifacts', appId, 'public', 'data', 'eventCodes', eid);
const CheckinOfficer = ({ ev, profile, logAction }) => {
  const [cd, setCd] = useState(undefined); const [hrs, setHrs] = useState(3); const [busy, setBusy] = useState(false); const [tick, setTick] = useState(0);
  useEffect(() => { if (!ev || !ev.id) return; const u = onSnapshot(codeRef(ev.id), (sn) => setCd(sn.exists() ? sn.data() : null), () => setCd(null)); return () => u(); }, [ev && ev.id]);
  useEffect(() => { const t = setInterval(() => setTick(x => x + 1), 30000); return () => clearInterval(t); }, []);
  if (!ev) return null;
  if (ev.masterclassModuleIds && ev.masterclassModuleIds.length > 0) return (<div className="mb-3 bg-purple-50 rounded-2xl p-3 text-[10px] font-bold text-purple-800">Training Academy sessions are recorded by an officer below so the Academy tracker stays correct. Self check-in is not used for them.</div>);
  const closes = cd && cd.closesAt && cd.closesAt.toDate ? cd.closesAt.toDate() : null; const live = !!(cd && cd.open && closes && closes.getTime() > Date.now());
  const mins = live ? Math.max(0, Math.round((closes.getTime() - Date.now()) / 60000)) : 0;
  const open = async (rotate) => { setBusy(true); try { await setDoc(codeRef(ev.id), { eventId: ev.id, code: genCheckinCode(), open: true, openedBy: profile.name, openedById: profile.memberId, openedAt: serverTimestamp(), closesAt: Timestamp.fromDate(new Date(Date.now() + hrs * 3600000)) }); if (logAction) logAction('Check-in code', (rotate ? 'New code for ' : 'Opened check-in for ') + ev.name); } catch (e) { notifyErr(e); } finally { setBusy(false); } };
  const close = async () => { setBusy(true); try { await updateDoc(codeRef(ev.id), { open: false }); if (logAction) logAction('Check-in code', 'Closed check-in for ' + ev.name); } catch (e) { notifyErr(e); } finally { setBusy(false); } };
  return (<div className="mb-3 bg-amber-50 border border-amber-200 rounded-2xl p-3 flex flex-wrap items-center gap-3" data-tick={tick}>
    <div className="flex-1 min-w-[160px]"><p className="text-[9px] font-black uppercase text-amber-800">Self check-in code</p>{live ? (<><p className="font-mono text-3xl font-black tracking-[0.3em] text-[#3E2723]">{cd.code}</p><p className="text-[10px] font-bold text-gray-600">Show this to people at the event. Open for about {mins} more minute(s). They enter it in Events &gt; Check in.</p></>) : (<p className="text-[10px] font-bold text-gray-600">Check-in is closed. Open it so members can mark themselves present by typing a code you show at the event.</p>)}</div>
    {live ? (<div className="flex gap-2"><button disabled={busy} onClick={() => open(true)} className="px-3 py-2 rounded-full bg-white border border-amber-200 text-[9px] font-black uppercase">New code</button><button disabled={busy} onClick={close} className="px-3 py-2 rounded-full bg-[#3E2723] text-[#FDB813] text-[9px] font-black uppercase">Close</button></div>) : (<div className="flex items-center gap-2"><select value={hrs} onChange={e => setHrs(Number(e.target.value))} className="p-2 rounded-xl border border-amber-200 text-[10px] font-black bg-white">{[1, 2, 3, 6, 12].map(h => <option key={h} value={h}>{h} hour{h > 1 ? 's' : ''}</option>)}</select><button disabled={busy || cd === undefined} onClick={() => open(false)} className="px-4 py-2 rounded-full bg-[#3E2723] text-[#FDB813] text-[9px] font-black uppercase">Open check-in</button></div>)}
  </div>);
};
const CheckinMember = ({ events, profile }) => {
  const today = ymd(new Date()); const staffy = profile.role === 'superadmin' || ['Officer', 'Committee', 'Org Adviser'].includes(profile.positionCategory);
  const todays = (events || []).filter(e => e && !e.cancelled && e.startDate && e.startDate <= today && (e.endDate || e.startDate) >= today && (!e.internalMeeting || staffy) && !(e.masterclassModuleIds && e.masterclassModuleIds.length));
  const [sel, setSel] = useState(''); const [code, setCode] = useState(''); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(null);
  if (!todays.length) return null;
  const ev = todays.find(e => e.id === sel) || todays[0]; const done = Array.isArray(ev.attendees) && ev.attendees.includes(profile.memberId);
  const go = async (e) => {
    e.preventDefault(); const c = code.trim().toUpperCase(); if (c.length < 6) return setMsg({ ok: false, t: 'Enter the 6-character code shown at the event.' }); setBusy(true); setMsg(null);
    try {
      const cref = doc(db, 'artifacts', appId, 'public', 'data', 'checkins', ev.id + '_' + profile.memberId);
      try { const ex = await getDoc(cref); if (ex.exists()) await deleteDoc(cref); } catch (e2) {}
      const b = writeBatch(db); b.set(cref, { eventId: ev.id, memberId: profile.memberId, name: profile.name || '', code: c, at: serverTimestamp() }); b.update(doc(db, 'artifacts', appId, 'public', 'data', 'events', ev.id), { attendees: arrayUnion(profile.memberId) });
      await b.commit(); setCode(''); setMsg({ ok: true, t: 'You are checked in. Thank you for coming!' });
    } catch (err) { setMsg({ ok: false, t: 'That code did not work. Check it again, or the check-in may be closed. Ask an officer at the event.' }); } finally { setBusy(false); }
  };
  return (<form onSubmit={go} className="bg-white rounded-3xl border-2 border-amber-300 p-5 shadow-md shadow-amber-900/10 space-y-3">
    <div className="flex items-center gap-2"><UserCheck size={18} className="text-amber-600"/><h4 className="font-black uppercase text-sm">Check in</h4></div>
    {todays.length > 1 && (<select value={ev.id} onChange={e => setSel(e.target.value)} className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold">{todays.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>)}
    {todays.length === 1 && <p className="text-xs font-bold text-gray-700">{ev.name}</p>}
    {done ? (<p className="text-xs font-black text-green-700 bg-green-50 rounded-xl p-3">You are marked present for this event.</p>) : (<div className="flex gap-2"><input value={code} onChange={e => setCode(e.target.value.toUpperCase())} maxLength={6} autoCapitalize="characters" placeholder="CODE" className="flex-1 p-3 bg-gray-50 rounded-xl border border-gray-200 font-mono text-lg font-black tracking-[0.3em] text-center outline-none focus:border-amber-400" /><button disabled={busy} className="px-5 rounded-xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase disabled:opacity-50">{busy ? '...' : 'Check in'}</button></div>)}
    {msg && <p className={`text-[11px] font-bold ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.t}</p>}
    <p className="text-[10px] font-bold text-gray-500">An officer shows a 6-character code at the event. Type it here to mark yourself present.</p>
  </form>);
};
const nextSemesterOf = (semEnd) => { const ns = addDays(semEnd, 1); const y = Number(ns.slice(0, 4)); const mo = Number(ns.slice(5, 7)); if (mo === 1) return { semStart: ns, semEnd: y + '-07-31' }; if (mo >= 8 && mo <= 9) return { semStart: ns, semEnd: y + '-12-31' }; return { semStart: ns, semEnd: addDays(ns, 150) }; };
const CloseSemesterView = ({ sem, attendanceData, standingMap, sanctions, excuses, members, profile, logAction, hubSettings, onBackup, isSuperAdmin }) => {
  const nx = nextSemesterOf(sem.semEnd); const [archives, setArchives] = useState([]); const [nextF, setNextF] = useState({}); const [makeT2, setMakeT2] = useState(false); const [typed, setTyped] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState('');
  useEffect(() => { const u = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'semester_archive'), (sn) => setArchives(sn.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => String(b.semEnd).localeCompare(String(a.semEnd)))), () => {}); return () => u(); }, []);
  const aid = sem.semStart + '_' + sem.semEnd; const already = archives.some(a => a.id === aid); const today = ymd(new Date());
  const nStart = nextF.semStart || nx.semStart; const nEnd = nextF.semEnd || nx.semEnd; const rows = attendanceData.rows || [];
  const under = rows.filter(r => r.pct !== null && r.pct < 60 && r.total > 0); const pendingCases = (sanctions || []).filter(x => ['recorded', 'investigating'].includes(x.status)).length; const pendingEx = (excuses || []).filter(x => ['pending', 'care_approved'].includes(x.status)).length;
  const backupOk = !!(hubSettings && hubSettings.lastBackupAt && (Date.now() - Date.parse(hubSettings.lastBackupAt)) < 86400000); const ended = today > sem.semEnd; const datesOk = nStart > sem.semEnd && nEnd > nStart;
  const Chk = ({ ok, warn, t }) => (<div className={`flex items-start gap-2 text-xs font-bold rounded-xl px-3 py-2 ${ok ? 'bg-green-50 text-green-800' : warn ? 'bg-amber-50 text-amber-800' : 'bg-red-50 text-red-700'}`}><span>{ok ? '✓' : warn ? '!' : '✗'}</span><span>{t}</span></div>);
  const closeNow = async () => {
    if (typed.trim().toUpperCase() !== 'CLOSE') return alert('Type CLOSE to confirm.'); if (!backupOk) return alert('Download a backup first. It must be from the last 24 hours.'); if (already) return alert('This semester is already archived.'); if (!datesOk) return alert('The next semester must start after this one ends, and end after it starts.');
    setBusy(true);
    try {
      const snapRows = rows.map(r => ({ id: r.m.memberId, name: r.m.name || '', program: r.m.program || '', present: r.present, absent: r.absent, excused: r.excused, total: r.total, pct: r.pct === null ? null : r.pct, standing: (standingMap[r.m.memberId] || {}).standing || 'Good Standing' }));
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'semester_archive', aid), { semStart: sem.semStart, semEnd: sem.semEnd, closedAt: serverTimestamp(), closedBy: profile.name, closedById: profile.memberId, memberCount: rows.length, belowCount: under.length, eventCount: (attendanceData.events || []).length, openCases: pendingCases, rows: snapRows, tier2Recorded: makeT2 ? under.length : 0 });
      let made = 0;
      if (makeT2) {
        const have = new Set((sanctions || []).filter(x => x.offense === 'Below 60% attendance for the semester' && x.incidentDate === sem.semEnd).map(x => x.memberId)); const list = under.filter(r => !have.has(r.m.memberId));
        for (let i = 0; i < list.length; i += 200) { const b = writeBatch(db); list.slice(i, i + 200).forEach(r => { const ref = doc(collection(db, 'artifacts', appId, 'public', 'data', 'sanctions')); b.set(ref, { memberId: r.m.memberId, memberName: r.m.name || '', studentId: r.m.studentId || '', category: 'Attendance', tier: 2, offense: 'Below 60% attendance for the semester', incidentDate: sem.semEnd, eventId: '', eventName: '', description: 'Attendance ' + r.pct + '% for ' + sem.semStart + ' to ' + sem.semEnd + ' (present ' + r.present + ', unexcused absences ' + r.absent + ', excused ' + r.excused + '). Recorded by the Close Semester tool.', incidentNo: '', caseNo: '', nteNo: '', nteDate: '', minutesRef: '', status: 'recorded', recordedBy: profile.name, recordedById: profile.memberId, createdAt: serverTimestamp(), history: [{ at: new Date().toISOString(), by: profile.name, action: 'Recorded', note: 'Automatic from Close Semester. Issue the Notice to Explain before deciding.' }] }); made++; }); await b.commit(); }
      }
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'standing'), { semStart: nStart, semEnd: nEnd, lastClosedSemester: aid }, { merge: true });
      if (logAction) logAction('Close semester', aid + ' archived, ' + made + ' case(s) recorded, next ' + nStart + ' to ' + nEnd);
      setDone('Semester ' + sem.semStart + ' to ' + sem.semEnd + ' is archived. ' + made + ' attendance case(s) were recorded. The Hub now measures ' + nStart + ' to ' + nEnd + '.'); setTyped('');
    } catch (e) { notifyErr(e); } finally { setBusy(false); }
  };
  const dlArchive = (a) => generateCSV(['Member ID', 'Name', 'Program', 'Present', 'Absent', 'Excused', 'Counted events', 'Attendance %', 'Standing at close'], (a.rows || []).map(r => [r.id, r.name, r.program, r.present, r.absent, r.excused, r.total, r.pct === null ? '' : r.pct, r.standing]), 'LBA_Semester_' + a.semStart + '_to_' + a.semEnd + '.csv');
  return (<div className="space-y-6 animate-fadeIn text-[#3E2723] max-w-4xl mx-auto">
    <div><h3 className="font-serif text-4xl font-black uppercase">Close Semester</h3><p className="text-amber-600 font-bold text-xs uppercase">Save the semester's attendance record, handle members under 60%, and start the next semester</p></div>
    <div className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-2">
      <p className="text-[10px] font-black uppercase text-gray-400">Closing {sem.semStart} to {sem.semEnd}</p>
      <Chk ok={ended} warn={!ended} t={ended ? 'The semester end date has passed.' : 'The semester has not ended yet (' + sem.semEnd + '). Closing early will archive attendance as it stands today.'} />
      <Chk ok={pendingCases === 0} warn={pendingCases > 0} t={pendingCases === 0 ? 'No sanction cases are waiting for a decision.' : pendingCases + ' sanction case(s) are still waiting for a decision. They stay open after closing.'} />
      <Chk ok={pendingEx === 0} warn={pendingEx > 0} t={pendingEx === 0 ? 'No excuse requests are waiting.' : pendingEx + ' excuse request(s) are still waiting. Approve or reject them first so attendance is fair.'} />
      <Chk ok={backupOk} t={backupOk ? 'A backup was downloaded in the last 24 hours.' : 'No backup in the last 24 hours. Download one first.'} />
      {!backupOk && isSuperAdmin && <button onClick={onBackup} className="px-4 py-2 rounded-full bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Download backup now</button>}
      {!backupOk && !isSuperAdmin && <p className="text-[10px] font-bold text-gray-500">Ask a System Admin to download the backup from Reports Center.</p>}
      {already && <Chk t="This semester is already archived. See the list below." />}
    </div>
    <div className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-3">
      <p className="text-[10px] font-black uppercase text-gray-400">What will be saved</p>
      <div className="grid grid-cols-3 gap-3 text-center">{[[rows.length, 'Members measured'], [(attendanceData.events || []).length, 'Required events'], [under.length, 'Under 60%']].map(([n, l]) => (<div key={l} className="bg-amber-50 rounded-2xl p-3"><p className="text-2xl font-black">{n}</p><p className="text-[9px] font-black uppercase text-gray-500">{l}</p></div>))}</div>
      {under.length > 0 && (<details><summary className="text-[10px] font-black uppercase text-amber-800 cursor-pointer">See members under 60%</summary><ul className="mt-2 text-xs font-bold space-y-0.5">{under.map(r => (<li key={r.m.memberId}>{r.m.name} ({r.m.memberId}): {r.pct}% ({r.present} present, {r.absent} absent, {r.excused} excused)</li>))}</ul></details>)}
      <label className="flex items-start gap-2 text-xs font-bold"><input type="checkbox" className="mt-0.5" checked={makeT2} onChange={e => setMakeT2(e.target.checked)} disabled={under.length === 0} /><span>Record a Tier 2 case ("Below 60% attendance for the semester") for these {under.length} member(s). They are not counted against until a Notice to Explain is issued and the case is decided.</span></label>
      <p className="text-[10px] font-bold text-gray-500">Tier 1 cases stop counting by themselves at the semester end date. Attendance is measured only inside the semester dates, so the new semester starts fresh.</p>
    </div>
    <div className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-3">
      <p className="text-[10px] font-black uppercase text-gray-400">Next semester dates</p>
      <div className="flex flex-wrap gap-3"><div><p className="text-[9px] font-black uppercase text-gray-400 ml-1">Starts</p><input type="date" value={nStart} onChange={e => setNextF({ ...nextF, semStart: e.target.value })} className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" /></div><div><p className="text-[9px] font-black uppercase text-gray-400 ml-1">Ends</p><input type="date" value={nEnd} onChange={e => setNextF({ ...nextF, semEnd: e.target.value })} className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" /></div></div>
      {!datesOk && <p className="text-[11px] font-bold text-red-600">The next semester must start after {sem.semEnd} and end after it starts.</p>}
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-amber-100"><input value={typed} onChange={e => setTyped(e.target.value)} placeholder="Type CLOSE" className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-black uppercase w-36" /><button disabled={busy || already || !backupOk || !datesOk || typed.trim().toUpperCase() !== 'CLOSE'} onClick={closeNow} className="px-6 py-3 rounded-2xl bg-red-700 text-white text-xs font-black uppercase disabled:opacity-40">{busy ? 'Closing...' : 'Close this semester'}</button></div>
      {done && <p className="text-xs font-black text-green-700 bg-green-50 rounded-xl p-3">{done}</p>}
    </div>
    <div className="space-y-2"><p className="text-[10px] font-black uppercase text-gray-400">Closed semesters</p>{archives.length === 0 && <div className="bg-white p-6 rounded-2xl border border-amber-100 text-center text-xs font-bold text-gray-500 uppercase">None yet.</div>}{archives.map(a => (<div key={a.id} className="bg-white rounded-2xl border border-amber-100 p-4 flex flex-wrap items-center gap-3 shadow-md shadow-amber-900/10"><div className="flex-1 min-w-[180px]"><p className="font-black text-xs uppercase">{a.semStart} to {a.semEnd}</p><p className="text-[10px] font-bold text-gray-500">{a.memberCount} members, {a.eventCount} required events, {a.belowCount} under 60%. Closed by {a.closedBy}.</p></div><button onClick={() => dlArchive(a)} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>))}</div>
  </div>);
};
const ELEC_STATUS = { draft: 'Draft', filing: 'Candidacy filing open', voting: 'Voting open', closed: 'Closed' };
const elecCol = (...p) => collection(db, 'artifacts', appId, 'public', 'data', 'elections', ...p);
const elecDoc = (...p) => doc(db, 'artifacts', appId, 'public', 'data', 'elections', ...p);
const canVoteProfile = (m) => !!m && m.status !== 'expired' && m.approval !== 'pending' && !['ALUMNI', 'BLACKLISTED', 'EXECOMM', 'ORG ADVISER'].includes(String(m.positionCategory || '').toUpperCase()) && String(m.program || '').toUpperCase() !== 'FACULTY';
const tsDate = (t) => (t && t.toDate ? t.toDate() : null);
const ElectionDetail = ({ el, profile, members, isOfficer, standingBlocked, logAction }) => {
  const [cands, setCands] = useState([]); const [voters, setVoters] = useState([]); const [myVote, setMyVote] = useState(null); const [busy, setBusy] = useState(false); const [pick, setPick] = useState({}); const [cf, setCf] = useState({ positionId: '', platform: '' }); const [closeAt, setCloseAt] = useState(''); const [posText, setPosText] = useState((el.positions || []).map(x => x.title + (x.seats > 1 ? ' | ' + x.seats : '')).join('\n')); const [manual, setManual] = useState({ positionId: '', member: '' });
  useEffect(() => { const u = onSnapshot(elecCol(el.id, 'candidates'), (sn) => setCands(sn.docs.map(d => ({ ...d.data(), id: d.id }))), () => {}); return () => u(); }, [el.id]);
  useEffect(() => { if (!isOfficer) return; const u = onSnapshot(elecCol(el.id, 'voters'), (sn) => setVoters(sn.docs.map(d => ({ ...d.data(), id: d.id }))), () => {}); return () => u(); }, [el.id, isOfficer]);
  useEffect(() => { const u = onSnapshot(elecDoc(el.id, 'voters', profile.memberId), (sn) => setMyVote(sn.exists() ? sn.data() : false), () => setMyVote(false)); return () => u(); }, [el.id, profile.memberId]);
  const closes = tsDate(el.closesAt); const now = Date.now(); const votingLive = el.status === 'voting' && closes && closes.getTime() > now; const waitingCount = el.status === 'voting' && !votingLive;
  const eligible = (members || []).filter(canVoteProfile).length; const positions = el.positions || []; const nameOf = (id) => { const c = cands.find(x => x.memberId === id); if (c) return c.name; const m = (members || []).find(x => x && x.memberId === id); return m ? m.name : id; };
  const approved = (pid) => cands.filter(c => c.positionId === pid && c.status === 'approved'); const myCands = cands.filter(c => c.memberId === profile.memberId);
  const setStatus = async (patch, note) => { setBusy(true); try { await updateDoc(elecDoc(el.id), patch); if (logAction) logAction('Election', el.title + ': ' + note); } catch (e) { notifyErr(e); } finally { setBusy(false); } };
  const savePositions = async () => { const list = posText.split('\n').map(x => x.trim()).filter(Boolean).map((x, i) => { const [t, n] = x.split('|'); return { id: 'p' + (i + 1), title: t.trim(), seats: Math.max(1, parseInt(n, 10) || 1) }; }); if (!list.length) return alert('Add at least one position.'); await setStatus({ positions: list }, 'positions updated'); };
  const openVoting = async () => { if (!closeAt) return alert('Choose when voting closes.'); const d = new Date(closeAt); if (!(d.getTime() > Date.now())) return alert('The closing time must be in the future.'); const empty = positions.filter(p => approved(p.id).length === 0); if (empty.length) return alert('These positions have no approved candidate: ' + empty.map(p => p.title).join(', ') + '. Approve a candidate or remove the position first.'); if (!confirm('Open voting now? Candidates and positions will be locked.')) return; await setStatus({ status: 'voting', closesAt: Timestamp.fromDate(d), votingOpenedAt: serverTimestamp() }, 'voting opened'); };
  const castVote = async () => {
    for (const p of positions) { const n = (pick[p.id] || []).length; if (n > p.seats) return alert(p.title + ': choose at most ' + p.seats + '.'); }
    const summary = positions.map(p => p.title + ': ' + ((pick[p.id] || []).length ? (pick[p.id] || []).map(nameOf).join(', ') : 'Abstain')).join('\n'); if (!confirm('Submit your ballot? You cannot change it afterwards.\n\n' + summary)) return;
    setBusy(true); try { const choices = {}; positions.forEach(p => { choices[p.id] = pick[p.id] || []; }); const b = writeBatch(db); b.set(elecDoc(el.id, 'voters', profile.memberId), { memberId: profile.memberId, at: serverTimestamp() }); b.set(doc(elecCol(el.id, 'ballots')), { choices }); await b.commit(); } catch (e) { alert('Your vote could not be recorded. Voting may be closed, or you may have already voted.'); } finally { setBusy(false); }
  };
  const fileCand = async (e) => { e.preventDefault(); if (standingBlocked) return alert('Your standing does not allow you to run. See your Dashboard.'); if (!cf.positionId) return alert('Choose the position.'); if (cf.platform.trim().length < 20) return alert('Write a short platform (at least a couple of sentences).'); setBusy(true); try { await setDoc(elecDoc(el.id, 'candidates', profile.memberId + '_' + cf.positionId), { memberId: profile.memberId, name: profile.name || '', positionId: cf.positionId, platform: cf.platform.trim(), status: 'pending', filedAt: new Date().toISOString() }); setCf({ positionId: '', platform: '' }); } catch (err) { notifyErr(err); } finally { setBusy(false); } };
  const addManual = async () => { const m = (members || []).find(x => x && `${x.name} (${x.memberId})` === manual.member); if (!m || !manual.positionId) return alert('Choose the member from the list and the position.'); try { await setDoc(elecDoc(el.id, 'candidates', m.memberId + '_' + manual.positionId), { memberId: m.memberId, name: m.name || '', positionId: manual.positionId, platform: '', status: 'approved', filedAt: new Date().toISOString(), addedBy: profile.name }); setManual({ positionId: manual.positionId, member: '' }); } catch (err) { notifyErr(err); } };
  const decideCand = async (c, status) => { try { await updateDoc(elecDoc(el.id, 'candidates', c.id), { status, reviewedBy: profile.name }); } catch (e) { notifyErr(e); } };
  const withdraw = async (c) => { if (!confirm('Withdraw this candidacy?')) return; try { await deleteDoc(elecDoc(el.id, 'candidates', c.id)); } catch (e) { notifyErr(e); } };
  const countVotes = async () => {
    if (cands.some(c => c.memberId === profile.memberId && c.status === 'approved')) return alert('You are a candidate in this election. Another officer must count the votes.');
    if (votingLive && !confirm('Voting is still open until ' + closes.toLocaleString() + '. Close it now and count?')) return; if (!confirm('Close voting and count the ballots? This cannot be undone.')) return;
    setBusy(true);
    try {
      await updateDoc(elecDoc(el.id), { status: 'voting', closesAt: Timestamp.fromDate(new Date(Math.min(Date.now() - 1000, closes ? closes.getTime() : Date.now()))) });
      const bs = await getDocs(elecCol(el.id, 'ballots')); const res = {};
      positions.forEach(p => { res[p.id] = { counts: {}, abstain: 0 }; approved(p.id).forEach(c => { res[p.id].counts[c.memberId] = 0; }); });
      bs.docs.forEach(d => { const ch = (d.data() || {}).choices || {}; positions.forEach(p => { const arr = Array.isArray(ch[p.id]) ? ch[p.id].filter(id => id in res[p.id].counts).slice(0, p.seats) : []; if (!arr.length) res[p.id].abstain++; arr.forEach(id => { res[p.id].counts[id]++; }); }); });
      positions.forEach(p => { const r = res[p.id]; const order = Object.keys(r.counts).sort((a, b) => r.counts[b] - r.counts[a]); r.winners = order.slice(0, p.seats).filter(id => r.counts[id] > 0); const cut = order[p.seats - 1]; r.tie = order.length > p.seats && cut !== undefined && r.counts[order[p.seats]] === r.counts[cut] && r.counts[cut] > 0; });
      await updateDoc(elecDoc(el.id), { status: 'closed', results: res, ballotCount: bs.size, turnout: voters.length, eligibleCount: eligible, closedAt: serverTimestamp(), closedBy: profile.name });
      if (logAction) logAction('Election', el.title + ': counted ' + bs.size + ' ballots');
    } catch (e) { notifyErr(e); } finally { setBusy(false); }
  };
  const dlResults = () => { const rows = []; positions.forEach(p => { const r = (el.results || {})[p.id] || { counts: {} }; Object.keys(r.counts).sort((a, b) => r.counts[b] - r.counts[a]).forEach(id => rows.push([p.title, nameOf(id), r.counts[id], (r.winners || []).includes(id) ? 'Winner' : '', r.tie ? 'TIE at the cut-off' : ''])); rows.push([p.title, 'Abstain', r.abstain || 0, '', '']); }); generateCSV(['Position', 'Candidate', 'Votes', 'Result', 'Note'], rows, 'LBA_Election_' + el.title.replace(/\W+/g, '_') + '.csv'); };
  const inp = "w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold outline-none focus:border-amber-400";
  const canVote = canVoteProfile(profile) && !standingBlocked;
  return (<div className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-4">
    <div className="flex flex-wrap items-center gap-2"><h4 className="font-serif text-2xl font-black uppercase flex-1 min-w-[200px]">{el.title}</h4><span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[9px] font-black uppercase">{waitingCount ? 'Voting ended, waiting for the count' : ELEC_STATUS[el.status]}</span></div>
    {el.description && <p className="text-xs font-bold text-gray-600 whitespace-pre-line">{el.description}</p>}
    {el.status === 'voting' && closes && <p className="text-[11px] font-black text-amber-800">Voting {votingLive ? 'closes' : 'closed'} {closes.toLocaleString()}</p>}
    {isOfficer && el.status === 'draft' && (<div className="space-y-2"><p className="text-[10px] font-black uppercase text-gray-400">Positions, one per line. Add "| 3" after a title for several seats.</p><textarea rows={4} className={inp} value={posText} onChange={e => setPosText(e.target.value)} /><div className="flex flex-wrap gap-2"><button disabled={busy} onClick={savePositions} className="px-4 py-2 rounded-full bg-white border border-amber-200 text-[10px] font-black uppercase">Save positions</button><button disabled={busy} onClick={() => setStatus({ status: 'filing' }, 'candidacy filing opened')} className="px-4 py-2 rounded-full bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Open candidacy filing</button></div></div>)}
    {positions.map(p => { const list = cands.filter(c => c.positionId === p.id && (isOfficer || c.status === 'approved' || c.memberId === profile.memberId)); const r = (el.results || {})[p.id]; return (<div key={p.id} className="border border-amber-100 rounded-2xl p-3 space-y-2">
      <p className="font-black text-xs uppercase">{p.title} <span className="text-[10px] text-gray-400 font-bold normal-case">{p.seats > 1 ? p.seats + ' seats' : '1 seat'}</span></p>
      {list.length === 0 && <p className="text-[11px] font-bold text-gray-400">No candidates yet.</p>}
      {list.map(c => { const checked = (pick[p.id] || []).includes(c.memberId); return (<div key={c.id} className="flex flex-wrap items-start gap-2 bg-amber-50/60 rounded-xl p-2">
        {el.status === 'voting' && votingLive && canVote && myVote === false && c.status === 'approved' && (<input type={p.seats > 1 ? 'checkbox' : 'radio'} name={'pos-' + p.id} className="mt-1" checked={checked} onChange={() => setPick(prev => { const cur = prev[p.id] || []; if (p.seats > 1) return { ...prev, [p.id]: cur.includes(c.memberId) ? cur.filter(x => x !== c.memberId) : [...cur, c.memberId] }; return { ...prev, [p.id]: [c.memberId] }; })} />)}
        <div className="flex-1 min-w-[160px]"><p className="text-xs font-black uppercase">{c.name} {c.status !== 'approved' && <span className="text-[9px] text-orange-600">({c.status})</span>}{r && (r.winners || []).includes(c.memberId) && <span className="ml-2 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[9px]">Winner</span>}</p>{c.platform && <p className="text-[11px] font-medium text-gray-700 whitespace-pre-line">{c.platform}</p>}</div>
        {r && <span className="text-xs font-black">{r.counts[c.memberId] || 0} vote(s)</span>}
        {isOfficer && el.status === 'filing' && (<div className="flex gap-1">{c.status !== 'approved' && <button onClick={() => decideCand(c, 'approved')} className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-[9px] font-black uppercase">Approve</button>}{c.status !== 'rejected' && <button onClick={() => decideCand(c, 'rejected')} className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-[9px] font-black uppercase">Reject</button>}</div>)}
        {c.memberId === profile.memberId && el.status === 'filing' && <button onClick={() => withdraw(c)} className="px-3 py-1 rounded-full text-red-600 text-[9px] font-black uppercase hover:bg-red-50">Withdraw</button>}
      </div>); })}
      {r && <p className="text-[10px] font-bold text-gray-500">Abstained: {r.abstain || 0}{r.tie ? ' · TIE at the cut-off. The Executive Board must decide (see your By-Laws).' : ''}</p>}
    </div>); })}
    {el.status === 'filing' && (<form onSubmit={fileCand} className="bg-amber-50 rounded-2xl p-4 space-y-2"><p className="text-[10px] font-black uppercase text-amber-800">File your candidacy</p>{standingBlocked && <p className="text-[11px] font-bold text-red-700">Your standing does not allow you to run right now.</p>}<select className={inp} value={cf.positionId} onChange={e => setCf({ ...cf, positionId: e.target.value })}><option value="">Choose the position</option>{positions.filter(p => !myCands.some(c => c.positionId === p.id)).map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select><textarea rows={3} className={inp} placeholder="Why you, and what you will do (your platform)" value={cf.platform} onChange={e => setCf({ ...cf, platform: e.target.value })} /><button disabled={busy} className="px-5 py-2 rounded-full bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Submit candidacy</button><p className="text-[10px] font-bold text-gray-500">Officers review every candidacy before it appears on the ballot.</p></form>)}
    {isOfficer && el.status === 'filing' && (<div className="bg-gray-50 rounded-2xl p-4 space-y-2"><p className="text-[10px] font-black uppercase text-gray-500">Officer tools</p><datalist id="el-members">{(members || []).filter(canVoteProfile).map(m => <option key={m.memberId} value={`${m.name} (${m.memberId})`} />)}</datalist><div className="flex flex-wrap gap-2"><input list="el-members" className={inp + ' flex-1 min-w-[200px]'} placeholder="Add a candidate yourself: type a name" value={manual.member} onChange={e => setManual({ ...manual, member: e.target.value })} /><select className={inp + ' w-auto'} value={manual.positionId} onChange={e => setManual({ ...manual, positionId: e.target.value })}><option value="">Position</option>{positions.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select><button onClick={addManual} className="px-4 py-2 rounded-full bg-white border border-amber-200 text-[10px] font-black uppercase">Add</button></div><div className="flex flex-wrap items-end gap-2 pt-2 border-t border-gray-200"><div><p className="text-[9px] font-black uppercase text-gray-400 ml-1">Voting closes</p><input type="datetime-local" className={inp} value={closeAt} onChange={e => setCloseAt(e.target.value)} /></div><button disabled={busy} onClick={openVoting} className="px-5 py-3 rounded-full bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Open voting</button></div></div>)}
    {el.status === 'voting' && (<div className="space-y-2">
      {myVote ? (<p className="text-xs font-black text-green-700 bg-green-50 rounded-xl p-3">Your vote is recorded. Thank you!</p>) : votingLive && canVote ? (<><button disabled={busy} onClick={castVote} className="w-full py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] font-black uppercase text-xs">Submit my ballot</button><p className="text-[10px] font-bold text-gray-500">Pick a candidate for each position, or leave it empty to abstain. Your ballot has no name on it: officers can see that you voted, not how.</p></>) : votingLive ? (<p className="text-xs font-bold text-gray-500">You are not eligible to vote in this election.</p>) : null}
      {isOfficer && (<div className="bg-gray-50 rounded-2xl p-4 space-y-2"><p className="text-[10px] font-black uppercase text-gray-500">Turnout: {voters.length} of {eligible} eligible members have voted</p><div className="flex flex-wrap gap-2">{votingLive && <button disabled={busy} onClick={() => { const d = new Date((closes || new Date()).getTime() + 86400000); if (confirm('Extend voting by one day, until ' + d.toLocaleString() + '?')) setStatus({ closesAt: Timestamp.fromDate(d) }, 'extended by one day'); }} className="px-4 py-2 rounded-full bg-white border border-amber-200 text-[10px] font-black uppercase">Extend one day</button>}<button disabled={busy} onClick={countVotes} className="px-4 py-2 rounded-full bg-red-700 text-white text-[10px] font-black uppercase">{votingLive ? 'Close voting and count' : 'Count the votes'}</button></div><details><summary className="text-[10px] font-black uppercase text-gray-500 cursor-pointer">Who has voted</summary><p className="text-[11px] font-bold mt-1">{voters.map(v => nameOf(v.memberId)).sort().join(', ') || 'No one yet.'}</p></details></div>)}
    </div>)}
    {el.status === 'closed' && (<div className="space-y-2"><p className="text-[11px] font-bold text-gray-600">{el.ballotCount} ballot(s) counted. Turnout {el.turnout} of {el.eligibleCount} eligible members.</p>{isOfficer && <button onClick={dlResults} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download results</button>}{isOfficer && <p className="text-[10px] font-bold text-gray-500">The Hub does not change anyone's position. Update the Registry once the winners are officially proclaimed.</p>}</div>)}
    {isOfficer && el.status !== 'voting' && <button onClick={async () => { if (!confirm('Delete this election and its candidates? Ballots are kept only if you do not delete them here.')) return; try { for (const sub of ['candidates', 'voters', 'ballots']) { const q = await getDocs(elecCol(el.id, sub)); for (const d of q.docs) await deleteDoc(d.ref); } await deleteDoc(elecDoc(el.id)); } catch (e) { notifyErr(e); } }} className="text-[10px] font-black uppercase text-red-600 underline">Delete election</button>}
  </div>);
};
const ElectionsView = ({ profile, members, isOfficer, standingBlocked, logAction }) => {
  const [list, setList] = useState([]); const [form, setForm] = useState({ title: '', description: '', positions: '' }); const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => { const u = onSnapshot(elecCol(), (sn) => setList(sn.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => ((tsDate(b.createdAt) || 0) - (tsDate(a.createdAt) || 0)))), () => {}); return () => u(); }, []);
  const visible = list.filter(e => isOfficer || e.status !== 'draft');
  const create = async (e) => { e.preventDefault(); const pos = form.positions.split('\n').map(x => x.trim()).filter(Boolean).map((x, i) => { const [t, n] = x.split('|'); return { id: 'p' + (i + 1), title: t.trim(), seats: Math.max(1, parseInt(n, 10) || 1) }; }); if (!form.title.trim() || !pos.length) return alert('Add a title and at least one position.'); setBusy(true); try { await addDoc(elecCol(), { title: form.title.trim(), description: form.description.trim(), positions: pos, status: 'draft', createdAt: serverTimestamp(), createdBy: profile.name, createdById: profile.memberId }); if (logAction) logAction('Election', 'Created ' + form.title.trim()); setForm({ title: '', description: '', positions: '' }); setOpen(false); } catch (err) { notifyErr(err); } finally { setBusy(false); } };
  const inp = "w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold outline-none focus:border-amber-400";
  return (<div className="space-y-6 animate-fadeIn text-[#3E2723] max-w-3xl mx-auto">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="font-serif text-4xl font-black uppercase">Elections</h3><p className="text-amber-600 font-bold text-xs uppercase">File your candidacy, vote, and see the results</p></div>{isOfficer && <button onClick={() => setOpen(!open)} className="bg-[#3E2723] text-[#FDB813] px-4 py-3 rounded-2xl font-black uppercase text-[10px]">New election</button>}</div>
    {isOfficer && open && (<form onSubmit={create} className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-3"><input className={inp} placeholder="Title, e.g. Executive Board Elections 2027" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /><textarea rows={3} className={inp} placeholder="Who may run and any rules (shown to everyone)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /><textarea rows={4} className={inp} placeholder={'Positions, one per line\nPresident\nVice President\nCommittee Heads | 3'} value={form.positions} onChange={e => setForm({ ...form, positions: e.target.value })} /><button disabled={busy} className="px-6 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-xs font-black uppercase">Create draft</button></form>)}
    {visible.length === 0 && <div className="bg-white p-10 rounded-[28px] border border-dashed border-amber-200 text-center text-xs font-bold text-gray-500 uppercase">No elections right now.</div>}
    {visible.map(el => <ElectionDetail key={el.id} el={el} profile={profile} members={members} isOfficer={isOfficer} standingBlocked={standingBlocked} logAction={logAction} />)}
  </div>);
};
const PUSH_PREFS = [['news', 'Announcements and new events'], ['reminders', 'Event reminders (the day before and the day of)'], ['voting', 'Elections: candidacy filing and voting']];
const deviceIdOf = () => { try { let d = localStorage.getItem('lba_device'); if (!d) { d = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem('lba_device', d); } return d; } catch (e) { return 'dev' + Math.random().toString(36).slice(2, 8); } };
const isIOSDevice = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => { try { return !!(window.navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)); } catch (e) { return false; } };
const swReg = async () => { const r = await navigator.serviceWorker.register('/firebase-messaging-sw.js'); await navigator.serviceWorker.ready; return r; };
const PhoneAlertsCard = ({ profile, isOfficer, isSuperAdmin, isStaff }) => {
  const [sup, setSup] = useState(null); const [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'denied'); const [mine, setMine] = useState(undefined); const [vapid, setVapid] = useState(undefined); const [vIn, setVIn] = useState(''); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const [q, setQ] = useState({ title: '', body: '', audience: 'all' }); const dev = deviceIdOf(); const tid = profile.memberId + '_' + dev; const tref = doc(db, 'artifacts', appId, 'public', 'data', 'pushTokens', tid);
  useEffect(() => { let off = false; (async () => { try { const ok = ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window) && await pushSupported(); if (!off) setSup(!!ok); } catch (e) { if (!off) setSup(false); } })(); return () => { off = true; }; }, []);
  useEffect(() => { const u = onSnapshot(tref, (sn) => setMine(sn.exists() ? sn.data() : null), () => setMine(null)); return () => u(); }, [tid]);
  useEffect(() => { getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'push')).then(sn => setVapid(sn.exists() ? (sn.data().vapidKey || '') : '')).catch(() => setVapid('')); }, []);
  const needInstall = isIOSDevice() && !isStandalone();
  const enable = async () => {
    setMsg(''); setBusy(true);
    try {
      if (!vapid) throw new Error('Alerts are not fully set up yet. A System Admin needs to add the web key below.');
      const r = await Notification.requestPermission(); setPerm(r); if (r !== 'granted') throw new Error('Alerts were not allowed. Open your browser or phone settings for this site and allow notifications, then try again.');
      const reg = await swReg(); const token = await getToken(getMessaging(app), { vapidKey: vapid, serviceWorkerRegistration: reg }); if (!token) throw new Error('Could not get an alert address for this device. Try again.');
      await setDoc(tref, { memberId: profile.memberId, name: profile.name || '', deviceId: dev, token, prefs: { news: true, reminders: true, voting: true, staff: true }, ua: String(navigator.userAgent).slice(0, 120), updatedAt: serverTimestamp() });
      setMsg('Alerts are on for this device.');
    } catch (e) { setMsg(e && e.message ? e.message : 'Could not turn on alerts.'); } finally { setBusy(false); }
  };
  const disable = async () => { setBusy(true); try { try { await deleteToken(getMessaging(app)); } catch (e) {} await deleteDoc(tref); setMsg('Alerts are off for this device.'); } catch (e) { notifyErr(e); } finally { setBusy(false); } };
  const setPref = async (k, v) => { try { await updateDoc(tref, { ['prefs.' + k]: v }); } catch (e) { notifyErr(e); } };
  const test = async () => { try { const reg = await swReg(); await reg.showNotification('Brewy says hi!', { body: 'Alerts work on this device.', icon: '/icon-192.png', badge: '/icon-192.png' }); } catch (e) { setMsg('Could not show a test alert on this device.'); } };
  const saveVapid = async () => { const v = vIn.trim(); if (v.length < 40) return alert('Paste the full Web Push key from Firebase.'); try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'push'), { vapidKey: v, updatedBy: profile.name || '' }, { merge: true }); setVapid(v); setVIn(''); setMsg('Key saved. Members can now turn alerts on.'); } catch (e) { notifyErr(e); } };
  const sendQ = async (e) => { e.preventDefault(); if (!q.title.trim() || !q.body.trim()) return alert('Add a title and a message.'); if (!confirm('Send this phone alert to ' + ({ all: 'all members who allow announcements', staff: 'all officers and committees', officers: 'officers only' }[q.audience]) + '?')) return; try { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'pushQueue'), { title: q.title.trim(), body: q.body.trim(), audience: q.audience, url: '/', createdBy: profile.name || '', createdById: profile.memberId, createdAt: serverTimestamp() }); setQ({ title: '', body: '', audience: 'all' }); setMsg('Alert queued. It goes out within a minute if the automatic sender is installed.'); } catch (err) { notifyErr(err); } };
  const on = !!mine && perm === 'granted'; const inp = 'w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold outline-none focus:border-amber-400';
  return (<div className="bg-white p-6 md:p-8 rounded-[40px] border-2 border-amber-100 shadow-md shadow-amber-900/10 space-y-4">
    <h4 className="font-black text-lg uppercase text-[#3E2723] flex items-center gap-2"><Bell size={20} className="text-amber-500"/> Phone alerts</h4>
    {sup === false && <p className="text-xs font-bold text-gray-600 bg-gray-50 rounded-xl p-3">This browser cannot receive phone alerts. Try Chrome on Android, or on iPhone add the Hub to your Home Screen first (Share, then Add to Home Screen) and open it from there.</p>}
    {sup && needInstall && <p className="text-xs font-bold text-amber-800 bg-amber-50 rounded-xl p-3">On iPhone: open this page in Safari, tap Share, choose Add to Home Screen, then open the Hub from your Home Screen and come back here to turn alerts on.</p>}
    {sup && !needInstall && (<>
      <div className="flex flex-wrap items-center gap-3"><p className="text-xs font-bold text-gray-700 flex-1 min-w-[200px]">{on ? 'Alerts are ON for this device.' : 'Get alerts on this phone, even when the Hub is closed.'}</p>
        {!on && <button disabled={busy || mine === undefined} onClick={enable} className="px-5 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase disabled:opacity-50">{busy ? 'Working...' : 'Turn on alerts'}</button>}
        {on && <><button onClick={test} className="px-4 py-2 rounded-full bg-white border border-amber-200 text-[10px] font-black uppercase">Send a test</button><button disabled={busy} onClick={disable} className="px-4 py-2 rounded-full bg-white border border-red-200 text-red-600 text-[10px] font-black uppercase">Turn off</button></>}</div>
      {perm === 'denied' && <p className="text-[11px] font-bold text-red-600">Notifications are blocked for this site. Allow them in your browser or phone settings, then try again.</p>}
      {on && (<div className="space-y-2 border-t border-amber-100 pt-3"><p className="text-[10px] font-black uppercase text-gray-400">Send me</p>{PUSH_PREFS.concat(isStaff ? [['staff', 'Officer and committee alerts: payments, excuse requests, sanction deadlines, and Hub checks at 8 AM and 8 PM']] : []).map(([k, l]) => (<label key={k} className="flex items-start gap-2 text-xs font-bold"><input type="checkbox" className="mt-0.5" checked={(mine.prefs || {})[k] !== false} onChange={e => setPref(k, e.target.checked)} /><span>{l}</span></label>))}</div>)}
      {vapid === '' && !isSuperAdmin && <p className="text-[11px] font-bold text-amber-800 bg-amber-50 rounded-xl p-3">Alerts are not fully set up yet. Ask a System Admin to finish the setup.</p>}
    </>)}
    {isSuperAdmin && (<details className="bg-gray-50 rounded-2xl p-4"><summary className="text-[10px] font-black uppercase text-gray-500 cursor-pointer">System Admin: web key {vapid ? '(saved)' : '(missing)'}</summary><div className="mt-3 space-y-2"><p className="text-[11px] font-bold text-gray-600">Firebase Console, Project settings, Cloud Messaging tab, Web Push certificates, press Generate key pair, then copy the Key pair here.</p><input className={inp} placeholder="Paste the Web Push key pair" value={vIn} onChange={e => setVIn(e.target.value)} /><button onClick={saveVapid} className="px-4 py-2 rounded-full bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Save key</button></div></details>)}
    {isOfficer && (<form onSubmit={sendQ} className="bg-amber-50 rounded-2xl p-4 space-y-2"><p className="text-[10px] font-black uppercase text-amber-800">Send a phone alert now (officers)</p><input className={inp} placeholder="Title" value={q.title} onChange={e => setQ({ ...q, title: e.target.value })} /><textarea rows={2} className={inp} placeholder="Message" value={q.body} onChange={e => setQ({ ...q, body: e.target.value })} /><div className="flex flex-wrap gap-2"><select className={inp + ' w-auto'} value={q.audience} onChange={e => setQ({ ...q, audience: e.target.value })}><option value="all">All members</option><option value="staff">Officers and committees</option><option value="officers">Officers only</option></select><button className="px-5 py-2 rounded-full bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Send alert</button></div></form>)}
    {msg && <p className="text-[11px] font-black text-amber-800">{msg}</p>}
  </div>);
};
const Login = ({ user, onLoginSuccess, initialError }) => {
  const [phone, setPhone] = useState(''); const [portal, setPortal] = useState('member'); const [notice, setNotice] = useState(''); const [gradYear, setGradYear] = useState(''); const [semsAsMember, setSemsAsMember] = useState(''); const [goodStanding, setGoodStanding] = useState(false); const [currentWork, setCurrentWork] = useState('');
  const [authMode, setAuthMode] = useState('login'); const [memberIdInput, setMemberIdInput] = useState(''); const [password, setPassword] = useState(''); const [confirmPassword, setConfirmPassword] = useState(''); const [firstName, setFirstName] = useState(''); const [middleInitial, setMiddleInitial] = useState(''); const [lastName, setLastName] = useState(''); const [email, setEmail] = useState(''); const [studentId, setStudentId] = useState(''); const [payerName, setPayerName] = useState(''); const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10)); const [program, setProgram] = useState(''); const [birthMonth, setBirthMonth] = useState(''); const [birthDay, setBirthDay] = useState(''); const [inputKey, setInputKey] = useState(''); const [registerCommittee, setRegisterCommittee] = useState(''); const [paymentMethod, setPaymentMethod] = useState(''); const [refNo, setRefNo] = useState(''); const [cashOfficerKey, setCashOfficerKey] = useState(''); const [membershipType, setMembershipType] = useState('new'); const [error, setError] = useState(initialError || ''); const [loading, setLoading] = useState(false); const [statusMessage, setStatusMessage] = useState(''); const [pendingProfile, setPendingProfile] = useState(null); const [hubSettings, setHubSettings] = useState({ registrationOpen: true, maintenanceMode: false, gcashNumber: '09953510850' }); const [secureKeys, setSecureKeys] = useState(null); const [showForgotModal, setShowForgotModal] = useState(false);
  useEffect(() => { if(initialError) setError(initialError); }, [initialError]);
  useEffect(() => { const unsubOps = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops'), (s) => s.exists() && setHubSettings(s.data()), (e) => {}); return () => unsubOps(); }, [user]);
  useEffect(() => { if (hubSettings.registrationOpen !== true && authMode === 'register') setAuthMode('login'); }, [hubSettings.registrationOpen, authMode]);
  useEffect(() => { if (hubSettings.allowedPayment === 'gcash_only' && paymentMethod !== 'gcash') setPaymentMethod('gcash'); }, [hubSettings.allowedPayment, paymentMethod]);
  const finishSignup = async (mid, pw, hadKey) => { const cu = auth.currentUser; await linkWithCredential(cu, EmailAuthProvider.credential(authEmail(mid), authPw(pw))); await cu.getIdToken(true); const regDoc = doc(db, 'artifacts', appId, 'public', 'data', 'registry', mid); if (hadKey) { try { await updateDoc(regDoc, { regKey: deleteField() }); } catch (e) {} } const snap = await getDoc(regDoc); return snap.data(); };
  const handleAuth = async (e) => { e.preventDefault(); if (loading) return; setError(''); setLoading(true); setStatusMessage('Authenticating...'); const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("Request timed out.")), 60000)); try { await Promise.race([ (async () => { let currentUser = user || auth.currentUser; if (!currentUser && authMode !== 'login') { const result = await signInAnonymously(auth); currentUser = result.user; } let liveOps = hubSettings; if (authMode !== 'login' && authMode !== 'alumni_apply') { try { const os = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops')); if (os.exists()) { liveOps = os.data(); setHubSettings(liveOps); } } catch (oe) {} } if (authMode !== 'login' && authMode !== 'alumni_apply' && liveOps.registrationOpen !== true) throw new Error("Registration is currently closed. Please contact an officer."); if (authMode === 'register') { if (password !== confirmPassword) throw new Error("Passwords mismatch."); if (password.length < 8) throw new Error("Please use a password of at least 8 characters."); if (!birthMonth || !birthDay) throw new Error("Birthday required."); if (!isValidStudentId(studentId)) throw new Error("Please enter your LPU Student ID number (letters, numbers and dashes only)."); if (!isAllowedEmail(email)) throw new Error(EMAIL_RULE_MSG); if (!isValidPhone(phone)) throw new Error("Please enter a valid mobile number (10 to 13 digits, for example 09171234567)."); try { const dup = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'studentIds', studentId.trim().toUpperCase())); if (dup.exists()) throw new Error("This Student ID is already registered. Use your Member ID to log in, or contact an officer."); } catch (dupErr) { if (dupErr && /already registered/.test(dupErr.message || '')) throw dupErr; } setStatusMessage('Verifying details...'); let pc = 'Member', st = 'Member', role = 'member', pay = 'unpaid', finalMembershipType = membershipType; const applyKind = (kind) => { pc = 'Member'; st = 'Member'; role = 'member'; pay = 'unpaid'; finalMembershipType = membershipType; if (kind === 'officer') { pc = 'Officer'; role = 'admin'; pay = 'exempt'; } else if (kind === 'head') { pc = 'Committee'; st = 'Committee Head'; pay = 'exempt'; } else if (kind === 'comm') { pc = 'Committee'; st = 'Committee Member'; pay = 'exempt'; } else if (kind === 'bypass') { pay = 'exempt'; } if (pc !== 'Member') finalMembershipType = 'renewal'; }; setStatusMessage('Finalizing registration...'); const registryRef = collection(db, 'artifacts', appId, 'public', 'data', 'registry'); const counterRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'counters'); let fallbackCount = 0; try { const allDocs = await getDocs(registryRef); if (!allDocs.empty) { let maxIdNum = 0; allDocs.forEach(d => { const mId = d.data().memberId; const match = mId?.match(/-(\d)(\d{4,})C?$/); if (match && match[2]) { const num = parseInt(match[2], 10); if (num > maxIdNum) maxIdNum = num; } }); fallbackCount = maxIdNum; } } catch(e) {} const runReg = async () => await runTransaction(db, async (transaction) => { const counterSnap = await transaction.get(counterRef); let nextCount; const storedCount = counterSnap.exists() ? (counterSnap.data().memberCount || 0) : 0; nextCount = Math.max(storedCount, fallbackCount) + 1; let assignedId = generateLBAId(pc, nextCount - 1); let memberRef = doc(registryRef, assignedId); let memberSnap = await transaction.get(memberRef); let attempts = 0; while(memberSnap.exists() && attempts < 20) { nextCount++; assignedId = generateLBAId(pc, nextCount - 1); memberRef = doc(registryRef, assignedId); memberSnap = await transaction.get(memberRef); attempts++; } if(memberSnap.exists()) throw new Error("System busy."); const meta = getMemberIdMeta(); const profileData = { uid: currentUser.uid, name: `${firstName} ${middleInitial ? middleInitial + '. ' : ''}${lastName}`.toUpperCase(), firstName: firstName.toUpperCase(), middleInitial: middleInitial.toUpperCase(), lastName: lastName.toUpperCase(), email: email.trim().toLowerCase(), phone: phone.trim(), studentId: studentId.trim().toUpperCase(), program, birthMonth: parseInt(birthMonth), birthDay: parseInt(birthDay), positionCategory: pc, specificTitle: st, committee: registerCommittee, memberId: assignedId, role, status: 'active', paymentStatus: pay, lastRenewedSem: meta.sem, lastRenewedSY: meta.sy, membershipType: finalMembershipType, joinedDate: new Date().toISOString(), ...(inputKey ? { regKey: inputKey.trim().toUpperCase() } : {}) }; if (pc !== 'Member' || pay === 'exempt') { transaction.set(memberRef, profileData); transaction.set(doc(db, 'artifacts', appId, 'public', 'data', 'studentIds', profileData.studentId), { memberId: assignedId, at: new Date().toISOString() }); transaction.set(counterRef, { memberCount: nextCount }, { merge: true }); return profileData; } else { return profileData; } }); let newProfile = null; for (const kind of (inputKey ? ['officer', 'head', 'comm', 'bypass'] : [null])) { applyKind(kind); try { newProfile = await runReg(); break; } catch (kerr) { if (!kind || !/permission|insufficient/i.test(String((kerr && kerr.message) || ''))) throw kerr; } } if (!newProfile) throw new Error("Invalid key. Please check it with an officer."); if (pc !== 'Member' || newProfile.paymentStatus === 'exempt') { const fin = await finishSignup(newProfile.memberId, password, !!inputKey); localStorage.setItem('lba_profile', JSON.stringify(fin)); onLoginSuccess(fin); } else { setPendingProfile(newProfile); setAuthMode('payment'); } } else if (authMode === 'alumni_apply') {
      if (!firstName.trim() || !lastName.trim()) throw new Error("Please enter your full name.");
      if (password !== confirmPassword) throw new Error("Passwords mismatch."); if (password.length < 8) throw new Error("Please use a password of at least 8 characters.");
      if (!isValidStudentId(studentId)) throw new Error("Please enter the LPU Student ID number you had as a student (letters, numbers and dashes only).");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new Error("Please enter a valid email address."); if (!isValidPhone(phone)) throw new Error("Please enter a valid mobile number (10 to 13 digits, for example 09171234567).");
      if (!program) throw new Error("Please select the program you graduated from.");
      const gy = parseInt(gradYear, 10); if (!(gy >= 1990 && gy <= new Date().getFullYear())) throw new Error("Please enter the year you graduated.");
      const sems = parseInt(semsAsMember, 10); if (!(sems >= 2)) throw new Error("Alumni must have been LBA members for at least 2 consecutive semesters.");
      if (!goodStanding) throw new Error("Please confirm that you left LBA in good standing.");
      try { const dup = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'studentIds', studentId.trim().toUpperCase())); if (dup.exists()) throw new Error("This Student ID is already registered. If you were an LBA member, ask an officer to move your account to Alumni."); } catch (de) { if (de && /already registered/.test(de.message || '')) throw de; }
      setStatusMessage('Submitting your application...');
      const registryRef = collection(db, 'artifacts', appId, 'public', 'data', 'registry'); const counterRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'counters');
      const appData = await runTransaction(db, async (transaction) => { const counterSnap = await transaction.get(counterRef); let nextCount = (counterSnap.exists() ? (counterSnap.data().memberCount || 0) : 0) + 1; let assignedId = generateLBAId('Alumni', nextCount - 1); let memberRef = doc(registryRef, assignedId); let memberSnap = await transaction.get(memberRef); let attempts = 0; while (memberSnap.exists() && attempts < 20) { nextCount++; assignedId = generateLBAId('Alumni', nextCount - 1); memberRef = doc(registryRef, assignedId); memberSnap = await transaction.get(memberRef); attempts++; } if (memberSnap.exists()) throw new Error("System busy. Please try again."); const meta = getMemberIdMeta(); const data = { uid: currentUser.uid, name: `${firstName} ${middleInitial ? middleInitial + '. ' : ''}${lastName}`.toUpperCase(), firstName: firstName.toUpperCase(), middleInitial: middleInitial.toUpperCase(), lastName: lastName.toUpperCase(), email: email.trim().toLowerCase(), phone: phone.trim(), studentId: studentId.trim().toUpperCase(), program, positionCategory: 'Alumni', specificTitle: 'Alumni Member', alumniTier: 'General Alumni Member', committee: '', memberId: assignedId, role: 'member', status: 'active', paymentStatus: 'exempt', approval: 'pending', gradYear: gy, semestersAsMember: sems, goodStandingConfirmed: true, currentWork: currentWork.trim(), lastRenewedSem: meta.sem, lastRenewedSY: meta.sy, membershipType: 'renewal', joinedDate: new Date().toISOString() }; transaction.set(memberRef, data); transaction.set(doc(db, 'artifacts', appId, 'public', 'data', 'studentIds', data.studentId), { memberId: assignedId, at: new Date().toISOString() }); transaction.set(counterRef, { memberCount: nextCount }, { merge: true }); return data; });
      await linkWithCredential(auth.currentUser, EmailAuthProvider.credential(authEmail(appData.memberId), authPw(password))); await signOut(auth);
      setAuthMode('login'); setPortal('alumni'); setPassword(''); setConfirmPassword(''); setFirstName(''); setLastName(''); setMiddleInitial(''); setStudentId(''); setEmail(''); setProgram(''); setPhone(''); setGradYear(''); setSemsAsMember(''); setCurrentWork(''); setGoodStanding(false);
      setNotice(`Application received! Your Member ID is ${appData.memberId}. An officer will review it, and you can log in here once it is approved.`);
    } else if (authMode === 'payment') { setStatusMessage('Processing...'); if (paymentMethod === 'cash' && liveOps.allowedPayment === 'gcash_only') throw new Error("Cash payments are not being accepted right now. Please pay through GCash."); if (paymentMethod === 'cash' && !cashOfficerKey.trim()) throw new Error("Please enter the cash key from an officer."); const payFee = pendingProfile?.membershipType === 'renewal' ? 50 : 100; let payRecord; if (paymentMethod === 'gcash') { const ref = cleanRef(refNo); if (ref.length !== 13) throw new Error("A GCash reference number has 13 digits. Please copy it exactly from your GCash receipt."); if (!payerName.trim()) throw new Error("Please enter the name of the GCash sender."); if (!payDate) throw new Error("Please enter the date you paid."); if (await isRefUsed(ref)) throw new Error("This reference number has already been used. Please check your receipt or contact an officer."); payRecord = { paymentStatus: 'pending', paymentDetails: { method: 'gcash', refNo: ref, payerName: payerName.trim().toUpperCase(), paidDate: payDate, amount: payFee, purpose: 'new', submittedAt: new Date().toISOString() }, refHistory: [ref] }; } else { payRecord = { paymentStatus: 'paid', cashKey: cashOfficerKey.trim().toUpperCase(), paymentDetails: { method: 'cash', refNo: 'CASH', amount: payFee, purpose: 'new', submittedAt: new Date().toISOString() } }; } const registryRef = collection(db, 'artifacts', appId, 'public', 'data', 'registry'); const counterRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'counters'); let fallbackCount = 0; try { const allDocs = await getDocs(registryRef); if (!allDocs.empty) { allDocs.forEach(d => { const mId = d.data().memberId; const match = mId?.match(/-(\d)(\d{4,})C?$/); if (match && match[2]) { const num = parseInt(match[2], 10); if (num > fallbackCount) fallbackCount = num; } }); } } catch(e) {} const finalProfile = await runTransaction(db, async (transaction) => { const counterSnap = await transaction.get(counterRef); let nextCount = Math.max(counterSnap.exists() ? (counterSnap.data().memberCount || 0) : 0, fallbackCount) + 1; let assignedId = generateLBAId(pendingProfile.positionCategory, nextCount - 1); let memberRef = doc(registryRef, assignedId); let memberSnap = await transaction.get(memberRef); let attempts = 0; while(memberSnap.exists() && attempts < 20) { nextCount++; assignedId = generateLBAId(pendingProfile.positionCategory, nextCount - 1); memberRef = doc(registryRef, assignedId); memberSnap = await transaction.get(memberRef); attempts++; } if(memberSnap.exists()) throw new Error("System busy."); const finalData = { ...pendingProfile, uid: auth.currentUser.uid, memberId: assignedId, ...payRecord }; transaction.set(memberRef, finalData); transaction.set(doc(db, 'artifacts', appId, 'public', 'data', 'studentIds', String(finalData.studentId).toUpperCase()), { memberId: assignedId, at: new Date().toISOString() }); if (payRecord.paymentDetails.method === 'gcash') transaction.set(doc(db, 'artifacts', appId, 'public', 'data', 'payrefs', payRecord.paymentDetails.refNo), { memberId: assignedId, at: new Date().toISOString() }); transaction.set(counterRef, { memberCount: nextCount }, { merge: true }); return finalData; }); const finP = await finishSignup(finalProfile.memberId, password, false); localStorage.setItem('lba_profile', JSON.stringify(finP)); onLoginSuccess(finP); } else { const typed = memberIdInput.trim(); if (typed.includes('@')) throw new Error("Please log in with your LBA Member ID, not your email address. It looks like LBA2526-20001. Your Member ID was shown when you registered and is on your dashboard. Can't find it? Ask any officer."); if (/^\d{6,}$/.test(typed.replace(/-/g, ''))) throw new Error("That looks like your LPU Student ID. Please log in with your LBA Member ID instead. It starts with LBA, like LBA2526-20001. Can't find it? Ask any officer."); if (!/^LBA/i.test(typed)) throw new Error("Your Member ID starts with LBA, for example LBA2526-20001 ."); setStatusMessage('Logging in...'); const mid = memberIdInput.trim().toUpperCase(); if (!mid) throw new Error("Please enter your Member ID."); const regDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'registry', mid); let ver = 0; try { const inf = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'authinfo', mid)); if (inf.exists()) ver = Number(inf.data().v) || 0; } catch (ie) {} let signedIn = false; try { await signInWithEmailAndPassword(auth, authEmail(mid, ver), authPw(password)); signedIn = true; } catch (se) { const code = (se && se.code) || ''; if (code === 'auth/too-many-requests') throw new Error("Too many attempts. Please wait a few minutes and try again."); if (code === 'auth/network-request-failed') throw new Error("Network problem. Please check your connection."); if (code === 'auth/operation-not-allowed') throw new Error("Secure login is not switched on yet. Ask the super admin to enable Email/Password sign-in in Firebase."); } if (!signedIn) { let cu = auth.currentUser; if (!cu || !cu.isAnonymous) { cu = (await signInAnonymously(auth)).user; } let legacy = null; try { const ls = await getDoc(regDocRef); if (ls.exists()) legacy = ls.data(); } catch (le) {} if (!legacy || !legacy.password || legacy.password !== password) throw new Error("Incorrect Member ID or password."); await linkWithCredential(cu, EmailAuthProvider.credential(authEmail(mid, ver), authPw(password))); await updateDoc(regDocRef, { uid: cu.uid, password: deleteField(), authMigrated: true }); } await auth.currentUser.getIdToken(true); const snap = await getDoc(regDocRef); if (!snap.exists()) throw new Error("Member record not found."); const userData = snap.data(); if (userData.approval === 'pending') { await signOut(auth); throw new Error("Your alumni application is still being reviewed by the officers. You can log in once it is approved."); } if (userData.approval === 'rejected') { await signOut(auth); throw new Error("Your alumni application was not approved." + (userData.rejectedReason ? " Reason: " + userData.rejectedReason : " Please contact an officer.")); } if (portal === 'staff' && userData.role !== 'superadmin' && userData.status !== 'active') { await signOut(auth); throw new Error("Only active officers and committee members can log in here. Your account is marked " + (userData.status || 'inactive') + ". Please contact an officer."); } const grp = loginTabOf(userData); if (grp !== portal) { const where = PORTALS.find(x => x.id === grp) || PORTALS[0]; await signOut(auth); throw new Error(`This account belongs to the "${where.label}" login. Please switch to that tab.`); } localStorage.setItem('lba_profile', JSON.stringify(userData)); onLoginSuccess(userData); } })(), timeout ]); } catch (err) { setError(/permission|insufficient/i.test(err.message || '') ? (authMode === 'payment' && paymentMethod === 'cash' ? "Invalid Cash Key." : (authMode === 'register' ? "Invalid key, or the registration could not be completed. Please check and try again." : "Not allowed. Please try again or contact an officer.")) : (err.message.includes("database") ? "Database missing." : err.message)); } finally { setLoading(false); setStatusMessage(''); }
  };
  const activeBtnClass = "flex-1 p-4 rounded-2xl border font-black uppercase text-[10px] bg-[#3E2723] text-[#FDB813]";
  const inactiveBtnClass = "flex-1 p-4 rounded-2xl border font-black uppercase text-[10px] bg-amber-50 text-amber-900";
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDFBF7] p-4 text-[#3E2723] relative">
      {hubSettings.maintenanceMode && (<div className="absolute top-0 left-0 right-0 z-[101]"><MaintenanceBanner /></div>)}
      {showForgotModal && (<div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md"><div className="bg-white rounded-[40px] max-w-sm w-full p-10 shadow-2xl border-t-[12px] border-[#FDB813] text-center"><LifeBuoy size={32} className="mx-auto mb-6 text-amber-600"/><h4 className="font-serif text-2xl font-black uppercase">Account Recovery</h4><p className="text-sm font-medium text-amber-950 mt-4">Forgot your password or Member ID? Contact any officer through Messenger.</p><p className="text-[11px] font-bold text-gray-500 mt-3">Send your full name and LPU Student ID so an officer can verify you and reset your account.</p><a href="https://m.me/lpubaristas.official" target="_blank" rel="noreferrer" className="block w-full mt-6 bg-[#FDB813] text-[#3E2723] py-4 rounded-2xl font-black uppercase text-[10px] hover:bg-amber-400">Message an Officer on Messenger</a><button onClick={() => setShowForgotModal(false)} className="w-full mt-3 bg-[#3E2723] text-[#FDB813] py-4 rounded-2xl font-black uppercase text-[10px]">Close</button></div></div>)}
      <div className="bg-white p-10 rounded-[48px] shadow-2xl max-w-md w-full border-t-[12px] border-[#3E2723] mt-8">
        <div className="flex flex-col items-center mb-10 text-center"><img src={getDirectLink(ORG_LOGO_URL)} alt="LBA" className="w-32 h-32 object-contain mb-4" /><h1 className="font-serif text-xl font-black uppercase">LPU Baristas' Association</h1><p className="text-[#FDB813] font-black tracking-[0.3em] text-[10px] bg-[#3E2723] px-4 py-1 rounded-full mt-2 uppercase">KAPERATA HUB</p></div>
        <div className="grid grid-cols-3 gap-1 bg-amber-50 p-1 rounded-2xl mb-2">{PORTALS.map(pt => (<button key={pt.id} type="button" onClick={() => { setPortal(pt.id); setAuthMode('login'); setError(''); setNotice(''); setInputKey(''); }} className={`py-3 px-1 rounded-xl text-[9px] font-black uppercase leading-tight transition-all ${portal === pt.id ? 'bg-[#3E2723] text-[#FDB813] shadow' : 'text-amber-900 hover:bg-amber-100'}`}>{pt.short}</button>))}</div>
        <p className="text-center text-[10px] font-bold text-gray-400 uppercase mb-6">{(PORTALS.find(x => x.id === portal) || {}).blurb}</p>
        {notice && <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-xl text-center text-xs font-bold">{notice}</div>}
        {error && <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-xl text-center text-xs font-bold">{error}</div>}
        <form onSubmit={handleAuth} className="space-y-4">
          {authMode === 'login' && (
            <div className="space-y-3"><div><input type="text" required placeholder="LBA Member ID  (e.g. LBA2526-20001)" autoCapitalize="characters" autoComplete="username" className="w-full p-4 border border-amber-200 rounded-2xl font-bold uppercase text-xs" value={memberIdInput} onChange={(e) => setMemberIdInput(e.target.value.toUpperCase().replace(/\s/g, ''))} /><p className="text-[10px] font-bold text-gray-500 mt-1 ml-2">Use your <span className="text-amber-700">LBA Member ID</span> (starts with LBA), not your email or LPU Student ID.</p></div><input type="password" required placeholder="Password" className="w-full p-4 border border-amber-200 rounded-2xl font-bold text-xs" value={password} onChange={(e) => setPassword(e.target.value)} /><div className="flex justify-end pr-2"><button type="button" onClick={() => setShowForgotModal(true)} className="text-[10px] font-black uppercase text-amber-600 hover:text-amber-800">Forgot Password?</button></div></div>
          )}
          {authMode === 'register' && (
            <div className="space-y-3">
              <div className="grid grid-cols-5 gap-2"><input type="text" required placeholder="FIRST" className="col-span-2 p-3 border border-amber-200 rounded-xl outline-none text-xs font-bold uppercase" value={firstName} onChange={(e) => setFirstName(e.target.value.toUpperCase())} /><input type="text" placeholder="MI" maxLength="1" className="p-3 border border-amber-200 rounded-xl outline-none text-xs text-center font-bold uppercase" value={middleInitial} onChange={(e) => setMiddleInitial(e.target.value.toUpperCase())} /><input type="text" required placeholder="LAST" className="col-span-2 p-3 border border-amber-200 rounded-xl outline-none text-xs font-bold uppercase" value={lastName} onChange={(e) => setLastName(e.target.value.toUpperCase())} /></div>
              <input type="text" required placeholder="LPU Student ID No." autoComplete="off" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold uppercase" value={studentId} onChange={(e) => setStudentId(e.target.value)} />
              <input type="email" required placeholder="LPU network email or Gmail" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={email} onChange={(e) => setEmail(e.target.value)} />
              <p className="text-[9px] text-gray-400 font-bold -mt-1 ml-1">Use your LPU network email (name@lpu.edu.ph) or a Gmail address.</p>
              <input type="tel" required placeholder="Mobile number (e.g. 09171234567)" autoComplete="tel" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <div className="grid grid-cols-2 gap-2"><select required className="p-3 border border-amber-200 rounded-xl text-xs font-black uppercase" value={program} onChange={(e) => setProgram(e.target.value)}><option value="">Select Program</option>{REG_PROGRAMS.map(p => <option key={p} value={p}>{p === "FACULTY" ? "Faculty / Adviser (no program)" : p}</option>)}</select><select required className="p-3 border border-amber-200 rounded-xl text-xs font-black uppercase" value={membershipType} onChange={(e) => setMembershipType(e.target.value)}><option value="new">New Member</option><option value="renewal">Renewal</option></select></div>
              <div className="grid grid-cols-2 gap-2"><select required className="p-3 border border-amber-200 rounded-xl text-xs font-black uppercase" value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)}><option value="">Birth Month</option>{MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select><input type="number" required min="1" max="31" placeholder="Day" className="p-3 border border-amber-200 rounded-xl text-xs font-bold" value={birthDay} onChange={(e) => setBirthDay(e.target.value)} /></div>
              <input type="password" required placeholder="Password" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={password} onChange={(e) => setPassword(e.target.value)} /><input type="password" required placeholder="Confirm Password" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              {portal === 'staff' && (<div className="space-y-2"><input type="text" required placeholder="Leader Key" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold uppercase" value={inputKey} onChange={(e) => setInputKey(e.target.value.toUpperCase())} />{inputKey && (<select className="w-full p-3 border border-amber-200 rounded-xl text-xs font-black uppercase" value={registerCommittee} onChange={(e) => setRegisterCommittee(e.target.value)}><option value="">Select Committee</option>{COMMITTEES_INFO.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>)}</div>)}
            </div>
          )}
          {authMode === 'alumni_apply' && (
            <div className="space-y-3">
              <p className="text-[10px] font-bold text-gray-500 text-center">Alumni applications are reviewed by the officers. You can log in once it is approved.</p>
              <div className="grid grid-cols-5 gap-2"><input type="text" required placeholder="FIRST" className="col-span-2 p-3 border border-amber-200 rounded-xl outline-none text-xs font-bold uppercase" value={firstName} onChange={(e) => setFirstName(e.target.value.toUpperCase())} /><input type="text" placeholder="MI" maxLength="1" className="p-3 border border-amber-200 rounded-xl outline-none text-xs text-center font-bold uppercase" value={middleInitial} onChange={(e) => setMiddleInitial(e.target.value.toUpperCase())} /><input type="text" required placeholder="LAST" className="col-span-2 p-3 border border-amber-200 rounded-xl outline-none text-xs font-bold uppercase" value={lastName} onChange={(e) => setLastName(e.target.value.toUpperCase())} /></div>
              <input type="text" required placeholder="LPU Student ID No. (as a student)" autoComplete="off" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold uppercase" value={studentId} onChange={(e) => setStudentId(e.target.value)} />
              <input type="email" required placeholder="Email address (any)" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input type="tel" required placeholder="Mobile number (e.g. 09171234567)" autoComplete="tel" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <select required className="w-full p-3 border border-amber-200 rounded-xl text-xs font-black uppercase" value={program} onChange={(e) => setProgram(e.target.value)}><option value="">Program you graduated from</option>{PROGRAMS.map(p => <option key={p} value={p}>{p}</option>)}</select>
              <div className="grid grid-cols-2 gap-2"><input type="number" required min="1990" max={new Date().getFullYear()} placeholder="Year graduated" className="p-3 border border-amber-200 rounded-xl text-xs font-bold" value={gradYear} onChange={(e) => setGradYear(e.target.value)} /><input type="number" required min="2" placeholder="Semesters as LBA member" className="p-3 border border-amber-200 rounded-xl text-xs font-bold" value={semsAsMember} onChange={(e) => setSemsAsMember(e.target.value)} /></div>
              <input type="text" placeholder="Where do you work now? (optional)" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={currentWork} onChange={(e) => setCurrentWork(e.target.value)} />
              <input type="password" required placeholder="Password" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={password} onChange={(e) => setPassword(e.target.value)} /><input type="password" required placeholder="Confirm Password" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              <label className="flex items-start gap-2 text-[10px] font-bold text-gray-600"><input type="checkbox" className="mt-0.5" checked={goodStanding} onChange={(e) => setGoodStanding(e.target.checked)} /> I was an LBA member for at least two consecutive semesters and left in good standing (no unpaid dues, unreturned equipment or major infractions).</label>
            </div>
          )}
          {authMode === 'payment' && (
            <div className="space-y-4">
               <p className="text-center font-black text-sm uppercase text-[#3E2723]">Total Fee: ₱{pendingProfile?.membershipType === 'renewal' ? "50.00" : "100.00"}</p>
               <div className="flex gap-2"><button type="button" onClick={() => setPaymentMethod('gcash')} className={paymentMethod === 'gcash' ? activeBtnClass : inactiveBtnClass}>GCash</button>{hubSettings.allowedPayment !== 'gcash_only' && <button type="button" onClick={() => setPaymentMethod('cash')} className={paymentMethod === 'cash' ? activeBtnClass : inactiveBtnClass}>Cash</button>}</div>
               <div className="p-4 bg-amber-50 rounded-2xl text-[10px] font-black text-amber-900 text-center uppercase">{paymentMethod === 'gcash' ? `GCash: +63${hubSettings.gcashNumber || '9063751402'}` : "Provide Daily Cash Key"}</div>
               <input type="text" required placeholder={paymentMethod === 'gcash' ? "13-digit GCash Reference No." : "Daily Cash Key"} className="w-full p-3 border border-amber-200 rounded-xl outline-none text-xs uppercase" value={paymentMethod === 'gcash' ? refNo : cashOfficerKey} onChange={e => paymentMethod === 'gcash' ? setRefNo(e.target.value) : setCashOfficerKey(e.target.value.toUpperCase())} />
               {paymentMethod === 'gcash' && (<><input type="text" required placeholder="Name of the GCash sender" className="w-full p-3 border border-amber-200 rounded-xl outline-none text-xs uppercase" value={payerName} onChange={e => setPayerName(e.target.value)} /><div><label className="text-[9px] font-bold text-gray-400 uppercase ml-1">Date you paid</label><input type="date" required max={new Date().toISOString().slice(0, 10)} className="w-full p-3 border border-amber-200 rounded-xl outline-none text-xs" value={payDate} onChange={e => setPayDate(e.target.value)} /></div><p className="text-[9px] text-gray-500 font-bold text-center">An officer checks every GCash payment against the GCash records. Your access stays limited until it is confirmed.</p></>)}
               <button type="button" onClick={() => setAuthMode('register')} className="w-full text-xs font-bold text-gray-500 hover:text-[#3E2723] underline">Back to Registration</button>
            </div>
          )}
          <button type="submit" disabled={loading} className="w-full bg-[#3E2723] text-[#FDB813] py-5 rounded-2xl hover:bg-black transition-all font-black uppercase flex justify-center items-center gap-2 text-xs">{loading ? <div className="flex items-center gap-2"><Loader2 className="animate-spin" size={20}/><span className="text-[10px]">{statusMessage}</span></div> : (authMode === 'payment' ? 'Complete' : authMode === 'register' ? 'Register' : authMode === 'alumni_apply' ? 'Submit Application' : 'Enter Hub')}</button>
        </form>
        {authMode !== 'payment' && (<p className="text-center mt-6 text-[10px] text-amber-800 uppercase font-black">{authMode === 'login' ? (
          portal === 'alumni' ? <button onClick={() => { setAuthMode('alumni_apply'); setError(''); setNotice(''); }} className="ml-2 text-[#3E2723] underline decoration-[#FDB813] decoration-4 underline-offset-8">Graduated? Apply for Alumni Membership</button>
          : hubSettings.registrationOpen !== true ? (<span className="ml-2 text-gray-500">Registration is currently closed.</span>)
          : portal === 'staff' ? <button onClick={() => { setAuthMode('register'); setError(''); setNotice(''); }} className="ml-2 text-[#3E2723] underline decoration-[#FDB813] decoration-4 underline-offset-8">Have a Leader Key? Register</button>
          : <button onClick={() => { setAuthMode('register'); setError(''); setNotice(''); }} className="ml-2 text-[#3E2723] underline decoration-[#FDB813] decoration-4 underline-offset-8">Not Yet Registered? Brew With Us!</button>
        ) : <button onClick={() => { setAuthMode('login'); setError(''); }} className="ml-2 text-[#3E2723] underline decoration-[#FDB813] decoration-4 underline-offset-8">Back to Login</button>}</p>)}
      </div>
      <DataPrivacyFooter />
    </div>
  );
};

const Dashboard = ({ user, profile, setProfile, logout }) => {
  const [sanctions, setSanctions] = useState([]); const [excuses, setExcuses] = useState([]); const [standingCfg, setStandingCfg] = useState(null); const [cfgForm, setCfgForm] = useState({ semStart: '', semEnd: '' }); const [sanTab, setSanTab] = useState('board'); const [sanSearch, setSanSearch] = useState(''); const [sanFilter, setSanFilter] = useState('open'); const [sanForm, setSanForm] = useState({ member: '', memberId: '', category: 'Misconduct', tier: '1', offense: '', incidentDate: ymd(new Date()), eventId: '', description: '', incidentNo: '', caseNo: '', nteNo: '', nteDate: '', minutesRef: '' }); const [sanBusy, setSanBusy] = useState(false); const [decOpen, setDecOpen] = useState(null); const [decF, setDecF] = useState({}); const [exForm, setExForm] = useState({ eventId: '', reason: '', proof: '' }); const [exBusy, setExBusy] = useState(false); const [exNotes, setExNotes] = useState({}); const [exTab, setExTab] = useState('pending');
  const [view, setView] = useState(portalOf(profile) === 'staff' ? 'overview' : 'home'); const [openGroups, setOpenGroups] = useState({}); const [termTab, setTermTab] = useState('overview'); const [bdgTab, setBdgTab] = useState('member'); const [bdgSearch, setBdgSearch] = useState(''); const [bdgOpen, setBdgOpen] = useState(null); const [feedbackList, setFeedbackList] = useState([]); const [fbForm, setFbForm] = useState({ rating: 0, category: 'Suggestion', message: '', anonymous: false }); const [fbBusy, setFbBusy] = useState(false); const [fbFilter, setFbFilter] = useState('all'); const [attTab, setAttTab] = useState('member'); const [attSearch, setAttSearch] = useState(''); const [attFilter, setAttFilter] = useState('all'); const [attOpen, setAttOpen] = useState(null); const [badgeDefs, setBadgeDefs] = useState(DEFAULT_BADGES); const [badgeForm, setBadgeForm] = useState({ id: '', name: '', icon: '', desc: '', kind: 'manual', value: '' }); const [badgeBusy, setBadgeBusy] = useState(false); const [migBusy, setMigBusy] = useState(false); const [migFails, setMigFails] = useState({}); const [migMsg, setMigMsg] = useState(''); const [inventory, setInventory] = useState([]); const [showInvForm, setShowInvForm] = useState(false); const [invForm, setInvForm] = useState(EMPTY_ITEM); const [editingInv, setEditingInv] = useState(null); const [invSearch, setInvSearch] = useState(''); const [officerForm, setOfficerForm] = useState(EMPTY_OFFICER_FORM); const [videoSettings, setVideoSettings] = useState(null); const [videoForm, setVideoForm] = useState({ required: false, intro: { title: '', url: '', minSeconds: 60 }, orientation: { title: '', url: '', minSeconds: 120 } }); const [gateSkipped, setGateSkipped] = useState(false); const [bdayCursor, setBdayCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; }); const [bdaySel, setBdaySel] = useState(null); const [renewalPayer, setRenewalPayer] = useState(''); const [renewalPayDate, setRenewalPayDate] = useState(() => new Date().toISOString().slice(0, 10)); const [members, setMembers] = useState([]); const [events, setEvents] = useState([]); const [announcements, setAnnouncements] = useState([]); const [suggestions, setSuggestions] = useState([]); const [committeeApps, setCommitteeApps] = useState([]); const [userApplications, setUserApplications] = useState([]); const [tasks, setTasks] = useState([]); const [projects, setProjects] = useState([]); const [expandedProjectId, setExpandedProjectId] = useState(null); const [logs, setLogs] = useState([]); const [polls, setPolls] = useState([]); const [seriesPosts, setSeriesPosts] = useState([]); const [newPoll, setNewPoll] = useState({ question: '', options: ['', ''] }); const [showPollForm, setShowPollForm] = useState(false); const [newSeriesPost, setNewSeriesPost] = useState({ title: '', imageUrls: [''], caption: '' }); const [showSeriesForm, setShowSeriesForm] = useState(false); const [editingSeriesId, setEditingSeriesId] = useState(null); const [showProjectForm, setShowProjectForm] = useState(false); const [newProject, setNewProject] = useState({ title: '', description: '', deadline: '', projectHeadId: '', projectHeadName: '' }); const [editingProject, setEditingProject] = useState(null); const [hubSettings, setHubSettings] = useState({ registrationOpen: true, renewalOpen: true, maintenanceMode: false, renewalMode: false, allowedPayment: 'gcash_only', gcashNumber: '09063751402' }); const [secureKeys, setSecureKeys] = useState({ officerKey: '', headKey: '', commKey: '' }); const [legacyContent, setLegacyContent] = useState({ body: "Loading association history...", achievements: [], imageSettings: { objectFit: 'cover', objectPosition: 'center' } }); const [mobileMenuOpen, setMobileMenuOpen] = useState(false); const [masterclassData, setMasterclassData] = useState({ certTemplate: '', moduleAttendees: { 1: [], 2: [], 3: [], 4: [], 5: [] }, moduleDetails: {} }); const [showCertificate, setShowCertificate] = useState(false); const [adminMcModule, setAdminMcModule] = useState(1); const [adminMcSearch, setAdminMcSearch] = useState(''); const [selectedMcMembers, setSelectedMcMembers] = useState([]); const [editingMcCurriculum, setEditingMcCurriculum] = useState(false); const [tempMcDetails, setTempMcDetails] = useState({ title: '', objectives: '', topics: '', icon: '' }); const [isAnniversary, setIsAnniversary] = useState(false); const [editingMember, setEditingMember] = useState(null); const [editMemberForm, setEditMemberForm] = useState({ joinedDate: '' }); const [emailModal, setEmailModal] = useState({ isOpen: false, app: null, type: '', subject: '', body: '' }); const [showAccoladeModal, setShowAccoladeModal] = useState(null); const [accoladeText, setAccoladeText] = useState(""); const [showTaskForm, setShowTaskForm] = useState(false); const [newTask, setNewTask] = useState({ ...EMPTY_TASK }); const [editingTask, setEditingTask] = useState(null); const [renewalRef, setRenewalRef] = useState(''); const [renewalMethod, setRenewalMethod] = useState('gcash'); const [renewalCashKey, setRenewalCashKey] = useState(''); const [newGcashNumber, setNewGcashNumber] = useState(''); const [showEventForm, setShowEventForm] = useState(false); const [newEvent, setNewEvent] = useState({ name: '', startDate: '', endDate: '', startTime: '', endTime: '', venue: '', description: '', attendanceRequired: false, evaluationLink: '', isVolunteer: false, registrationRequired: true, openForAll: true, volunteerTarget: { officer: 0, committee: 0, member: 0 }, shifts: [], masterclassModuleIds: [], scheduleType: 'WHOLE_DAY' }); const [editingEvent, setEditingEvent] = useState(null); const [showAnnounceForm, setShowAnnounceForm] = useState(false); const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' }); const [editingAnnouncement, setEditingAnnouncement] = useState(null); const [searchQuery, setSearchQuery] = useState(""); const [selectedBaristas, setSelectedBaristas] = useState([]); const [isImporting, setIsImporting] = useState(false); const [confirmDelete, setConfirmDelete] = useState(null); const fileInputRef = useRef(null); const currentDailyKey = getActiveCashKey(secureKeys); const [settingsForm, setSettingsForm] = useState({ ...profile }); const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' }); const [tempShift, setTempShift] = useState({ date: '', name: '', startTime: '', endTime: '', capacity: 50, volunteerCapacity: 5 }); const [savingSettings, setSavingSettings] = useState(false); const [financialFilter, setFinancialFilter] = useState('all'); const [isEditingLegacy, setIsEditingLegacy] = useState(false); const [legacyForm, setLegacyForm] = useState({ body: '', imageUrl: '', galleryUrl: '', achievements: [], establishedDate: '', imageSettings: { objectFit: 'cover', objectPosition: 'center' } }); const [tempAchievement, setTempAchievement] = useState({ date: '', text: '' }); const [suggestionText, setSuggestionText] = useState(""); const [committeeForm, setCommitteeForm] = useState({ role: 'Committee Member' }); const [submittingApp, setSubmittingApp] = useState(false); const [attendanceEvent, setAttendanceEvent] = useState(null); const [exportFilter, setExportFilter] = useState('all'); const [currentPage, setCurrentPage] = useState(1); const itemsPerPage = 10;
  const [keysLoaded, setKeysLoaded] = useState(false); const [eventsAll, setEventsAll] = useState([]); const [pwForced, setPwForced] = useState({ current: '', new: '', confirm: '' }); const [pwBusy, setPwBusy] = useState(false);
  const [hoNotes, setHoNotes] = useState([]); const [hoForm, setHoForm] = useState(null); const [hoBusy, setHoBusy] = useState(false); const [hoTab, setHoTab] = useState('notes'); const [cycleDone, setCycleDone] = useState(() => { try { return JSON.parse(localStorage.getItem('lba_cycle_' + (profile && profile.memberId)) || '{}'); } catch (e) { return {}; } }); const [alumniPosts, setAlumniPosts] = useState([]); const [apForm, setApForm] = useState({ title: '', when: '', where: '', body: '' }); const [apBusy, setApBusy] = useState(false); const [alumniDir, setAlumniDir] = useState([]); const [alumniCfg, setAlumniCfg] = useState(null); const [alumniEdit, setAlumniEdit] = useState(null); const [alumniBusy, setAlumniBusy] = useState(false); const [alumniSearch, setAlumniSearch] = useState(''); const [cardOpen, setCardOpen] = useState(null); const [acBusy, setAcBusy] = useState(false); const [engFilter, setEngFilter] = useState('all');
  const [acForm, setAcForm] = useState(() => ({ headline: profile.headline || '', currentRole: profile.currentRole || '', currentCompany: profile.currentCompany || profile.currentWork || '', phone: profile.phone || '', shareContact: !!profile.shareContact, links: { linkedin: '', facebook: '', instagram: '', website: '', ...(profile.links || {}) }, workHistory: profile.workHistory || [], business: { name: '', what: '', link: '', ...(profile.business || {}) }, competitions: profile.competitions || [] }));
  const [arFor, setArFor] = useState(null); const [arForm, setArForm] = useState({}); const [arView, setArView] = useState(null); const [arBusy, setArBusy] = useState(false); const [opsPlans, setOpsPlans] = useState([]); const [pledges, setPledges] = useState([]); const [planForm, setPlanForm] = useState(EMPTY_PLAN); const [planEditing, setPlanEditing] = useState(null); const [showPlanForm, setShowPlanForm] = useState(false); const [planBusy, setPlanBusy] = useState(false); const [planOpen, setPlanOpen] = useState(null); const [pledgeFor, setPledgeFor] = useState(null); const [pf, setPf] = useState(EMPTY_PLEDGE); const [pledgeBusy, setPledgeBusy] = useState(false);
  const [lastVisited, setLastVisited] = useState(() => { try { return JSON.parse(localStorage.getItem('lba_last_visited') || '{}'); } catch { return {}; } });

  // 🛡️ THE 4-TIER ACCESS SYSTEM 🛡️
  const isSuperAdmin = useMemo(() => profile?.role === 'superadmin', [profile?.role]);
  const isOfficer = useMemo(() => isSuperAdmin || ['OFFICER', 'ORG ADVISER'].includes(String(profile?.positionCategory || '').toUpperCase()), [profile?.positionCategory, isSuperAdmin]);
  const isCommitteePlus = useMemo(() => isOfficer || ['COMMITTEE'].includes(String(profile?.positionCategory || '').toUpperCase()), [profile?.positionCategory, isOfficer]);
  const isCare = useMemo(() => String(profile?.positionCategory || '').toUpperCase() === 'COMMITTEE' && normCommittee(profile?.committee) === 'Care', [profile?.positionCategory, profile?.committee]);
  const isCommitteeHead = useMemo(() => String(profile?.positionCategory || '').toUpperCase() === 'COMMITTEE' && String(profile?.specificTitle || '').toUpperCase().includes('HEAD'), [profile?.positionCategory, profile?.specificTitle]);
  
  const isAlumniPortal = portalOf(profile) === 'alumni';
  useEffect(() => { if (portalOf(profile) === 'alumni' && profile.memberId) { setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_directory', profile.memberId), { lastSeen: new Date().toISOString() }, { merge: true }).catch(() => {}); } }, [profile.memberId, profile.positionCategory]); useEffect(() => { setSettingsForm({ ...profile }); }, [profile.positionCategory, profile.memberId, profile.role]); const isStaffPortal = portalOf(profile) === 'staff'; const isExecomm = portalOf(profile) === 'execomm';
  const isFacultyProg = (m) => String((m && m.program) || '').toUpperCase() === 'FACULTY' || String((m && m.positionCategory) || '').toUpperCase() === 'ORG ADVISER';
  const isAdviser = useMemo(() => !isSuperAdmin && isFacultyProg(profile), [profile, isSuperAdmin]);
  const isExpired = useMemo(() => profile?.status === 'expired', [profile?.status]);
  const isLimited = useMemo(() => profile?.status === 'expired' || profile?.paymentStatus === 'pending', [profile?.status, profile?.paymentStatus]);
  const isExemptFromRenewal = useMemo(() => ['OFFICER', 'EXECOMM', 'COMMITTEE', 'ORG ADVISER', 'ALUMNI'].includes(String(profile?.positionCategory || '').toUpperCase()) || String(profile?.program || '').toUpperCase() === 'FACULTY', [profile?.positionCategory, profile?.program]);
  const isBirthday = useMemo(() => { if (!profile.birthMonth || !profile.birthDay) return false; const today = new Date(); return parseInt(profile.birthMonth) === (today.getMonth() + 1) && parseInt(profile.birthDay) === today.getDate(); }, [profile]);

  const financialStats = useMemo(() => {
    if (!members || !Array.isArray(members)) return { totalPaid: 0, cashCount: 0, gcashCount: 0, exemptCount: 0 };
    const validMembers = members.filter(m => m != null && typeof m === 'object');
    let filtered = validMembers; if (financialFilter !== 'all') { const [sy, sem] = financialFilter.split('-'); filtered = validMembers.filter(m => m?.lastRenewedSY === sy && m?.lastRenewedSem === sem); }
    const payingMembers = filtered.filter(m => { const isExempt = ['Officer', 'Committee', 'Alumni', 'Execomm', 'Org Adviser'].includes(m?.positionCategory) || m?.paymentStatus === 'exempt'; return !isExempt && m?.paymentStatus === 'paid'; });
    const cashPayments = payingMembers.filter(m => m?.paymentDetails?.method === 'cash').length; const gcashPayments = payingMembers.filter(m => m?.paymentDetails?.method === 'gcash').length;
    return { totalPaid: payingMembers.length, cashCount: cashPayments, gcashCount: gcashPayments, exemptCount: filtered.length - payingMembers.length };
  }, [members, financialFilter]);

  const semesterOptions = useMemo(() => { if(!members || !Array.isArray(members)) return []; const sems = new Set(members.filter(m => m != null).map(m => `${m?.lastRenewedSY}-${m?.lastRenewedSem}`)); return Array.from(sems).filter(s => s !== "undefined-undefined").sort().reverse(); }, [members]);

  const teamStructure = useMemo(() => {
    if (!members || !Array.isArray(members)) return { tier1: [], tier2: [], tier3: [], committees: {} };
    const validMembers = members.filter(m => m != null && typeof m === 'object');
    const sortedMembers = [...validMembers].sort((a, b) => (a?.name || "").localeCompare(b?.name || ""));
    const hasTitle = (m, title) => String(m?.specificTitle || "").toUpperCase().includes(title.toUpperCase());
    const isCat = (m, cat) => String(m?.positionCategory || "").toUpperCase() === cat.toUpperCase();
    const committeesMap = {}; COMMITTEES_INFO.forEach(c => { committeesMap[c.id] = { heads: sortedMembers.filter(m => m?.committee === c.id && isCat(m, "Committee") && hasTitle(m, "Head")), members: sortedMembers.filter(m => m?.committee === c.id && isCat(m, "Committee") && !hasTitle(m, "Head")) }; });
    committeesMap['Unassigned'] = { heads: sortedMembers.filter(m => !m?.committee && isCat(m, "Committee") && hasTitle(m, "Head")), members: sortedMembers.filter(m => !m?.committee && isCat(m, "Committee") && !hasTitle(m, "Head")) };
    return { tier1: sortedMembers.filter(m => hasTitle(m, "President") && isCat(m, "Officer")), tier2: sortedMembers.filter(m => hasTitle(m, "Secretary") && isCat(m, "Officer")), tier3: sortedMembers.filter(m => !hasTitle(m, "President") && !hasTitle(m, "Secretary") && isCat(m, "Officer")), committees: committeesMap };
  }, [members]);

  const volunteerCount = useMemo(() => { if (!events || !profile.memberId) return 0; return events.reduce((acc, ev) => { if (!ev.isVolunteer || !ev.shifts) return acc; const shiftCount = ev.shifts.filter(s => s.volunteers?.includes(profile.memberId)).length; return acc + shiftCount; }, 0); }, [events, profile.memberId]);
  const newFeedbackCount = isOfficer ? feedbackList.filter(f => (f.status || 'new') === 'new').length : 0;
  const handleSubmitFeedback = async (e) => { e.preventDefault(); if (!fbForm.rating) return alert("Please tap the stars to rate the app."); if (fbForm.message.trim().length < 10) return alert("Please write a little more (at least 10 characters)."); setFbBusy(true); try { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'feedback'), { memberId: profile.memberId, name: fbForm.anonymous ? '' : profile.name, anonymous: !!fbForm.anonymous, rating: fbForm.rating, category: fbForm.category, message: fbForm.message.trim(), status: 'new', createdAt: serverTimestamp() }); setFbForm({ rating: 0, category: 'Suggestion', message: '', anonymous: false }); alert("Thank you! Your feedback was sent to the officers."); } catch (err) { alert("Could not send feedback. Please try again."); } finally { setFbBusy(false); } };
  const handleFeedbackStatus = async (f, status) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'feedback', f.id), { status }); } catch (err) { alert("Could not update."); } };
  const handleDeleteFeedback = async (f) => { if (!confirm("Delete this feedback?")) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'feedback', f.id)); } catch (err) { alert("Could not delete."); } };
  useEffect(() => { if (hubSettings.allowedPayment === 'gcash_only' && renewalMethod !== 'gcash') setRenewalMethod('gcash'); }, [hubSettings.allowedPayment, renewalMethod]);
  const ATT_MIN = 60;
  const mySanctions = useMemo(() => (sanctions || []).filter(x => x.memberId === profile.memberId), [sanctions, profile.memberId]);
  const myStanding = useMemo(() => standingOf(mySanctions), [mySanctions]);
  const standingMap = useMemo(() => { const g = {}; (sanctions || []).forEach(x => { (g[x.memberId] = g[x.memberId] || []).push(x); }); const out = {}; Object.keys(g).forEach(k => { out[k] = standingOf(g[k]); }); return out; }, [sanctions]);
  const standingForApplicant = (m) => standingOf((sanctions || []).filter(x => x.memberId === (m.memberId || m.id) || (m.studentId && x.studentId && String(x.studentId).toUpperCase() === String(m.studentId).toUpperCase())));
  const blockedMsg = () => `Your standing is ${myStanding.standing}. ${STAND_HELP[myStanding.standing]}`;
  const sanPending = (sanctions || []).filter(x => ['recorded', 'investigating'].includes(x.status)).length;
  const [electionsLive, setElectionsLive] = useState([]); const [votedMap, setVotedMap] = useState({});
  useEffect(() => { if (!profile || !profile.memberId || ['EXECOMM', 'ALUMNI', 'ORG ADVISER'].includes(String(profile.positionCategory || '').toUpperCase())) return; const u = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'elections'), (sn) => setElectionsLive(sn.docs.map(d => ({ ...d.data(), id: d.id }))), () => {}); return () => u(); }, [profile && profile.memberId]);
  useEffect(() => { let off = false; electionsLive.filter(e => e.status === 'voting').forEach(e => { getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'elections', e.id, 'voters', profile.memberId)).then(sn => { if (!off) setVotedMap(prev => (prev[e.id] === sn.exists() ? prev : { ...prev, [e.id]: sn.exists() })); }).catch(() => {}); }); return () => { off = true; }; }, [electionsLive, profile && profile.memberId, view]);
  useEffect(() => { try { const h = document.head; if (!h.querySelector('link[rel="manifest"]')) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = '/manifest.webmanifest'; h.appendChild(l); } if (!h.querySelector('meta[name="theme-color"]')) { const m = document.createElement('meta'); m.name = 'theme-color'; m.content = '#3E2723'; h.appendChild(m); } if (!h.querySelector('link[rel="apple-touch-icon"]')) { const l = document.createElement('link'); l.rel = 'apple-touch-icon'; l.href = '/icon-192.png'; h.appendChild(l); } } catch (e) {} }, []);
  useEffect(() => { if (!profile || !profile.memberId) return; let un = null, off = false; (async () => { try { if (typeof Notification === 'undefined' || Notification.permission !== 'granted' || !('serviceWorker' in navigator) || !(await pushSupported())) return; const reg = await navigator.serviceWorker.getRegistration('/firebase-messaging-sw.js'); if (!reg || off) return; un = onMessage(getMessaging(app), (p) => { const d = (p && p.data) || {}; const n = (p && p.notification) || {}; reg.showNotification(n.title || d.title || 'KAPErata Hub', { body: n.body || d.body || '', icon: '/icon-192.png', badge: '/icon-192.png', tag: d.tag || undefined, data: { url: d.url || '/' } }); }); } catch (e) {} })(); return () => { off = true; if (un) un(); }; }, [profile && profile.memberId]);
  useEffect(() => { if (!profile || !profile.memberId) return; try { const g = new URLSearchParams(window.location.search).get('go'); if (g && /^[a-z_]+$/.test(g)) { setView(g); window.history.replaceState(null, '', window.location.pathname); } } catch (e) {} }, [profile && profile.memberId]);
  const electionAlert = electionsLive.some(e => (e.status === 'voting' && votedMap[e.id] === false && e.closesAt && e.closesAt.toDate && e.closesAt.toDate().getTime() > Date.now()) || e.status === 'filing');
  const sanOverdue = useMemo(() => (sanctions || []).filter(x => { const d = sanDue(x, standingCfg); return d && d.overdue; }), [sanctions, standingCfg]);
  const exForCare = (excuses || []).filter(r => r.status === 'pending').length; const exForCosign = (excuses || []).filter(r => r.status === 'care_approved').length;
  const excuseReasonFor = (evId, mId) => { const r = (excuses || []).find(x => x.eventId === evId && x.memberId === mId && x.status === 'approved'); return r ? r.reason : ''; };
  const handleSaveSemester = async () => { const cur = sanCfg(standingCfg); const nz = (k) => { const v = Number(cfgForm[k]); return v >= 1 && v <= 60 ? Math.round(v) : cur[k]; }; const f = { semStart: cfgForm.semStart || sem.semStart, semEnd: cfgForm.semEnd || sem.semEnd, nteIssueDays: nz('nteIssueDays'), decideDays: nz('decideDays'), adviserDays: nz('adviserDays'), appealDays: nz('appealDays') }; if (f.semEnd < f.semStart) return alert('The semester end must be after the start.'); try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'standing'), f, { merge: true }); logAction('Semester dates', `${f.semStart} to ${f.semEnd}`); alert('Dates and deadlines saved.'); } catch (e) { alert('Could not save: ' + e.message); } };
  const handleSaveSanction = async (e) => {
    e.preventDefault(); const f = sanForm; const m = (members || []).find(x => x && x.memberId === f.memberId);
    if (!m) return alert('Choose the member from the list.'); if (!f.offense) return alert('Choose the offense.'); if (!f.incidentDate) return alert('Enter the incident date.'); if (String(f.description).trim().length < 10) return alert('Please describe what happened (at least a short sentence).');
    const ev = (events || []).find(x => x.id === f.eventId); const tier = Number(f.tier); setSanBusy(true);
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'sanctions'), { memberId: m.memberId, memberName: m.name || '', studentId: m.studentId || '', category: f.category, tier, offense: f.offense, incidentDate: f.incidentDate, eventId: f.eventId || '', eventName: ev ? ev.name : '', description: f.description.trim(), incidentNo: f.incidentNo.trim(), caseNo: f.caseNo.trim(), nteNo: f.nteNo.trim(), nteDate: f.nteDate || '', minutesRef: f.minutesRef.trim(), status: tier === 3 ? 'investigating' : 'recorded', recordedBy: profile.name, recordedById: profile.memberId, createdAt: serverTimestamp(), history: [{ at: new Date().toISOString(), by: profile.name, action: 'Recorded', note: tier === 3 ? 'Tier 3: investigation started, member suspended while pending.' : '' }] });
      logAction('Record sanction', `Tier ${tier} for ${m.name}: ${f.offense}`);
      setSanForm({ ...sanForm, member: '', memberId: '', offense: '', description: '', incidentNo: '', caseNo: '', nteNo: '', nteDate: '', minutesRef: '', eventId: '' }); setSanTab('cases'); setSanFilter('open');
    } catch (err) { alert('Could not save the case: ' + ((err && err.message) || 'unknown error')); } finally { setSanBusy(false); }
  };
  const setDec = (id, patch) => setDecF(prev => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }));
  const addHist = (action, note) => arrayUnion({ at: new Date().toISOString(), by: profile.name, action, note: note || '' });
  const handleDecide = async (x) => {
    const f = decF[x.id] || {}; const outcome = f.outcome || 'count'; const date = f.date || ymd(new Date()); const ref = doc(db, 'artifacts', appId, 'public', 'data', 'sanctions', x.id);
    try {
      if (outcome === 'dismiss') { if (!String(f.note || '').trim()) return alert('Please write the reason for dismissing the case.'); await updateDoc(ref, { status: 'dismissed', decidedAt: date, decisionBody: f.body || TIER_BODY[x.tier], minutesRef: f.minutesRef || x.minutesRef || '', decisionNote: f.note.trim(), history: addHist('Dismissed', f.note.trim()) }); }
      else {
        const nteNo = (f.nteNo || x.nteNo || '').trim(); const nteDate = f.nteDate || x.nteDate || ''; const minutes = (f.minutesRef || x.minutesRef || '').trim();
        if (!nteNo || !nteDate) return alert('A case is counted only after the member received a Notice to Explain. Enter its reference number and the date issued.');
        if (Number(x.tier) >= 2 && !minutes) return alert('Tier 2 and Tier 3 decisions need the reference of the meeting minutes where the deliberation is recorded.');
        const upd = { status: 'counted', decidedAt: date, decisionBody: f.body || TIER_BODY[x.tier], nteNo, nteDate, minutesRef: minutes, decisionNote: (f.note || '').trim(), appealUntil: addDays(date, sanCfg(standingCfg).appealDays), clearsOn: Number(x.tier) === 1 ? sem.semEnd : Number(x.tier) === 2 ? addYear(date) : '', probationUntil: Number(x.tier) === 2 ? sem.semEnd : '', history: addHist('Counted', 'Decided by ' + (f.body || TIER_BODY[x.tier])) };
        await updateDoc(ref, upd);
      }
      logAction('Decide sanction', `${x.memberName}: ${outcome}`); setDecOpen(null);
    } catch (err) { alert('Could not save the decision: ' + ((err && err.message) || 'unknown error')); }
  };
  const handleSanctionStep = async (x, step) => {
    const f = decF[x.id] || {}; const ref = doc(db, 'artifacts', appId, 'public', 'data', 'sanctions', x.id);
    try {
      if (step === 'appeal') { await updateDoc(ref, { status: 'appealed', appealFiledAt: f.date || ymd(new Date()), history: addHist('Appeal filed', f.note) }); }
      else if (step === 'upheld') { await updateDoc(ref, { status: 'counted', appealResult: 'upheld', appealRef: f.note || '', history: addHist('Appeal upheld by adviser', f.note) }); }
      else if (step === 'overturned') { await updateDoc(ref, { status: 'dismissed', appealResult: 'overturned', appealRef: f.note || '', history: addHist('Overturned by adviser', f.note) }); }
      else if (step === 'lift') { if (!String(f.note || '').trim()) return alert('Write the reason and the Executive Board and adviser approval reference.'); await updateDoc(ref, { status: 'lifted', liftedAt: ymd(new Date()), history: addHist('Lifted', f.note.trim()) }); }
      setDecOpen(null);
    } catch (err) { alert('Could not update the case: ' + ((err && err.message) || 'unknown error')); }
  };
  const handleDeleteSanction = async (x) => { if (!confirm(`Delete this case for ${x.memberName}? Use this only for entries made by mistake.`)) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sanctions', x.id)); logAction('Delete sanction', x.memberName); } catch (err) { alert('Could not delete: ' + err.message); } };
  const startSanctionFor = (m, row) => { const unexcused = row ? row.absent : 0; const tier = unexcused >= 3 || (row && row.pct !== null && row.pct < ATT_MIN) ? '2' : '1'; const off = tier === '2' ? (row && row.pct !== null && row.pct < ATT_MIN ? 'Below 60% attendance for the semester' : 'Three unexcused absences from required activities') : 'Absent from one required activity without notice'; setSanForm({ ...sanForm, member: `${m.name} (${m.memberId})`, memberId: m.memberId, category: 'Attendance', tier, offense: off, description: row ? `Unexcused absences this semester: ${row.absent}. Attendance rate ${row.pct === null ? 'n/a' : row.pct + '%'} (${sem.semStart} to ${sem.semEnd}).` : '' }); setSanTab('new'); setView('sanctions'); };
  const excuseEvents = (events || []).filter(ev => ev && ev.attendanceRequired && ev.startDate && addDays(ev.endDate || ev.startDate, 3) >= ymd(new Date()) && !(excuses || []).some(r => r.memberId === profile.memberId && r.eventId === ev.id && r.status !== 'rejected')).sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
  const handleFileExcuse = async (e) => {
    e.preventDefault(); const f = exForm; const ev = (events || []).find(x => x.id === f.eventId); if (!ev) return alert('Choose the event or meeting.');
    if (addDays(ev.endDate || ev.startDate, 3) < ymd(new Date())) return alert('Excuse requests must be filed before the event or within 3 days after it.');
    if (String(f.reason).trim().length < 10) return alert('Please explain the reason (at least a short sentence).'); setExBusy(true);
    try { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'excuse_requests'), { memberId: profile.memberId, memberName: profile.name || '', eventId: ev.id, eventName: ev.name, eventDate: ev.startDate, reason: f.reason.trim(), proof: f.proof.trim(), filedAt: new Date().toISOString(), status: 'pending' }); setExForm({ eventId: '', reason: '', proof: '' }); }
    catch (err) { alert('Could not send the request: ' + ((err && err.message) || 'unknown error')); } finally { setExBusy(false); }
  };
  const handleExcuseCare = async (r, ok) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'excuse_requests', r.id), ok ? { status: 'care_approved', careBy: profile.name, careById: profile.memberId, careAt: new Date().toISOString(), careNote: exNotes[r.id] || '' } : { status: 'rejected', rejectedBy: profile.name, rejectedAt: new Date().toISOString(), rejectedNote: exNotes[r.id] || 'Not approved' }); } catch (err) { alert('Could not update: ' + err.message); } };
  const handleExcuseCosign = async (r, ok) => {
    if (ok && r.careById === profile.memberId) return alert('A different officer needs to co-sign. You already reviewed this request.');
    try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'excuse_requests', r.id), ok ? { status: 'approved', cosignBy: profile.name, cosignById: profile.memberId, cosignAt: new Date().toISOString(), cosignNote: exNotes[r.id] || '' } : { status: 'rejected', rejectedBy: profile.name, rejectedAt: new Date().toISOString(), rejectedNote: exNotes[r.id] || 'Not co-signed' });
      if (ok) await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events', r.eventId), { excused: arrayUnion(r.memberId) }); logAction('Excuse co-signed', `${r.memberName}: ${r.eventName}`); } catch (err) { alert('Could not update: ' + err.message); }
  };
  const handleWithdrawExcuse = async (r) => { try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'excuse_requests', r.id)); } catch (err) { alert('Could not withdraw: ' + err.message); } };
  const handleToggleExcuse = async (ev, memberId) => { try { const isEx = Array.isArray(ev.excused) && ev.excused.includes(memberId); await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events', ev.id), { excused: isEx ? arrayRemove(memberId) : arrayUnion(memberId) }); logAction("Attendance", `${isEx ? 'Removed excuse' : 'Excused'} ${memberId} for ${ev.name}`); } catch (e) { alert("Could not update. Please try again."); } };
  const sem = standingCfg && standingCfg.semStart ? standingCfg : defaultSemester(); const ATT_WATCH = 70;
  const attendanceData = useMemo(() => {
    if (!(isOfficer || isCare)) return { rows: [], events: [] };
    const today = new Date().toLocaleDateString('en-CA');
    const evs = (events || []).filter(e => e && e.attendanceRequired && e.startDate).map(e => ({ ...e, _end: e.endDate || e.startDate })).filter(e => e.startDate >= sem.semStart && e.startDate <= sem.semEnd).filter(e => e._end < today || (e._end === today && Array.isArray(e.attendees) && e.attendees.length > 0)).sort((a, b) => String(b.startDate).localeCompare(String(a.startDate)));
    const rows = (members || []).filter(m => m && m.memberId && m.status !== 'expired' && !['Alumni', 'Blacklisted', 'Execomm', 'Org Adviser'].includes(m.positionCategory) && !isFacultyProg(m)).map(m => {
      const jd = m.joinedDate ? String(m.joinedDate).slice(0, 10) : '';
      const mine = evs.filter(e => (!e.internalMeeting || m.role === 'superadmin' || ['Officer', 'Committee', 'Org Adviser'].includes(m.positionCategory)) && (!jd || String(e._end) >= jd)).map(e => { const present = Array.isArray(e.attendees) && e.attendees.includes(m.memberId); const excused = !present && Array.isArray(e.excused) && e.excused.includes(m.memberId); return { ev: e, present, excused }; });
      const counted = mine.filter(x => !x.excused); const present = counted.filter(x => x.present).length;
      return { m, mine, present, absent: counted.length - present, excused: mine.length - counted.length, total: counted.length, pct: counted.length ? Math.round(present / counted.length * 100) : null };
    }).sort((a, b) => (a.pct === null ? 1 : b.pct === null ? -1 : a.pct - b.pct) || String(a.m.name).localeCompare(String(b.m.name)));
    return { rows, events: evs };
  }, [events, members, isOfficer, isCare, standingCfg]);
  const myAttendance = useMemo(() => {
    if (!profile || !profile.memberId || ['EXECOMM', 'ALUMNI', 'ORG ADVISER', 'BLACKLISTED'].includes(String(profile.positionCategory || '').toUpperCase()) || isFacultyProg(profile)) return null;
    const today = new Date().toLocaleDateString('en-CA'); const staffy = profile.role === 'superadmin' || ['Officer', 'Committee', 'Org Adviser'].includes(profile.positionCategory); const jd = profile.joinedDate ? String(profile.joinedDate).slice(0, 10) : '';
    const evs = (events || []).filter(e => e && e.attendanceRequired && e.startDate && e.startDate >= sem.semStart && e.startDate <= sem.semEnd).map(e => ({ ...e, _end: e.endDate || e.startDate })).filter(e => e._end < today || (e._end === today && Array.isArray(e.attendees) && e.attendees.length > 0)).filter(e => (!e.internalMeeting || staffy) && (!jd || String(e._end) >= jd)).sort((a, b) => String(b.startDate).localeCompare(String(a.startDate)));
    const mine = evs.map(e => { const present = Array.isArray(e.attendees) && e.attendees.includes(profile.memberId); const excused = !present && Array.isArray(e.excused) && e.excused.includes(profile.memberId); return { ev: e, present, excused }; });
    const counted = mine.filter(x => !x.excused); const present = counted.filter(x => x.present).length;
    return { mine, present, absent: counted.length - present, excused: mine.length - counted.length, pct: counted.length ? Math.round(present / counted.length * 100) : null };
  }, [events, profile.memberId, profile.positionCategory, profile.role, profile.joinedDate, standingCfg]);
  const blacklistDue = useMemo(() => { if (!(isOfficer)) return []; const by = {}; (sanctions || []).forEach(x => { (by[x.memberId] = by[x.memberId] || []).push(x); }); return (members || []).filter(m => m && m.memberId && m.positionCategory !== 'Blacklisted' && by[m.memberId] && standingOf(by[m.memberId]).standing === 'Blacklisted'); }, [sanctions, members, isOfficer]);
  const handleDownloadAttSummary = () => { const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`; const lines = [["Member ID", "Name", "Program", "Present", "Absent", "Excused", "Counted Events", "Attendance %", "Status"].join(',')]; attendanceData.rows.forEach(r => lines.push([r.m.memberId, r.m.name, r.m.program || '', r.present, r.absent, r.excused, r.total, r.pct === null ? '' : r.pct, r.pct === null ? 'No events yet' : (r.pct < ATT_MIN ? 'At risk' : 'On track')].map(q).join(','))); const blob = new Blob([lines.join('\n')], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'LBA_Attendance_Summary.csv'; a.click(); URL.revokeObjectURL(url); };
  const todayStamp = () => new Date().toISOString().slice(0, 10);
  const dtOf = (v) => { if (!v) return ''; if (typeof v === 'string') return v.slice(0, 10); if (v.toDate) { try { return v.toDate().toISOString().slice(0, 10); } catch (e) { return ''; } } return ''; };
  const nameOfId = (id) => { const m = (members || []).find(x => x && x.memberId === id); return m ? m.name : ''; };
  const REPORTS = [
    { id: 'registry', group: 'Members', title: 'Member registry', desc: 'Every member with status, position, payment and ID lace.', who: 'officer' },
    { id: 'attendance_summary', group: 'Attendance', title: 'Attendance summary (this semester)', desc: 'Present, absent, excused and percentage for each member.', who: 'care' },
    { id: 'attendance_detail', group: 'Attendance', title: 'Attendance detail (member by event)', desc: 'One row per member per required event: present, absent or excused.', who: 'care' },
    { id: 'events', group: 'Events', title: 'Events overview', desc: 'Every event with date, venue, registered, attended, excused and volunteers.', who: 'committee' },
    { id: 'event_roster', group: 'Events', title: 'Event roster (who registered or volunteered)', desc: 'One row per person per event and role.', who: 'committee' },
    { id: 'excuses', group: 'Member\'s Care', title: 'Excuse requests', desc: 'All excuse requests with reason, status and who reviewed them.', who: 'care' },
    { id: 'sanctions', group: 'Member\'s Care', title: 'Sanction cases', desc: 'Every recorded case with tier, status, reference numbers and dates.', who: 'care' },
    { id: 'standing', group: 'Member\'s Care', title: 'Standing board', desc: 'Members who are not in good standing, and their active cases.', who: 'care' },
    { id: 'badges', group: 'Member\'s Care', title: 'Badges earned', desc: 'Each member with the badges they hold.', who: 'care' },
    { id: 'birthdays', group: 'Member\'s Care', title: 'Birthday list', desc: 'Members sorted by birthday month and day.', who: 'care' },
    { id: 'inventory', group: 'Member\'s Care', title: 'Inventory', desc: 'Stock, reorder levels and low-stock flags.', who: 'care' },
    { id: 'finance', group: 'Finance', title: 'Membership payments (paid)', desc: 'Paid members with reference numbers and dates.', who: 'officer' },
    { id: 'payments_pending', group: 'Finance', title: 'Payments waiting for verification', desc: 'GCash payments not yet confirmed.', who: 'officer' },
    { id: 'ops_plans', group: 'Operations', title: 'Operations plans', desc: 'Planned events and projects with budget and support wanted.', who: 'officer' },
    { id: 'pledges', group: 'Operations', title: 'Alumni pledges', desc: 'Every pledge with way of giving, amount and status.', who: 'officer' },
    { id: 'alumni', group: 'Alumni', title: 'Alumni directory', desc: 'Alumni and executive board with contact and work details.', who: 'committee' },
    { id: 'alumni_posts', group: 'Alumni', title: 'Alumni Board posts', desc: 'Invitations posted by alumni.', who: 'officer' },
    { id: 'feedback', group: 'Hub', title: 'App feedback', desc: 'Feedback and ratings sent by members.', who: 'officer' },
    { id: 'handover', group: 'Hub', title: 'Handover notes', desc: 'Handover notes written by each position.', who: 'committee' },
    { id: 'applications', group: 'Hub', title: 'Committee and Execomm applications', desc: 'All applications with status.', who: 'super' },
    { id: 'activity', group: 'Hub', title: 'Activity log (latest 50)', desc: 'Recent officer actions in the Hub.', who: 'super' },
  ];
  const canRunReport = (r) => r.who === 'super' ? isSuperAdmin : r.who === 'officer' ? isOfficer : r.who === 'care' ? (isOfficer || isCare) : isCommitteePlus;
  const buildReport = (id) => {
    const M = (members || []).filter(m => m);
    switch (id) {
      case 'attendance_summary': return null;
      case 'attendance_detail': { const rows = []; (attendanceData.rows || []).forEach(r => r.mine.forEach(x => rows.push([r.m.memberId, r.m.name, r.m.program || '', x.ev.name, x.ev.startDate, x.present ? 'Present' : x.excused ? 'Excused' : 'Absent']))); return [["Member ID", "Name", "Program", "Event", "Date", "Result"], rows]; }
      case 'events': return [["Event", "Start", "End", "Venue", "Attendance required", "Registration", "Registered", "Attended", "Excused", "Volunteers"], (events || []).filter(Boolean).map(e => { const reg = new Set(); const vol = new Set(); (e.shifts || []).forEach(sh => { (sh.attendees || []).forEach(i => reg.add(i)); (sh.volunteers || []).forEach(i => vol.add(i)); }); return [e.name, e.startDate, e.endDate || '', e.venue || '', e.attendanceRequired ? 'Yes' : 'No', e.registrationRequired ? 'Required' : 'Open', reg.size, (e.attendees || []).length, (e.excused || []).length, vol.size]; })];
      case 'event_roster': { const rows = []; (events || []).filter(Boolean).forEach(e => { const seen = {}; (e.shifts || []).forEach(sh => { (sh.attendees || []).forEach(i => { rows.push([e.name, e.startDate, i, nameOfId(i), 'Registered', sh.name || '', (e.attendees || []).includes(i) ? 'Yes' : 'No']); }); (sh.volunteers || []).forEach(i => { rows.push([e.name, e.startDate, i, nameOfId(i), 'Volunteer', sh.name || '', (e.attendees || []).includes(i) ? 'Yes' : 'No']); }); }); (e.attendees || []).forEach(i => { if (!rows.some(r => r[0] === e.name && r[1] === e.startDate && r[2] === i)) rows.push([e.name, e.startDate, i, nameOfId(i), 'Walk-in / attended only', '', 'Yes']); }); }); return [["Event", "Date", "Member ID", "Name", "Role", "Shift", "Attended"], rows]; }
      case 'excuses': return [["Member ID", "Name", "Event", "Event date", "Reason", "Proof", "Status", "Filed", "Care reviewer", "Co-signed by", "Rejected by", "Note"], (excuses || []).map(r => [r.memberId, r.memberName, r.eventName, r.eventDate, r.reason, r.proof || '', r.status, String(r.filedAt || '').slice(0, 10), r.careBy || '', r.cosignBy || '', r.rejectedBy || '', r.rejectedNote || ''])];
      case 'sanctions': return [["Member ID", "Name", "Incident date", "Offense", "Tier", "Status", "Incident no.", "NTE no.", "Case no.", "Minutes ref", "Clears on", "Probation until", "Next step", "Due date", "Past deadline"], [...(sanctions || [])].sort((a, b) => String(b.incidentDate).localeCompare(String(a.incidentDate))).map(x => [x.memberId, x.memberName, x.incidentDate, x.offense, x.tier, x.status, x.incidentNo || '', x.nteNo || '', x.caseNo || '', x.minutesRef || '', x.clearsOn || '', x.probationUntil || '', (sanDue(x, standingCfg) || {}).stage || '', (sanDue(x, standingCfg) || {}).due || '', (sanDue(x, standingCfg) || {}).overdue ? 'Yes' : ''])];
      case 'standing': return [["Member ID", "Name", "Standing", "Active cases"], Object.keys(standingMap).filter(i => standingMap[i].standing !== 'Good Standing').map(i => [i, nameOfId(i) || ((sanctions || []).find(z => z.memberId === i) || {}).memberName || '', standingMap[i].standing, standingMap[i].active.map(a => 'Tier ' + a.tier + ': ' + a.offense).join(' | ')])];
      case 'badges': return [["Member ID", "Name", "Program", "Badges", "Count"], (badgeTrackData.rows || []).map(r => { const e = r.earned.filter(x => x.b.kind !== 'always'); return [r.m.memberId, r.m.name, r.m.program || '', e.map(x => x.b.name).join(' | '), e.length]; })];
      case 'birthdays': return [["Month", "Day", "Name", "Member ID", "Program"], M.filter(m => m.birthMonth && m.birthDay).sort((a, b) => (Number(a.birthMonth) - Number(b.birthMonth)) || (Number(a.birthDay) - Number(b.birthDay))).map(m => [m.birthMonth, m.birthDay, m.name, m.memberId, m.program || ''])];
      case 'inventory': return [["Item", "Category", "Quantity", "Unit", "Reorder level", "Stock", "Notes", "Last updated"], (inventory || []).map(i => [i.name, i.category, i.quantity, i.unit, i.reorderLevel, Number(i.quantity) <= Number(i.reorderLevel) ? 'LOW' : 'OK', i.notes || '', i.updatedAt ? getSafeDateString(i.updatedAt) : ''])];
      case 'finance': return [["Name", "ID", "Type", "Status", "Ref No", "Date"], M.filter(m => m.paymentStatus === 'paid').map(m => [m.name, m.memberId, m.membershipType, m.paymentStatus, (m.paymentDetails && m.paymentDetails.refNo) || 'N/A', formatDate(m.joinedDate)])];
      case 'payments_pending': return [["Name", "ID", "Type", "Method", "Ref No", "Submitted"], M.filter(m => m.paymentStatus === 'pending').map(m => [m.name, m.memberId, m.membershipType, (m.paymentDetails && m.paymentDetails.method) || '', (m.paymentDetails && m.paymentDetails.refNo) || '', String((m.paymentDetails && m.paymentDetails.submittedAt) || '').slice(0, 10)])];
      case 'ops_plans': return [["Plan", "Target date", "Venue", "Type", "Budget", "Status", "Support wanted", "Participants", "Equipment", "Description"], (opsPlans || []).map(o => [o.name, o.targetDate, o.venue, o.eventType, o.budget || 0, o.status, (o.supportWanted || []).join(' | '), o.participants || '', o.equipment || '', o.description || ''])];
      case 'pledges': return [["Plan", "Plan date", "Alumnus", "Member ID", "Way of giving", "Amount", "Details", "Status", "Pledged on"], (pledges || []).map(l => [l.planName, l.planDate || '', l.name, l.memberId, l.wayLabel || l.way, l.amount || 0, l.details || l.item || '', l.status, dtOf(l.createdAt)])];
      case 'alumni': return [["Name", "Member ID", "Tier", "Program", "Grad year", "Current work", "Role", "Headline", "Email", "Phone"], (alumniDir || []).filter(m => m && !m.hidden).map(m => [m.name, m.memberId || m.id, m.tier || '', m.program || '', m.gradYear || '', m.currentWork || '', m.currentRole || '', m.headline || '', m.email || '', m.phone || m.contact || ''])];
      case 'alumni_posts': return [["Title", "Posted by", "Posted on", "When", "Where", "Going", "Details"], (alumniPosts || []).map(a => [a.title || '', a.name || '', dtOf(a.createdAt), a.when || '', a.where || '', (a.going || []).length, a.body || ''])];
      case 'feedback': return [["Date", "Name", "Category", "Rating", "Status", "Message"], (feedbackList || []).map(f => [dtOf(f.createdAt), f.anonymous ? '(anonymous)' : (f.name || ''), f.category, f.rating, f.status || 'new', f.message])];
      case 'handover': return [["Position", "Duties", "Files and links", "Recurring deadlines", "Ongoing work", "Lessons", "Contacts", "Updated by"], [...(hoNotes || [])].sort((a, b) => String(a.position).localeCompare(String(b.position))).map(h => [h.position, h.duties, h.files, h.recurring, h.ongoing, h.lessons, h.contacts, h.updatedBy || ''])];
      case 'applications': return [["Name", "Member ID", "Program", "Committee", "Role", "Status", "Applied"], (committeeApps || []).map(a => [a.name, a.memberId, a.program || '', a.committee || '', a.role || '', a.status, dtOf(a.createdAt)])];
      case 'activity': return [["When", "Who", "Action", "Details"], (logs || []).map(l => [dtOf(l.timestamp), l.actor || '', l.action || '', l.details || ''])];
      default: return null;
    }
  };
  const handleBackupJSON = () => { if (!isSuperAdmin) return; try { const strip = (arr) => (arr || []).map(x => { const { password: _p, ...r } = x || {}; return r; }); const snap = { app: 'KAPErata Hub', exportedAt: new Date().toISOString(), exportedBy: profile.name || '', note: 'Contains personal data. Store only in the LBA Drive.', registry: strip(members), events: eventsAll, excuse_requests: excuses, sanctions, standing_settings: standingCfg, announcements, polls, ops_plans: opsPlans, alumni_pledges: pledges, alumni_directory: alumniDir, alumni_posts: alumniPosts, handover_notes: hoNotes, feedback: feedbackList, applications: committeeApps, inventory, masterclass: masterclassData, settings_ops: hubSettings }; const blob = new Blob([JSON.stringify(snap, null, 1)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'LBA_Backup_' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops'), { lastBackupAt: new Date().toISOString() }).catch(() => {}); logAction('Backup', 'Downloaded full backup'); } catch (err) { notifyErr(err); } };
  const runReport = (id) => {
    if (id === 'registry') return handleExportCSV();
    if (id === 'attendance_summary') return handleDownloadAttSummary();
    const meta = REPORTS.find(r => r.id === id); const out = buildReport(id);
    if (!meta || !out) return alert('That report is not available.');
    if (!out[1].length && !confirm('This report has no rows yet. Download the empty template anyway?')) return;
    generateCSV(out[0], out[1], 'LBA_' + meta.title.replace(/[^A-Za-z0-9]+/g, '_').replace(/_+$/, '') + '_' + todayStamp() + '.csv');
  };
  const yearsInLBA = (() => { const n = parseInt(String(profile.memberId || '').substring(3, 5), 10); return isNaN(n) ? 0 : Math.max(0, new Date().getFullYear() - 2000 - n); })();
  const mcDone = [1, 2, 3, 4, 5].filter(id => masterclassData.moduleAttendees?.[id]?.includes(profile.memberId));
  const mcMasterEarned = mcDone.includes(1) && mcDone.includes(2) && [3, 4, 5].filter(id => mcDone.includes(id)).length >= 2;
  const bfDone = useRef(new Set());
  useEffect(() => { if (!isOfficer || !members || !members.length) return; const SP = ['Officer', 'Committee', 'Execomm', 'Alumni']; const todo = members.filter(m => m && (m.id || m.memberId) && SP.includes(m.positionCategory) && !(Array.isArray(m.categoriesHeld) && m.categoriesHeld.includes(m.positionCategory)) && !bfDone.current.has((m.id || m.memberId) + '|' + m.positionCategory)); if (!todo.length) return; todo.forEach(m => bfDone.current.add((m.id || m.memberId) + '|' + m.positionCategory)); (async () => { for (const m of todo) { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', m.id || m.memberId), { categoriesHeld: arrayUnion(m.positionCategory) }); } catch (e) {} } })(); }, [members, isOfficer]);
  const badgeStatusFor = (m, b) => {
    const v = Number(b.value) || 0; const id = m.memberId;
    const vol = (events || []).reduce((acc, ev) => (!ev.isVolunteer || !ev.shifts) ? acc : acc + ev.shifts.filter(sh => sh.volunteers?.includes(id)).length, 0);
    const yrs = (() => { const n = parseInt(String(id || '').substring(3, 5), 10); return isNaN(n) ? 0 : Math.max(0, new Date().getFullYear() - 2000 - n); })();
    const done = [1, 2, 3, 4, 5].filter(k => masterclassData.moduleAttendees?.[k]?.includes(id));
    const master = done.includes(1) && done.includes(2) && [3, 4, 5].filter(k => done.includes(k)).length >= 2;
    const acc = Array.isArray(m.accolades) ? m.accolades.map(a => String(a).trim().toLowerCase()) : [];
    switch (b.kind) {
      case 'always': return { earned: true, note: '' };
      case 'category': return { earned: String(m.positionCategory || '').toLowerCase() === String(b.value || '').toLowerCase() || (Array.isArray(m.categoriesHeld) && m.categoriesHeld.some(c => String(c).toLowerCase() === String(b.value || '').toLowerCase())), note: '' };
      case 'years': return { earned: yrs >= v, note: `${Math.min(yrs, v)} / ${v} yr` };
      case 'volunteer': return { earned: vol >= v, note: `${Math.min(vol, v)} / ${v} shifts` };
      case 'modules': return { earned: done.length >= v, note: `${Math.min(done.length, v)} / ${v} modules` };
      case 'master': return { earned: master, note: '' };
      default: return { earned: acc.includes(String(b.name || '').trim().toLowerCase()), note: 'Officer-awarded' };
    }
  };
  const badgeTrackData = useMemo(() => {
    if (!(isOfficer || isCare)) return { rows: [], byBadge: [] };
    const list = (members || []).filter(m => m && m.memberId && m.positionCategory !== 'Blacklisted');
    const rows = list.map(m => { const st = (badgeDefs || []).map(b => ({ b, ...badgeStatusFor(m, b) })); return { m, st, earned: st.filter(x => x.earned) }; }).sort((a, b) => b.earned.length - a.earned.length || String(a.m.name).localeCompare(String(b.m.name)));
    const byBadge = (badgeDefs || []).map(b => ({ b, holders: rows.filter(r => r.st.find(x => x.b.id === b.id && x.earned)).map(r => r.m) }));
    return { rows, byBadge };
  }, [members, events, badgeDefs, masterclassData, isOfficer, isCare]);
  const handleToggleBadgeAward = async (m, b, award) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', m.id || m.memberId), b.kind === 'category' ? { categoriesHeld: award ? arrayUnion(b.value) : arrayRemove(b.value) } : { accolades: award ? arrayUnion(b.name) : arrayRemove(b.name) }); logAction("Badge", `${award ? 'Awarded' : 'Removed'} "${b.name}" ${award ? 'to' : 'from'} ${m.name}`); } catch (e) { alert("Could not update the badge (" + ((e && (e.code || e.message)) || "error") + "). Only officers can award badges, and only on their own members' records."); } };
  const badgeStatus = (b) => {
    const v = Number(b.value) || 0; const acc = Array.isArray(profile.accolades) ? profile.accolades.map(a => String(a).trim().toLowerCase()) : [];
    switch (b.kind) {
      case 'always': return { earned: true, note: '' };
      case 'category': return { earned: String(profile.positionCategory || '').toLowerCase() === String(b.value || '').toLowerCase() || (Array.isArray(profile.categoriesHeld) && profile.categoriesHeld.some(c => String(c).toLowerCase() === String(b.value || '').toLowerCase())), note: '' };
      case 'years': return { earned: yearsInLBA >= v, note: `${Math.min(yearsInLBA, v)} / ${v} year${v === 1 ? '' : 's'}` };
      case 'volunteer': return { earned: volunteerCount >= v, note: `${Math.min(volunteerCount, v)} / ${v} shifts` };
      case 'modules': return { earned: mcDone.length >= v, note: `${Math.min(mcDone.length, v)} / ${v} modules` };
      case 'master': return { earned: mcMasterEarned, note: '' };
      default: return { earned: acc.includes(String(b.name || '').trim().toLowerCase()), note: 'Awarded by an officer' };
    }
  };
  const saveBadgeList = async (list, msg) => { setBadgeBusy(true); try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'badges'), { list, updatedAt: new Date().toISOString(), updatedBy: profile.name }); logAction("Badges", msg); return true; } catch (e) { alert("Could not save badges: " + ((e && e.message) || e)); return false; } finally { setBadgeBusy(false); } };
  const handleSaveBadge = async (e) => { e.preventDefault(); const f = badgeForm; if (!f.name.trim() || !f.desc.trim()) return alert("A badge needs a name and a short rule."); if (['years', 'volunteer', 'modules'].includes(f.kind) && !(Number(f.value) > 0)) return alert("Enter the number needed for this badge."); if (f.kind === 'category' && !String(f.value).trim()) return alert("Choose the position category."); const clean = { id: f.id || ('b' + Date.now().toString(36)), name: f.name.trim(), icon: (f.icon || '🏅').trim(), desc: f.desc.trim(), kind: f.kind, value: ['years', 'volunteer', 'modules'].includes(f.kind) ? Number(f.value) : (f.kind === 'category' ? f.value : '') }; const list = badgeDefs.some(b => b.id === clean.id) ? badgeDefs.map(b => b.id === clean.id ? clean : b) : [...badgeDefs, clean]; if (await saveBadgeList(list, `${f.id ? 'Edited' : 'Added'} badge: ${clean.name}`)) setBadgeForm({ id: '', name: '', icon: '', desc: '', kind: 'manual', value: '' }); };
  const handleDeleteBadge = async (b) => { if (!confirm(`Delete the badge "${b.name}"? Members will no longer see it.`)) return; await saveBadgeList(badgeDefs.filter(x => x.id !== b.id), `Deleted badge: ${b.name}`); };
  const handleResetBadges = async () => { if (!confirm("Reset the badge list to the original badges? Your own badges will be removed.")) return; await saveBadgeList(DEFAULT_BADGES, "Reset badges to defaults"); };

  const pendingAppCount = isSuperAdmin ? (committeeApps || []).filter(a => a && a.status === 'pending').length : 0;
  const notifications = useMemo(() => {
      const hasNew = (items, pageKey) => { if (!items || items.length === 0) return false; const lastVisit = lastVisited[pageKey]; if (!lastVisit) return true; return items.some(i => { const d = i.createdAt?.toDate ? i.createdAt.toDate() : new Date(i.createdAt || 0); return d > new Date(lastVisit); }); };
      let huntNotify = isSuperAdmin ? committeeApps.some(a => a.status === 'pending') : userApplications.some(a => { const updated = a.statusUpdatedAt?.toDate ? a.statusUpdatedAt.toDate() : null; const lastVisit = lastVisited['committee_hunt']; if (!updated) return false; return !lastVisit || updated > new Date(lastVisit); });
      let regNotify = isOfficer ? hasNew((members || []).map(m => ({ createdAt: m?.joinedDate })), 'members') : false;
      return { events: hasNew(events, 'events'), announcements: hasNew(announcements, 'announcements'), suggestions: hasNew(suggestions, 'suggestions'), committee_hunt: huntNotify, members: regNotify };
  }, [events, announcements, suggestions, members, committeeApps, userApplications, lastVisited, isOfficer, isSuperAdmin]);

  const filteredRegistry = useMemo(() => {
      if (!members || !Array.isArray(members)) return [];
      const validMembers = members.filter(m => m != null && typeof m === 'object');
      const queryUpper = (searchQuery || "").toUpperCase();
      let filtered = validMembers.filter(m => {
          if (!queryUpper) return true;
          const nameMatch = (m?.name || "").toUpperCase().includes(queryUpper); const idMatch = (m?.memberId || "").toUpperCase().includes(queryUpper); const emailMatch = (m?.email || "").toUpperCase().includes(queryUpper); const sidMatch = (m?.studentId || "").toUpperCase().includes(queryUpper);
          return nameMatch || idMatch || emailMatch || sidMatch;
      });
      if (exportFilter !== 'all') {
          if (exportFilter === 'active') filtered = filtered.filter(m => m?.status === 'active'); else if (exportFilter === 'inactive') filtered = filtered.filter(m => m?.status !== 'active'); else if (exportFilter === 'officers') filtered = filtered.filter(m => m?.positionCategory === 'Officer'); else if (exportFilter === 'committee') filtered = filtered.filter(m => m?.positionCategory === 'Committee'); else if (exportFilter === 'lace_issued') filtered = filtered.filter(m => m?.idLaceIssued); else if (exportFilter === 'lace_pending') filtered = filtered.filter(m => !m?.idLaceIssued && m?.status === 'active');
      }
      return filtered; 
  }, [members, searchQuery, exportFilter]);
  
  const totalPages = Math.max(1, Math.ceil(filteredRegistry.length / itemsPerPage));
  const paginatedRegistry = useMemo(() => filteredRegistry.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage), [filteredRegistry, currentPage, itemsPerPage]);
  const nextPage = () => setCurrentPage(p => Math.min(p + 1, totalPages)); const prevPage = () => setCurrentPage(p => Math.max(p - 1, 1));
  useEffect(() => { setCurrentPage(1); }, [searchQuery, exportFilter]);

  const updateLastVisited = (page) => { const newVisits = { ...lastVisited, [page]: new Date().toISOString() }; setLastVisited(newVisits); localStorage.setItem('lba_last_visited', JSON.stringify(newVisits)); };
  const handleExportCSV = () => { 
      if (!members) return; 
      const headers = ["ID", "Name", "Email", "Phone", "Category", "Title", "Committee", "Status", "Joined", "Volunteer Shifts", "Masterclass", "Accolades", "Student ID", "ID Lace", "ID Lace Date", "Intro Video", "Orientation"]; 
      const rows = members.filter(m => m != null).map(m => {
          const volCount = events.reduce((acc, ev) => acc + (ev.shifts?.filter(s => s.volunteers?.includes(m.memberId)).length || 0), 0);
          const mcCompleted = [1,2,3,4,5].filter(id => masterclassData.moduleAttendees?.[id]?.includes(m.memberId)).map(id => `Mod ${id}`).join(', ');
          return [ 
              m?.memberId, 
              m?.name, 
              m?.email, 
              m?.phone || '', 
              m?.positionCategory, 
              m?.specificTitle, 
              m?.committee || '', 
              m?.status, 
              getSafeDateString(m?.joinedDate) || '',
              volCount,
              mcCompleted,
              (m?.accolades || []).join('; '),
              m?.studentId || '',
              m?.idLaceIssued ? 'Issued' : 'Pending',
              m?.idLaceIssuedAt ? (getSafeDateString(m.idLaceIssuedAt) || '') : '',
              m?.videoAck?.intro?.at ? getSafeDateString(m.videoAck.intro.at) : '',
              m?.videoAck?.orientation?.at ? getSafeDateString(m.videoAck.orientation.at) : ''
          ];
      }); 
      generateCSV(headers, rows, `LBA_Registry_${new Date().toISOString().split('T')[0]}.csv`); 
  };
  const handleBulkEmail = () => { const targets = selectedBaristas.length > 0 ? members.filter(m => m && selectedBaristas.includes(m.memberId)) : members.filter(m => m != null); const emails = targets.map(m => m?.email).filter(e => e).join(','); if (emails) { if (emails.length > 1500) { try { navigator.clipboard.writeText(emails); } catch (e) {} alert("There are too many recipients for one link, so the email addresses were copied. Gmail will open - paste them into the BCC field."); openGmail({}); } else openGmail({ bcc: emails }); } };
  const toggleSelectAll = () => { if (selectedBaristas.length === paginatedRegistry.length && paginatedRegistry.length > 0) { setSelectedBaristas([]); } else { setSelectedBaristas(paginatedRegistry.filter(m => m != null).map(m => m.memberId)); } };
  const toggleSelectBarista = (id) => { if (selectedBaristas.includes(id)) setSelectedBaristas(prev => prev.filter(mid => mid !== id)); else setSelectedBaristas(prev => [...prev, id]); };
  const getSafeDateString = (dateVal) => { if (!dateVal) return ''; if (typeof dateVal === 'string') return dateVal.split('T')[0]; if (dateVal.toDate) return dateVal.toDate().toISOString().split('T')[0]; return ''; };
  const generateSecureDailyKey = () => {
    // Characters that are easy to read (removed 0, O, 1, I, L)
    const charset = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
    const uint32 = new Uint32Array(6); 
    window.crypto.getRandomValues(uint32); // Cryptographically secure random values
    
    let result = "";
    for (let i = 0; i < uint32.length; i++) {
        result += charset[uint32[i] % charset.length];
    }
    return result;
};
  const logAction = async (action, details) => { if (!profile) return; try { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'activity_logs'), { action, details, actor: profile.name, actorId: profile.memberId, timestamp: serverTimestamp() }); } catch (err) { console.error("Logging failed:", err); } };
  
  useEffect(() => {
      if (!user) return;
      const unsubProfile = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'registry', profile.memberId), (docSnap) => { if (docSnap.exists()) { const data = docSnap.data(); if (JSON.stringify(data) !== JSON.stringify(profile)) { setProfile(data); localStorage.setItem('lba_profile', JSON.stringify(data)); } } });
      let unsubReg = () => {}; if (isOfficer || isCare) { unsubReg = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'registry'), (s) => setMembers(s.docs.map(d => { const { password: _pw, ...rest } = d.data(); return { ...(isOfficer ? d.data() : rest), id: d.id, committee: normCommittee(d.data().committee) }; }))); }
      const unsubEvents = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'events'), (s) => { const all = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(e => !e.internalMeeting || isCommitteePlus); setEventsAll(all); setEvents(all.filter(e => !e.cancelled)); });
      const unsubAnn = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'announcements'), (s) => setAnnouncements(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => postTime(b) - postTime(a))));
      const unsubSug = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'suggestions')), (s) => { const data = s.docs.map(d => ({ id: d.id, ...d.data() })); data.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0)); setSuggestions(data); });
      let unsubApps = () => {}; if (isSuperAdmin) unsubApps = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'applications')), (s) => setCommitteeApps(s.docs.map(d => ({ id: d.id, ...d.data(), committee: normCommittee(d.data().committee) }))));
      const unsubUserApps = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'applications'), where('memberId', '==', profile.memberId)), (s) => setUserApplications(s.docs.map(d => ({ id: d.id, ...d.data() }))));
      let unsubProjects = () => {}; if (isOfficer) unsubProjects = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'projects'), orderBy('createdAt', 'desc')), (s) => setProjects(s.docs.map(d => ({ id: d.id, ...d.data() }))));
      let unsubTasks = () => {}; if (isOfficer) unsubTasks = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'tasks')), (s) => setTasks(s.docs.map(d => ({ id: d.id, ...d.data() }))));
      let unsubLogs = () => {}; if (isSuperAdmin) unsubLogs = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'activity_logs'), orderBy('timestamp', 'desc'), limit(50)), (s) => setLogs(s.docs.map(d => ({ id: d.id, ...d.data() }))));
      let unsubInv = () => {}; if (isOfficer || isCare) unsubInv = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'inventory'), (s) => setInventory(s.docs.map(d => ({ id: d.id, ...d.data() }))));
      const unsubPolls = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'polls'), orderBy('createdAt', 'desc')), (s) => setPolls(s.docs.map(d => ({ id: d.id, ...d.data() }))));
      const unsubSeries = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'series_posts'), orderBy('createdAt', 'desc')), (s) => setSeriesPosts(s.docs.map(d => ({ id: d.id, ...d.data() }))));
      const unsubOps = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops'), (s) => s.exists() && setHubSettings(s.data()));
      const unsubVideos = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'videos'), (snap) => { if (snap.exists()) { const d = snap.data(); setVideoSettings(d); setVideoForm({ required: !!d.required, intro: { title: '', url: '', minSeconds: 60, ...(d.intro || {}) }, orientation: { title: '', url: '', minSeconds: 120, ...(d.orientation || {}) } }); } else setVideoSettings({}); });
      const fbCol = collection(db, 'artifacts', appId, 'public', 'data', 'feedback');
      const unsubFb = onSnapshot(isOfficer ? query(fbCol) : query(fbCol, where('memberId', '==', profile.memberId)), (s) => { const d = s.docs.map(x => ({ id: x.id, ...x.data() })); d.sort((a, b) => postTime(b) - postTime(a)); setFeedbackList(d); }, () => {});
      const unsubBadges = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'badges'), (s) => { if (s.exists() && Array.isArray(s.data().list) && s.data().list.length) setBadgeDefs(s.data().list); else setBadgeDefs(DEFAULT_BADGES); }, () => {});
      let unsubAlumniDir = () => {}; if (isCommitteePlus || isAlumniPortal) unsubAlumniDir = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'alumni_directory'), (s) => setAlumniDir(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {});
      let unsubPlans = () => {}; let unsubPledges = () => {};
      if (isCommitteePlus) { unsubPlans = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'ops_plans'), (s) => setOpsPlans(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {}); }
      else if (isAlumniPortal) { unsubPlans = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'ops_plans'), where('status', '==', 'published')), (s) => setOpsPlans(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {}); }
      if (isOfficer) { unsubPledges = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'alumni_pledges'), (s) => setPledges(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {}); }
      else if (isAlumniPortal) { unsubPledges = onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', 'alumni_pledges'), where('memberId', '==', profile.memberId)), (s) => setPledges(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {}); }
      const unsubAlumni = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'alumni'), (s) => setAlumniCfg(s.exists() ? s.data() : null), () => {});
      const unsubKeys = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'keys'), (s) => { if (s.exists()) setSecureKeys(s.data()); setKeysLoaded(true); }, () => {});
      const unsubLegacy = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'legacy', 'main'), (s) => { if(s.exists()) { setLegacyContent(s.data()); const data = s.data(); setLegacyForm({ ...data, achievements: data.achievements || [], imageUrl: data.imageUrl || '', galleryUrl: data.galleryUrl || '', imageSettings: data.imageSettings || { objectFit: 'cover', objectPosition: 'center' } }); if (data.establishedDate) { const today = new Date(); const est = new Date(data.establishedDate); if (today.getMonth() === est.getMonth() && today.getDate() === est.getDate()) setIsAnniversary(true); } } });
      const unsubMC = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'masterclass', 'tracker'), (s) => { if(s.exists()) setMasterclassData(s.data()); else setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'masterclass', 'tracker'), { certTemplate: '', moduleAttendees: { 1: [], 2: [], 3: [], 4: [], 5: [] }, moduleDetails: {} }); });
      let unsubHo = () => {}; if (isCommitteePlus) unsubHo = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'handover_notes'), (s) => setHoNotes(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {});
      let unsubPosts = () => {}; if (isOfficer || isAlumniPortal) unsubPosts = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'alumni_posts'), (s) => setAlumniPosts(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {});
      return () => { unsubHo(); unsubPosts(); unsubPlans(); unsubPledges(); unsubAlumniDir(); unsubAlumni(); unsubProfile(); unsubReg(); unsubEvents(); unsubAnn(); unsubSug(); unsubApps(); unsubUserApps(); unsubProjects(); unsubTasks(); unsubLogs(); unsubInv(); unsubVideos(); unsubBadges(); unsubFb(); unsubPolls(); unsubSeries(); unsubOps(); unsubKeys(); unsubLegacy(); unsubMC(); };
  }, [user, isSuperAdmin, isOfficer, isCare, isAlumniPortal, isCommitteePlus, profile.memberId]);
  useEffect(() => {
    if (!user || !profile.memberId) return;
    const base = (n) => collection(db, 'artifacts', appId, 'public', 'data', n); const all = isOfficer || isCare;
    const u1 = onSnapshot(all ? base('sanctions') : query(base('sanctions'), where('memberId', '==', profile.memberId)), (s) => setSanctions(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {});
    const u2 = onSnapshot(all ? base('excuse_requests') : query(base('excuse_requests'), where('memberId', '==', profile.memberId)), (s) => setExcuses(s.docs.map(d => ({ ...d.data(), id: d.id }))), () => {});
    const u3 = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'standing'), (s) => setStandingCfg(s.exists() ? s.data() : null), () => {});
    return () => { u1(); u2(); u3(); };
  }, [user, isOfficer, isCare, profile.memberId]);

  useEffect(() => { if (attendanceEvent && events.length > 0) { const liveEvent = events.find(e => e.id === attendanceEvent.id); if (liveEvent) setAttendanceEvent(liveEvent); } }, [events]);
  useEffect(() => { const head = document.head; let linkIcon = document.querySelector("link[rel~='icon']"); if (!linkIcon) { linkIcon = document.createElement('link'); linkIcon.rel = 'icon'; head.appendChild(linkIcon); } linkIcon.href = APP_ICON_URL; }, []);

  const handleUpdateProfile = async (e) => { e.preventDefault(); if (settingsForm.email && settingsForm.email !== profile.email && !isAllowedEmail(settingsForm.email)) { alert(EMAIL_RULE_MSG); return; } if (settingsForm.phone && !isValidPhone(settingsForm.phone)) { alert("Please enter a valid mobile number (10 to 13 digits)."); return; } if (settingsForm.studentId && !isValidStudentId(settingsForm.studentId)) { alert("Student ID may only contain letters, numbers and dashes."); return; } setSavingSettings(true); try { const ch = { name: String(settingsForm.name || profile.name || '').trim(), nickname: settingsForm.nickname || '', email: String(settingsForm.email || '').toLowerCase(), phone: String(settingsForm.phone || '').trim(), photoUrl: settingsForm.photoUrl || '' }; const bm = parseInt(settingsForm.birthMonth), bd = parseInt(settingsForm.birthDay); if (!isNaN(bm)) ch.birthMonth = bm; if (!isNaN(bd)) ch.birthDay = bd; const sid = String(settingsForm.studentId || '').trim().toUpperCase(); if (sid && sid !== String(profile.studentId || '').toUpperCase()) ch.studentId = sid; await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', profile.memberId), ch); const updated = { ...profile, ...ch }; setProfile(updated); localStorage.setItem('lba_profile', JSON.stringify(updated)); alert("Profile updated successfully!"); } catch(err) { console.error(err); alert("Failed to update profile."); } finally { setSavingSettings(false); } };
  const handleForcedPassword = async (e) => { e.preventDefault(); if (pwBusy) return; if (pwForced.new !== pwForced.confirm) return alert('The new passwords do not match.'); if (pwForced.new.length < 8) return alert('Please use at least 8 characters.'); if (pwForced.new === pwForced.current) return alert('Please choose a password different from the temporary one.'); setPwBusy(true); try { const cu = auth.currentUser; if (!cu || !cu.email) { alert('Please log out and log in again, then retry.'); setPwBusy(false); return; } await reauthenticateWithCredential(cu, EmailAuthProvider.credential(cu.email, authPw(pwForced.current))); await updatePassword(cu, authPw(pwForced.new)); await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', profile.memberId), { mustChangePassword: deleteField() }); setPwForced({ current: '', new: '', confirm: '' }); alert('Password changed. Thank you!'); } catch (err) { alert(/credential|password/i.test(String((err && err.code) || (err && err.message))) ? 'The temporary password is not correct.' : 'Could not change the password. Please try again.'); } setPwBusy(false); };
  const handleChangePassword = async (e) => { e.preventDefault(); if (passwordForm.new !== passwordForm.confirm) return alert("New passwords do not match."); if (passwordForm.new.length < 8) return alert("Please use at least 8 characters."); try { const cu = auth.currentUser; if (!cu || !cu.email) return alert("Please log out and log in again, then retry."); await reauthenticateWithCredential(cu, EmailAuthProvider.credential(cu.email, authPw(passwordForm.current))); await updatePassword(cu, authPw(passwordForm.new)); setPasswordForm({ current: '', new: '', confirm: '' }); alert("Password changed successfully."); } catch (err) { alert(/credential|password/i.test(String((err && err.code) || (err && err.message))) ? "Incorrect current password." : "Failed to change password."); } };
  useEffect(() => {
    if (!isOfficer || !keysLoaded || !profile || !profile.memberId) return;
    const today = ymd(new Date()); const patch = {};
    [['officerKey', 'KAP-OFF'], ['headKey', 'KAP-HEAD'], ['commKey', 'KAP-COMM'], ['bypassKey', 'KAP-PASS']].forEach(([k, pre]) => { if (!secureKeys || !secureKeys[k]) patch[k] = `${pre}-${randomKey(6)}`; });
    if (!secureKeys || !secureKeys.dailyKey || secureKeys.dailyKeyDate !== today) { patch.dailyKey = randomKey(6); patch.dailyKeyDate = today; }
    if (Object.keys(patch).length) setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'keys'), patch, { merge: true }).catch(() => {});
  }, [isOfficer, keysLoaded, secureKeys]);
  const handleDeleteSuggestion = async (id) => { if(!confirm("Are you sure you want to delete this suggestion?")) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'suggestions', id)); logAction("Delete Suggestion", `Deleted suggestion ID: ${id}`); } catch (err) { notifyErr(err); } };
  const handlePostSuggestion = async (e) => { e.preventDefault(); if (isLimited) return alert(isExpired ? "Your membership is expired. Please renew to post suggestions." : PENDING_MSG); if (!suggestionText.trim()) return; try { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'suggestions'), { text: suggestionText, authorId: profile.memberId, authorName: "Anonymous", createdAt: serverTimestamp() }); setSuggestionText(""); alert("Suggestion submitted anonymously!"); } catch (err) { notifyErr(err); } };
  const handleCreatePoll = async (e) => { e.preventDefault(); const validOptions = newPoll.options.filter(o => o.trim() !== ''); if (!newPoll.question || validOptions.length < 2) return alert("A question and at least 2 options are required."); try { const formattedOptions = validOptions.map((opt, idx) => ({ id: idx + 1, text: opt, votes: [] })); await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'polls'), { question: newPoll.question, options: formattedOptions, createdBy: profile.name, createdAt: serverTimestamp(), status: 'active' }); setShowPollForm(false); setNewPoll({ question: '', options: ['', ''] }); logAction("Create Poll", `Created poll: ${newPoll.question}`); } catch (e) { notifyErr(e); } };
  const handleVotePoll = async (pollId, optionId) => { if (isLimited) return alert(isExpired ? "Renew membership to vote." : PENDING_MSG); try { const pollRef = doc(db, 'artifacts', appId, 'public', 'data', 'polls', pollId); const poll = polls.find(p => p.id === pollId); if (!poll) return; const updatedOptions = poll.options.map(opt => { const newVotes = opt.votes.filter(uid => uid !== profile.memberId); if (opt.id === optionId) newVotes.push(profile.memberId); return { ...opt, votes: newVotes }; }); await updateDoc(pollRef, { options: updatedOptions }); } catch (e) { notifyErr(e); } };
  const handleDeletePoll = async (id) => { if(!confirm("Delete this poll?")) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'polls', id)); } catch (e) { notifyErr(e); } };
  const handlePostSeries = async (e) => { e.preventDefault(); const validUrls = newSeriesPost.imageUrls.filter(url => url.trim() !== ''); if (validUrls.length === 0) return alert("At least one image URL is required."); try { if (editingSeriesId) { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'series_posts', editingSeriesId), { title: newSeriesPost.title, imageUrls: validUrls, caption: newSeriesPost.caption, lastEdited: serverTimestamp() }); logAction("Update Series", `Updated Barista Diaries: ${newSeriesPost.title}`); setEditingSeriesId(null); } else { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'series_posts'), { title: newSeriesPost.title, imageUrls: validUrls, caption: newSeriesPost.caption, author: profile.name, authorId: profile.memberId, createdAt: serverTimestamp() }); logAction("Post Series", `Posted to Barista Diaries: ${newSeriesPost.title}`); } setShowSeriesForm(false); setNewSeriesPost({ title: '', imageUrls: [''], caption: '' }); } catch (e) { notifyErr(e); } };
  const handleEditSeries = (post) => { setNewSeriesPost({ title: post.title, imageUrls: post.imageUrls && post.imageUrls.length > 0 ? post.imageUrls : [post.imageUrl || ''], caption: post.caption }); setEditingSeriesId(post.id); setShowSeriesForm(true); };
  const handleDeleteSeries = async (id) => { if(!confirm("Delete this post?")) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'series_posts', id)); } catch (e) { notifyErr(e); } };
  const addShift = () => { if (!tempShift.date || !tempShift.name) return alert("Date and Shift Name are required."); setNewEvent(prev => ({ ...prev, shifts: [...(prev.shifts||[]), { id: crypto.randomUUID(), date: tempShift.date, name: tempShift.name, startTime: tempShift.startTime, endTime: tempShift.endTime, capacity: tempShift.capacity, volunteerCapacity: tempShift.volunteerCapacity, attendees: [], volunteers: [] }] })); setTempShift({ date: '', name: '', startTime: '', endTime: '', capacity: 50, volunteerCapacity: 5 }); };
  const removeShift = (id) => { setNewEvent(prev => ({ ...prev, shifts: prev.shifts.filter(s => s.id !== id) })); };
  const handleShiftRegistration = async (ev, shiftId, role) => { if (role === 'volunteer' && myStanding.blocked && !(ev.shifts || []).some(sh => sh.id === shiftId && (sh.volunteers || []).includes(profile.memberId))) return alert(blockedMsg()); if (isLimited) return alert(isExpired ? "Your membership is expired. Please renew first." : PENDING_MSG); const eventRef = doc(db, 'artifacts', appId, 'public', 'data', 'events', ev.id); const updatedShifts = ev.shifts.map(shift => { if (shift.id === shiftId) { const listKey = role === 'volunteer' ? 'volunteers' : 'attendees'; const capKey = role === 'volunteer' ? 'volunteerCapacity' : 'capacity'; const currentList = shift[listKey] || []; const isRegistered = currentList.includes(profile.memberId); if (isRegistered) { return { ...shift, [listKey]: currentList.filter(id => id !== profile.memberId) }; } else { if (currentList.length >= shift[capKey]) { alert(`This shift is full for ${role}s!`); return shift; } return { ...shift, [listKey]: [...currentList, profile.memberId] }; } } return shift; }); try { await updateDoc(eventRef, { shifts: updatedShifts }); } catch(err) { console.error(err); } };
  const handleAddAchievement = () => { if (!tempAchievement.text.trim()) return; const newAch = { text: tempAchievement.text.trim(), date: tempAchievement.date || new Date().toISOString().split('T')[0] }; const updatedList = [...(legacyForm.achievements || []), newAch].sort((a,b) => new Date(a.date) - new Date(b.date)); setLegacyForm(prev => ({ ...prev, achievements: updatedList })); setTempAchievement({ date: '', text: '' }); };
  const handleUpdateAchievement = (index, field, value) => { const updated = [...legacyForm.achievements]; updated[index] = { ...updated[index], [field]: value }; updated.sort((a,b) => new Date(a.date || '1970-01-01') - new Date(b.date || '1970-01-01')); setLegacyForm(prev => ({ ...prev, achievements: updated })); };
  const handleRemoveAchievement = (index) => { setLegacyForm(prev => ({ ...prev, achievements: prev.achievements.filter((_, i) => i !== index) })); };
  const handleAddEvent = async (e) => { e.preventDefault(); try { const eventPayload = { ...newEvent, name: newEvent.name.toUpperCase(), venue: newEvent.venue.toUpperCase() }; delete eventPayload.id;
    if (editingEvent) {
      const live = (eventsAll || []).find(x => x.id === editingEvent.id) || editingEvent;
      const endOld = String(live.endDate || live.startDate || ''); const pastNow = endOld && endOld < ymd(new Date());
      if (pastNow && (!!live.attendanceRequired !== !!newEvent.attendanceRequired || live.startDate !== newEvent.startDate) && !confirm('This event has already happened. Changing its date or the "attendance required" setting changes every member\'s attendance percentage. Save anyway?')) return;
      delete eventPayload.createdAt; delete eventPayload.attendees; delete eventPayload.registered; delete eventPayload.excused;
      eventPayload.shifts = (newEvent.shifts || []).map(sh => { const o = (live.shifts || []).find(z => z.id === sh.id); return o ? { ...sh, attendees: o.attendees || [], volunteers: o.volunteers || [] } : sh; });
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events', editingEvent.id), eventPayload); logAction("Update Event", `Updated event: ${newEvent.name}`); setEditingEvent(null);
    } else { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'events'), { ...eventPayload, createdAt: serverTimestamp(), attendees: [], registered: [] }); logAction("Create Event", `Created event: ${newEvent.name}`); }
    setShowEventForm(false); setNewEvent({ name: '', startDate: '', endDate: '', startTime: '', endTime: '', venue: '', description: '', attendanceRequired: false, evaluationLink: '', isVolunteer: false, registrationRequired: true, openForAll: true, volunteerTarget: { officer: 0, committee: 0, member: 0 }, shifts: [], masterclassModuleIds: [], scheduleType: 'WHOLE_DAY' }); } catch (err) { notifyErr(err); } };
  const handleEditEvent = (ev) => { setNewEvent({ ...ev, masterclassModuleIds: ev.masterclassModuleIds || (ev.masterclassModuleId ? [ev.masterclassModuleId] : []), shifts: ev.shifts || [], scheduleType: ev.scheduleType || 'WHOLE_DAY', attendanceRequired: ev.attendanceRequired || false, evaluationLink: ev.evaluationLink || '', isVolunteer: ev.isVolunteer || false, registrationRequired: ev.registrationRequired !== undefined ? ev.registrationRequired : true, openForAll: ev.openForAll !== undefined ? ev.openForAll : true, volunteerTarget: ev.volunteerTarget || { officer: 0, committee: 0, member: 0 } }); setEditingEvent(ev); setShowEventForm(true); };
  const handleDeleteEvent = async (id) => { const ev = (eventsAll || []).find(x => x.id === id) || {}; const hasRecords = (ev.attendees || []).length || (ev.excused || []).length || (ev.registered || []).length || (ev.shifts || []).some(sh => (sh.attendees || []).length || (sh.volunteers || []).length);
    try { if (hasRecords) { if (!confirm('This event already has registrations or attendance. It will be CANCELLED instead of deleted: hidden from members, not counted in attendance, and kept in history. You can restore it later. Continue?')) return; await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events', id), { cancelled: true, cancelledAt: new Date().toISOString(), cancelledBy: profile.name || '' }); logAction("Cancel Event", `Cancelled event: ${ev.name || id}`); }
      else { if (!confirm('Delete this event? It has no registrations or attendance yet.')) return; await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events', id)); logAction("Delete Event", `Deleted event: ${ev.name || id}`); } } catch (err) { notifyErr(err); } };
  const handleRestoreEvent = async (id) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'events', id), { cancelled: false, restoredAt: new Date().toISOString(), restoredBy: profile.name || '' }); logAction("Restore Event", id); } catch (err) { notifyErr(err); } };
  const handleToggleAttendanceLocal = async (memberId) => { if (!attendanceEvent || !memberId) return; const eventRef = doc(db, 'artifacts', appId, 'public', 'data', 'events', attendanceEvent.id); const isPresent = attendanceEvent.attendees?.includes(memberId); try { if (isPresent) { await updateDoc(eventRef, { attendees: arrayRemove(memberId) }); } else { await updateDoc(eventRef, { attendees: arrayUnion(memberId) }); } if (attendanceEvent.masterclassModuleIds && attendanceEvent.masterclassModuleIds.length > 0) { const trackerRef = doc(db, 'artifacts', appId, 'public', 'data', 'masterclass', 'tracker'); const updates = {}; attendanceEvent.masterclassModuleIds.forEach(modId => { updates[`moduleAttendees.${modId}`] = isPresent ? arrayRemove(memberId) : arrayUnion(memberId); }); await updateDoc(trackerRef, updates); } setAttendanceEvent(prev => ({ ...prev, attendees: isPresent ? prev.attendees.filter(id => id !== memberId) : [...(prev.attendees || []), memberId] })); } catch (err) { notifyErr(err); } };
  const handleDownloadAttendance = () => { if (!attendanceEvent) return; const validMembers = members.filter(m => m != null); const presentMembers = validMembers.filter(m => attendanceEvent.attendees?.includes(m.memberId)); const headers = ["Name", "ID", "Position"]; const rows = presentMembers.sort((a,b) => (a.name || "").localeCompare(b.name || "")).map(m => [m.name, m.memberId, m.specificTitle]); generateCSV(headers, rows, `${attendanceEvent.name.replace(/\s+/g, '_')}_Attendance.csv`); };
  const handleRegisterEvent = async (ev) => { if (isLimited) return alert(isExpired ? "Your membership is expired. Please renew to join events." : PENDING_MSG); const eventRef = doc(db, 'artifacts', appId, 'public', 'data', 'events', ev.id); const isRegistered = ev.registered?.includes(profile.memberId); try { if (isRegistered) { await updateDoc(eventRef, { registered: arrayRemove(profile.memberId) }); } else { await updateDoc(eventRef, { registered: arrayUnion(profile.memberId) }); } } catch (err) { notifyErr(err); } };
  const handlePostAnnouncement = async (e) => { e.preventDefault(); try { if (editingAnnouncement) { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'announcements', editingAnnouncement.id), { ...newAnnouncement, lastEdited: serverTimestamp() }); logAction("Update Announcement", `Updated announcement: ${newAnnouncement.title}`); setEditingAnnouncement(null); } else { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'announcements'), { ...newAnnouncement, date: new Date().toISOString(), createdAt: serverTimestamp() }); logAction("Post Announcement", `Posted announcement: ${newAnnouncement.title}`); } setShowAnnounceForm(false); setNewAnnouncement({ title: '', content: '' }); } catch (err) { alert("The notice could not be posted: " + ((err && err.message) || 'unknown error')); } };
  const handleDeleteAnnouncement = async (id) => { if(!confirm("Delete this announcement?")) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'announcements', id)); logAction("Delete Announcement", `Deleted announcement ID: ${id}`); } catch (err) { notifyErr(err); } };
  const handleEditAnnouncement = (ann) => { setNewAnnouncement({ title: ann.title, content: ann.content }); setEditingAnnouncement(ann); setShowAnnounceForm(true); };
  const handleSaveLegacy = async () => { try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'legacy', 'main'), legacyForm); logAction("Update Legacy", "Updated About Us / Legacy content"); setIsEditingLegacy(false); } catch (err) { notifyErr(err); } };
  const handleUpdateMemberDetails = async (e) => { e.preventDefault(); if (!editingMember) return; try { const docId = editingMember.id || editingMember.memberId; const memberRef = doc(db, 'artifacts', appId, 'public', 'data', 'registry', docId); const upd = { joinedDate: new Date(editMemberForm.joinedDate).toISOString() }; if (String(editingMember.positionCategory).toUpperCase() === 'EXECOMM') { if (editMemberForm.guideStart && editMemberForm.guideEnd && editMemberForm.guideEnd < editMemberForm.guideStart) throw new Error('The guide year must end after it starts.'); upd.guideFor = (editMemberForm.guideFor || '').trim(); upd.guideStart = editMemberForm.guideStart || ''; upd.guideEnd = editMemberForm.guideEnd || ''; } await updateDoc(memberRef, upd); logAction("Update Member", `Updated details for ${editingMember.name}`); setEditingMember(null); alert("Member details updated."); } catch(err) { alert("Failed to update member: " + err.message); } };
  const handleBulkAddMasterclass = async () => { if (selectedMcMembers.length === 0) return alert("No members selected!"); const currentAttendees = masterclassData.moduleAttendees?.[adminMcModule] || []; const updatedAttendees = [...new Set([...currentAttendees, ...selectedMcMembers])]; const newData = { ...masterclassData, moduleAttendees: { ...masterclassData.moduleAttendees, [adminMcModule]: updatedAttendees } }; try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'masterclass', 'tracker'), newData); logAction("Masterclass Add", `Added ${selectedMcMembers.length} to Module ${adminMcModule}`); setSelectedMcMembers([]); setAdminMcSearch(''); alert(`Added ${selectedMcMembers.length} attendees to Module ${adminMcModule}`); } catch (e) { notifyErr(e); } };
  const handleSaveCertTemplate = async () => { try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'masterclass', 'tracker'), masterclassData); alert("Template Saved"); } catch (e) { notifyErr(e); } };
  const handleSaveMcCurriculum = async () => { try { const newData = { ...masterclassData, moduleDetails: { ...masterclassData.moduleDetails, [adminMcModule]: tempMcDetails } }; await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'masterclass', 'tracker'), newData); logAction("Update Curriculum", `Updated Module ${adminMcModule}`); setEditingMcCurriculum(false); alert("Curriculum Updated"); } catch (e) { notifyErr(e); } };
  const handleUpdateGcashNumber = async () => { if (!newGcashNumber.trim()) return; try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops'), { ...hubSettings, gcashNumber: newGcashNumber }); logAction("Update GCash", `Changed GCash number to ${newGcashNumber}`); setNewGcashNumber(''); alert("GCash Number Updated Successfully"); } catch (err) { alert("Failed to update GCash Number"); } };
  const submitApplication = async (payload) => { if (myStanding.blocked) return alert(blockedMsg()); if (isLimited) return alert(isExpired ? "Your membership is expired. Please renew to apply." : PENDING_MSG); setSubmittingApp(true); try { const snap = await getDocs(query(collection(db, 'artifacts', appId, 'public', 'data', 'applications'), where('memberId', '==', profile.memberId))); if (snap.docs.some(d => ['pending', 'for_interview'].includes(d.data().status))) { alert("You already have an application in progress. Please wait for the officers' update."); return; } await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'applications'), { memberId: profile.memberId, name: profile.name, email: profile.email, studentId: profile.studentId || '', program: profile.program || '', status: 'pending', createdAt: serverTimestamp(), statusUpdatedAt: serverTimestamp(), ...payload }); alert("Application submitted successfully!"); } catch (err) { alert("Failed to submit application."); } finally { setSubmittingApp(false); } };
  const handleApplyCommittee = async (e, targetCommittee) => { e.preventDefault(); await submitApplication({ appType: 'committee', committee: targetCommittee, role: 'Committee Member' }); };
  const handleApplyOfficer = async (e) => { e.preventDefault(); if (myStanding.blocked) return alert(blockedMsg()); const f = officerForm; if (!f.role) return alert("Please choose the position you are applying for."); if (!/^https?:\/\/\S+\.\S+/i.test((f.resumeLink || '').trim())) return alert("Please paste a link to your resume (for example a Google Drive link set to 'Anyone with the link can view')."); if (!f.intro.trim() || !f.whyFit.trim() || !f.plan.trim() || f.answers.some(a => !a.trim())) return alert("Please answer every question before submitting."); await submitApplication({ appType: 'officer', committee: 'Executive Board', role: f.role, resumeLink: f.resumeLink.trim(), intro: f.intro.trim(), whyFit: f.whyFit.trim(), plan: f.plan.trim(), answers: EXEC_QUESTIONS.map((q, i) => ({ q, a: f.answers[i].trim() })) }); setOfficerForm(EMPTY_OFFICER_FORM); };
  const handleCreateProject = async (e) => { e.preventDefault(); try { const validMembers = members.filter(m => m != null); const projectHead = validMembers.find(m => m?.memberId === newProject.projectHeadId); const payload = { title: newProject.title, description: newProject.description, deadline: newProject.deadline, projectHeadId: newProject.projectHeadId, projectHeadName: projectHead ? projectHead.name : '' }; if (editingProject) { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', editingProject.id), { ...payload, lastEdited: serverTimestamp() }); logAction("Update Project", `Updated project: ${newProject.title}`); setEditingProject(null); } else { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'projects'), { ...payload, createdBy: profile.memberId, createdAt: serverTimestamp(), status: 'active' }); logAction("Create Project", `Created project: ${newProject.title}`); } setShowProjectForm(false); setNewProject({ title: '', description: '', deadline: '', projectHeadId: '', projectHeadName: '' }); } catch (e) { notifyErr(e); } };
  const handleEditProject = (proj) => { setNewProject({ title: proj.title, description: proj.description, deadline: proj.deadline, projectHeadId: proj.projectHeadId, projectHeadName: proj.projectHeadName }); setEditingProject(proj); setShowProjectForm(true); };
  const handleSaveTask = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newTask.projectId) return alert("Task must belong to a project");
    if (!newTask.title || !newTask.title.trim()) return alert("Please enter a task title.");
    try {
      const assignee = members.find(m => m && m.memberId === newTask.assigneeId);
      const payload = { ...newTask, title: newTask.title.trim(), assigneeName: assignee ? assignee.name : '' };
      if (editingTask) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', editingTask.id), { ...payload, lastEdited: serverTimestamp() });
        logAction("Update Task", `Updated task: ${payload.title}`);
        setEditingTask(null);
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'), { ...payload, createdBy: profile.memberId, creatorName: profile.name, createdAt: serverTimestamp() });
        logAction("Create Task", `Created task: ${payload.title}`);
      }
      setShowTaskForm(false);
      setNewTask({ ...EMPTY_TASK, projectId: newTask.projectId });
    } catch (err) { console.error(err); alert("Could not save the task. Please try again."); }
  };
  const handleUpdateTaskStatus = async (taskId, newStatus) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId), { status: newStatus }); } catch (err) { notifyErr(err); } };
  const handleDeleteTask = async (id) => { if(!confirm("Delete this task?")) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', id)); logAction("Delete Task", `Deleted task ID: ${id}`); } catch (err) { notifyErr(err); } };
  const handleEditTask = (task) => { setNewTask({ ...EMPTY_TASK, title: task.title || '', description: task.description || '', deadline: task.deadline || '', link: task.link || '', status: task.status || 'pending', notes: task.notes || '', projectId: task.projectId || '', committee: task.committee || '', assigneeId: task.assigneeId || '', assigneeName: task.assigneeName || '' }); setEditingTask(task); setShowTaskForm(true); };
  const initiateAppAction = (app, type) => { let subject = ""; let body = ""; const isEx = app.appType === 'officer'; const kind = isEx ? 'Executive Board' : 'Committee'; const where = isEx ? 'Executive Board' : committeeTitle(app.committee); const signature = "\n\nBest regards,\nLPU Baristas' Association"; if (type === 'for_interview') { subject = `LBA ${kind} Application: Interview Invitation`; body = `Dear ${app.name},\n\nWe have reviewed your application for ${isEx ? "the" : "the"} ${where} and would like to invite you for an interview.\n\nPlease let us know your availability.\n${signature}`; } else if (type === 'accepted') { subject = `LBA ${kind} Application: Congratulations!`; body = `Dear ${app.name},\n\nWe are pleased to inform you that you have been accepted as ${app.role} of the ${where}!\n\nWelcome to the team! We will add you to the group chat shortly.\n${signature}`; } else if (type === 'denied') { subject = `LBA ${kind} Application Update`; body = `Dear ${app.name},\n\nThank you for your interest in joining the LBA ${kind}. After careful consideration, we regret to inform you that we cannot move forward with your application at this time.\n\nWe encourage you to stay active and apply again in the future.\n${signature}`; } setEmailModal({ isOpen: true, app, type, subject, body }); };
  const confirmAppAction = async () => { if (!emailModal.app) return; try { const { app, type, subject, body } = emailModal; await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'applications', app.id), { status: type, statusUpdatedAt: serverTimestamp(), lastEmailSent: new Date().toISOString() }); if (type === 'accepted') { const isEx = app.appType === 'officer'; const newId = await handleUpdatePosition(app.memberId, isEx ? 'Officer' : 'Committee', app.role, isEx ? '' : normCommittee(app.committee), true); await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', newId || app.memberId), { accolades: arrayUnion(isEx ? `Executive Board - ${app.role}` : `${committeeTitle(app.committee)} - ${app.role}`) }); } logAction("Application Action", `${type.toUpperCase()} application for ${app.name}`); openGmail({ to: app.email, subject, body }); setEmailModal({ isOpen: false, app: null, type: '', subject: '', body: '' }); alert("Status updated and Gmail opened!"); } catch (err) { alert("Error updating status: " + ((err && err.message) || '')); } };
  const handleDeleteApp = async (id) => { if (!confirm("Delete this application?")) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'applications', id)); logAction("Delete App", `Deleted application ID: ${id}`); } catch (err) { notifyErr(err); } };
  const handleToggleRegistration = async () => { try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops'), { ...hubSettings, registrationOpen: !hubSettings.registrationOpen }); logAction("Toggle Reg", `Registration ${!hubSettings.registrationOpen ? 'Opened' : 'Closed'}`); } catch (err) { notifyErr(err); } };
  const handleToggleMaintenance = async () => { try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops'), { ...hubSettings, maintenanceMode: !hubSettings.maintenanceMode }); logAction("Toggle Maintenance", `Maintenance ${!hubSettings.maintenanceMode ? 'Enabled' : 'Disabled'}`); } catch (err) { notifyErr(err); } };
  const handleToggleRenewalMode = async () => { try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops'), { ...hubSettings, renewalMode: !hubSettings.renewalMode }); logAction("Toggle Renewal", `Renewal Mode ${!hubSettings.renewalMode ? 'ON' : 'OFF'}`); } catch (err) { notifyErr(err); } };
  const handleToggleAllowedPayment = async () => { const newMode = hubSettings.allowedPayment === 'gcash_only' ? 'both' : 'gcash_only'; try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops'), { ...hubSettings, allowedPayment: newMode }); } catch (err) { notifyErr(err); } };
  
  const handleToggleSuperAdmin = async (memberId, currentRole, name) => { 
      if (!isSuperAdmin) return; 
      const targetCat = members.find(m => m.memberId === memberId)?.positionCategory;
      const revertRole = targetCat === 'Officer' ? 'admin' : 'member';
      const newRoleToSet = currentRole === 'superadmin' ? revertRole : 'superadmin'; 
      if (!confirm(`Are you sure you want to ${newRoleToSet === 'superadmin' ? 'GRANT' : 'REVOKE'} System Admin access for ${name}?`)) return; 
      try { 
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', memberId), { role: newRoleToSet }); 
          logAction("Toggle Super Admin", `${newRoleToSet === 'superadmin' ? 'Granted' : 'Revoked'} admin access for ${name}`); 
          alert(`Successfully updated access for ${name}.`); 
      } catch (e) { alert("Failed to update access."); } 
  };

  const handleUpdatePosition = async (targetId, cat, specific = "", committee = "", explicitTitle = false) => { 
      if (!isSuperAdmin) return; 
      const validMembers = members.filter(m => m != null); 
      const target = validMembers.find(m => m.memberId === targetId); 
      if (!target) return; 
      let newId = target.memberId; 
      const isL = ['Officer', 'Committee'].includes(cat); 
 // Member IDs no longer carry a "C" suffix: a position change keeps the same ID (and the same login).
      // Title follows the category: moving someone to Member always makes the title Member.
      const catChanged = cat !== target.positionCategory;
      const validFor = (c, t) => (c === 'Officer' && OFFICER_TITLES.includes(t)) || (c === 'Committee' && COMMITTEE_TITLES.includes(t)) || (c === 'Org Adviser' && ['Faculty Adviser', 'Org Adviser'].includes(t));
      const defaultTitle = ({ Member: 'Member', Committee: 'Committee Member', 'Org Adviser': 'Faculty Adviser' })[cat] || cat;
      let title = specific || defaultTitle;
      if (cat === 'Member') title = 'Member';
      else if (catChanged && !explicitTitle && !validFor(cat, specific)) title = defaultTitle;
      const updates = { 
          positionCategory: cat, 
          specificTitle: title, 
          memberId: newId, 
          role: cat === 'Officer' ? 'admin' : (target.role === 'superadmin' ? 'superadmin' : 'member'), 
          paymentStatus: ['Officer', 'Committee', 'Alumni', 'Execomm', 'Org Adviser'].includes(cat) ? 'exempt' : target.paymentStatus, 
          committee: cat === 'Committee' ? normCommittee(committee) : "",
          categoriesHeld: Array.from(new Set([...(Array.isArray(target.categoriesHeld) ? target.categoriesHeld : []), target.positionCategory, cat].filter(c => ['Officer', 'Committee', 'Execomm', 'Alumni'].includes(c))))
      }; 
      // The login is tied to the Member ID, so a changed ID (C added or removed) needs a new login with a temporary password.
      let extra = {}; let tempNote = '';
      if (newId !== targetId) { try { const infoRef = doc(db, 'artifacts', appId, 'public', 'data', 'authinfo', newId); const inf = await getDoc(infoRef); const nv = (inf.exists() ? Number(inf.data().v) || 0 : 0) + 1; const tp = "LBA-" + randomKey(6); const nu = await createAuthAccount(newId, tp, nv); await setDoc(infoRef, { v: nv, at: new Date().toISOString() }); extra = { uid: nu, authMigrated: true, passwordResetAt: new Date().toISOString() }; tempNote = `New Member ID: ${newId}\nTemporary password: ${tp}\n\nSend this to ${target.name || 'the member'}. They log in with the NEW ID and should change the password in Profile.`; } catch (ae) { tempNote = `The new Member ID is ${newId}, but the new login could not be created (${(ae && ae.message) || ae}). Use Reset password on this member in the Registry.`; } }
      const toAlumni = cat === 'Alumni'; const fromAlumni = ['Alumni', 'Execomm'].includes(target.positionCategory);
      if (cat === 'Alumni' && !target.alumniTier) updates.alumniTier = ALUMNI_TIERS[0]; if (cat === 'Alumni' || cat === 'Execomm') updates.status = 'active'; if (cat === 'Execomm' && target.positionCategory !== 'Execomm') { const gs = new Date(); const ge = new Date(gs); ge.setFullYear(ge.getFullYear() + 1); updates.guideFor = ['Officer', 'Committee'].includes(target.positionCategory) ? (target.specificTitle || '') : (target.guideFor || ''); updates.guideStart = gs.toISOString().slice(0, 10); updates.guideEnd = ge.toISOString().slice(0, 10); }
      if (newId !== targetId) await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', targetId)); 
      const { id: _oldId, password: _oldPw, ...targetClean } = target; await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', newId), { ...targetClean, ...updates, ...extra }); 
      try { const dref = doc(db, 'artifacts', appId, 'public', 'data', 'alumni_directory', newId); if (toAlumni) { await setDoc(dref, { memberId: newId, name: target.name || '', tier: updates.alumniTier || target.alumniTier || ALUMNI_TIERS[0], program: target.program || '', gradYear: target.gradYear || '', currentWork: target.currentWork || '', headline: target.headline || '', currentRole: target.currentRole || '', currentCompany: target.currentCompany || '', kind: 'Alumni' }, { merge: true }); } else if (fromAlumni) { await deleteDoc(dref); } } catch (de) {}
      if (tempNote) { try { prompt('Copy this and send it to the member:', tempNote); } catch (pe) { alert(tempNote); } }
      return newId;
  };

  const handleToggleIdLace = async (m) => {
      if (!isOfficer || !m) return; const issuing = !m.idLaceIssued;
      try {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', m.memberId), issuing ? { idLaceIssued: true, idLaceIssuedAt: new Date().toISOString(), idLaceIssuedBy: profile.name } : { idLaceIssued: false, idLaceIssuedAt: '', idLaceIssuedBy: '' });
          const lace = inventory.find(i => i && /id\s*lace/i.test(String(i.name || '')));
          if (lace) await handleAdjustStock(lace, issuing ? -1 : 1, `${issuing ? 'Issued to' : 'Returned by'} ${m.name} (${m.memberId})`, true);
          logAction("ID Lace", `${issuing ? 'Issued ID lace to' : 'Undid ID lace for'} ${m.name}`);
      } catch (err) { alert("Could not update ID lace status: " + ((err && err.message) || '')); }
  };
  const handleConfirmPayment = async (m) => {
      if (!isOfficer || !m) return; const pd = m.paymentDetails || {};
      if (!confirm(`Confirm that you saw this GCash payment in the GCash records?\n\n${m.name}\nRef ${pd.refNo}\nPHP ${pd.amount || ''} from ${pd.payerName || '?'}`)) return;
      try { const meta = getMemberIdMeta(); const upd = { status: 'active', paymentStatus: 'paid', paymentDetails: { ...pd, status: 'confirmed', verifiedBy: profile.name, verifiedAt: new Date().toISOString() } }; if (pd.purpose === 'renewal') { upd.lastRenewedSY = meta.sy; upd.lastRenewedSem = meta.sem; upd.membershipType = 'renewal'; } await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', m.memberId), upd); logAction("Payment Confirmed", `Confirmed GCash ${pd.refNo} for ${m.name}`); }
      catch (err) { alert("Could not confirm payment: " + ((err && err.message) || '')); }
  };
  const handleRejectPayment = async (m) => {
      if (!isOfficer || !m) return; const pd = m.paymentDetails || {}; const why = window.prompt(`Reject the payment of ${m.name}?\nTell the member why (for example: reference not found in GCash):`, 'Reference not found in GCash records'); if (why == null) return;
      try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', m.memberId), { status: 'expired', paymentStatus: 'unpaid', paymentDetails: { ...pd, status: 'rejected', rejectedBy: profile.name, rejectedAt: new Date().toISOString(), rejectedReason: why.trim() } }); logAction("Payment Rejected", `Rejected GCash ${pd.refNo} for ${m.name}: ${why.trim()}`); }
      catch (err) { alert("Could not reject payment: " + ((err && err.message) || '')); }
  };
  const videoVersion = Number((videoSettings && videoSettings.version) || 1);
  const handleVideoAck = async (kind, extra) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', profile.memberId), { ['videoAck.' + kind]: { version: videoVersion, at: new Date().toISOString(), ...(extra || {}) } }); } catch (err) { alert("Could not save your confirmation. Please try again. " + ((err && err.message) || '')); } };
  const handleSaveVideoSettings = async (bump) => { if (!isSuperAdmin) return; if (bump && !confirm("Everyone will have to watch the videos and confirm again the next time they open the Hub. Continue?")) return; try { const clean = (v) => ({ title: (v.title || '').trim(), url: (v.url || '').trim(), minSeconds: Math.max(10, parseInt(v.minSeconds, 10) || 60) }); await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'videos'), { required: !!videoForm.required, intro: clean(videoForm.intro), orientation: clean(videoForm.orientation), version: bump ? videoVersion + 1 : videoVersion, updatedAt: new Date().toISOString(), updatedBy: profile.name }); logAction("Video Settings", bump ? "Updated videos and required everyone to watch again" : "Updated video settings"); alert(bump ? "Saved. Everyone must watch again." : "Saved."); } catch (err) { alert("Could not save: " + ((err && err.message) || '')); } };
  const handleAdjustStock = async (item, delta, reason, silent = false) => {
      const cur = Number(item.quantity || 0); const next = Math.max(0, cur + delta); const change = next - cur; if (change === 0) { if (!silent) alert("Stock cannot go below zero."); return; }
      try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'inventory', item.id), { quantity: next, updatedAt: new Date().toISOString(), updatedBy: profile.name, history: [...(item.history || []), { at: new Date().toISOString(), by: profile.name, change, balance: next, reason: reason || 'Adjustment' }].slice(-30) }); logAction("Inventory", `${item.name}: ${change > 0 ? '+' : ''}${change} (${reason || 'Adjustment'})`); }
      catch (err) { alert("Could not update stock: " + ((err && err.message) || '')); }
  };
  const handleSaveInventoryItem = async (e) => {
      e.preventDefault(); const name = (invForm.name || '').trim(); if (!name) return alert("Item name is required.");
      const qty = Math.max(0, parseInt(invForm.quantity, 10) || 0); const reorder = Math.max(0, parseInt(invForm.reorderLevel, 10) || 0); const nowIso = new Date().toISOString();
      const payload = { name, category: (invForm.category || '').trim() || 'General', unit: (invForm.unit || '').trim() || 'pcs', quantity: qty, reorderLevel: reorder, notes: (invForm.notes || '').trim(), updatedAt: nowIso, updatedBy: profile.name };
      try {
          if (editingInv) { const before = Number(editingInv.quantity || 0); const hist = qty !== before ? [{ at: nowIso, by: profile.name, change: qty - before, balance: qty, reason: 'Edited item' }] : []; await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'inventory', editingInv.id), { ...payload, history: [...(editingInv.history || []), ...hist].slice(-30) }); logAction("Inventory", `Edited item: ${name}`); }
          else { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'inventory'), { ...payload, createdAt: serverTimestamp(), history: [{ at: nowIso, by: profile.name, change: qty, balance: qty, reason: 'Initial stock' }] }); logAction("Inventory", `Added item: ${name}`); }
          setShowInvForm(false); setEditingInv(null); setInvForm(EMPTY_ITEM);
      } catch (err) { alert("Could not save item: " + ((err && err.message) || '')); }
  };
  const handleDeleteInventoryItem = async (item) => { if (!confirm(`Delete "${item.name}" from the inventory? This cannot be undone.`)) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'inventory', item.id)); logAction("Inventory", `Deleted item: ${item.name}`); } catch (err) { alert("Could not delete item."); } };
  
  const initiateRemoveMember = (mid, name) => { setConfirmDelete({ mid, name }); };
  const handleAlumniDecision = async (m, ok) => { if (ok) { const sa = standingForApplicant(m); if (sa.blocked) return alert(`${m.name} is on ${sa.standing} in Standing & Sanctions. Alumni approval is held until that is cleared.`); } let reason = ''; if (!ok) { reason = prompt('Reason for declining (optional, the applicant will see it):') ; if (reason === null) return; } else if (!confirm(`Approve ${m.name} as an alumni member?`)) return; try { const mk = m.memberId || m.id; await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', mk), ok ? { approval: 'approved', approvedBy: profile.name, approvedAt: new Date().toISOString() } : { approval: 'rejected', rejectedReason: reason || '', approvedBy: profile.name }); if (ok) await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_directory', mk), { memberId: mk, name: m.name || '', tier: m.alumniTier || ALUMNI_TIERS[0], program: m.program || '', gradYear: m.gradYear || '', currentWork: m.currentWork || '', kind: 'Alumni' }); logAction(ok ? 'Approve Alumni' : 'Decline Alumni', `${m.name} (${m.memberId || m.id})`); } catch (e) { alert('Could not save: ' + e.message); } };
  const handleAlumniTier = async (m, tier) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', m.memberId || m.id), { alumniTier: tier }); await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_directory', m.memberId || m.id), { tier }, { merge: true }); } catch (e) { alert('Could not save: ' + e.message); } };
  const handleSyncAlumniDir = async () => { const rows = (members || []).filter(m => m && String(m.positionCategory || '').toUpperCase() === 'ALUMNI' && m.approval !== 'pending' && m.approval !== 'rejected'); if (!rows.length) return alert('No alumni accounts found.'); if (!confirm(`Add or refresh ${rows.length} people in the alumni directory?`)) return; try { for (let i = 0; i < rows.length; i += 400) { const b = writeBatch(db); rows.slice(i, i + 400).forEach(m => { const mk = m.memberId || m.id; b.set(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_directory', mk), { memberId: mk, name: m.name || '', tier: m.alumniTier || m.specificTitle || String(m.positionCategory), program: m.program || '', gradYear: m.gradYear || '', currentWork: m.currentWork || '', kind: 'Alumni' }, { merge: true }); }); await b.commit(); } alert('Directory updated.'); } catch (e) { alert('Could not update: ' + e.message); } };
  const cardFromForm = () => { const f = acForm; const clean = (arr, keys) => (arr || []).map(r => { const o = {}; keys.forEach(k => { o[k] = String(r[k] || '').trim(); }); return o; }).filter(o => Object.values(o).some(Boolean)); return { headline: f.headline.trim(), currentRole: f.currentRole.trim(), currentCompany: f.currentCompany.trim(), phone: f.phone.trim(), shareContact: !!f.shareContact, links: Object.fromEntries(Object.entries(f.links).map(([k, v]) => [k, String(v || '').trim()])), workHistory: clean(f.workHistory, ['role', 'company', 'years']), business: { name: f.business.name.trim(), what: f.business.what.trim(), link: f.business.link.trim() }, competitions: clean(f.competitions, ['name', 'year', 'result']) }; };
  const handleSaveAlumniCard = async () => { setAcBusy(true); try { const c = cardFromForm(); await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', profile.memberId), { ...c, currentWork: c.currentCompany }); const pub = { ...c, currentWork: c.currentCompany, name: profile.name, program: profile.program || '', gradYear: profile.gradYear || '', email: c.shareContact ? (profile.email || '') : '', phone: c.shareContact ? c.phone : '' }; await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_directory', profile.memberId), pub, { merge: true }).catch(() => {}); const updated = { ...profile, ...c, currentWork: c.currentCompany }; setProfile(updated); localStorage.setItem('lba_profile', JSON.stringify(updated)); alert('Your alumni card is saved.'); } catch (e) { alert('Could not save: ' + e.message); } setAcBusy(false); };
  const handleToggleArchive = async (m) => { try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_directory', m.id), { hidden: !m.hidden }, { merge: true }); } catch (e) { alert('Could not save: ' + e.message); } };
  const saveVcf = (c) => { try { const blob = new Blob([makeVcf(c)], { type: 'text/vcard' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (c.name || 'alumni').replace(/[^A-Za-z0-9]+/g, '_') + '.vcf'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { alert('Could not create the contact file.'); } };
  const copyCard = async (c) => { const l = c.links || {}; const t = [c.name, [c.currentRole, c.currentCompany].filter(Boolean).join(' @ '), c.business && c.business.name ? 'Business: ' + c.business.name : '', c.phone ? 'Phone: ' + c.phone : '', c.email ? 'Email: ' + c.email : '', ...['linkedin', 'facebook', 'instagram', 'website'].filter(k => l[k]).map(k => k + ': ' + l[k]), 'LPU Baristas\' Association Alumni' + (c.gradYear ? ' · Class of ' + c.gradYear : '')].filter(Boolean).join('\n'); try { await navigator.clipboard.writeText(t); alert('Card details copied.'); } catch (e) { prompt('Copy your card details:', t); } };
  const handleSavePlan = async (e) => { e.preventDefault(); const f = planForm; if (!f.name.trim() || !f.targetDate || !f.venue.trim() || !f.eventType) return alert('Please fill in the name, target date, venue and event type.'); setPlanBusy(true); try { const data = { name: f.name.trim(), targetDate: f.targetDate, venue: f.venue.trim(), description: f.description.trim(), eventType: f.eventType, budget: Number(f.budget) || 0, sdgs: f.sdgs, supportWanted: f.supportWanted, audience: f.audience.trim(), participants: Number(f.participants) || 0, judges: Number(f.judges) || 0, host: !!f.host, mentors: Number(f.mentors) || 0, equipment: f.equipment.trim(), status: f.status || 'published', updatedBy: profile.name }; if (planEditing) { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'ops_plans', planEditing), data); logAction('Edit Ops Plan', data.name); } else { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'ops_plans'), { ...data, createdBy: profile.name, createdById: profile.memberId, createdAt: serverTimestamp() }); logAction('Add Ops Plan', data.name); } setShowPlanForm(false); setPlanEditing(null); setPlanForm(EMPTY_PLAN); } catch (er) { alert('Could not save: ' + er.message); } setPlanBusy(false); };
  const handlePlanStatus = async (pl, status) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'ops_plans', pl.id), { status }); } catch (er) { alert('Could not save: ' + er.message); } };
  const handleDeletePlan = async (pl) => { const pp = pledges.filter(x => x.planId === pl.id); const withR = pp.filter(x => x.receipt); if (withR.length) { alert(`"${pl.name}" has ${withR.length} pledge(s) with an issued receipt, so it cannot be deleted. Use Close pledges instead, or remove those pledges first if they were only tests.`); return; } if (!confirm(`Delete "${pl.name}"${pp.length ? ` and its ${pp.length} pledge(s)` : ''}? This cannot be undone.`)) return; try { for (let k = 0; k < pp.length; k += 400) { const b = writeBatch(db); pp.slice(k, k + 400).forEach(x => b.delete(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_pledges', x.id))); await b.commit(); } await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'ops_plans', pl.id)); logAction('Delete Ops Plan', `${pl.name} (${pp.length} pledge(s) removed)`); } catch (er) { alert('Could not delete: ' + er.message); } };
  const handleDeletePledge = async (x) => { if (!confirm(x.receipt ? `This pledge has issued receipt ${x.receipt.no}. Removing it deletes the record of that receipt. Remove anyway?` : `Remove ${x.name}'s pledge for "${x.planName}"?`)) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_pledges', x.id)); logAction('Remove Pledge', `${x.name}: ${x.wayLabel} for ${x.planName}`); } catch (er) { alert('Could not remove: ' + er.message); } };
  const handleUndoReceived = async (x) => { if (!confirm('Mark this pledge as NOT received yet? It goes back to Accepted.')) return; try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_pledges', x.id), { status: 'accepted' }); } catch (er) { alert('Could not save: ' + er.message); } };
  const handleSubmitPledge = async (e) => { e.preventDefault(); if (!pledgeFor || !pf.way) return alert('Please choose how you would like to help.'); const way = GIVE_WAYS.find(w => w.id === pf.way); if (pf.way === 'funds' && !(Number(pf.amount) > 0)) return alert('Please enter the amount you can give.'); if (pf.way === 'inkind' && !pf.item.trim()) return alert('Please describe the equipment or product you can donate.'); if (['mentorship', 'governance', 'career'].includes(pf.way) && !pf.details.trim()) return alert('Please describe what you can offer.'); setPledgeBusy(true); try { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'alumni_pledges'), { planId: pledgeFor.id, planName: pledgeFor.name, planDate: pledgeFor.targetDate || '', memberId: profile.memberId, name: profile.name, way: pf.way, wayLabel: way.label, amount: pf.way === 'funds' ? Number(pf.amount) : 0, item: pf.way === 'inkind' ? pf.item.trim() : '', role: pf.way === 'mentorship' ? pf.role : '', careerType: pf.way === 'career' ? pf.careerType : '', details: pf.details.trim(), message: pf.message.trim(), status: 'offered', createdAt: serverTimestamp() }); setPledgeFor(null); setPf(EMPTY_PLEDGE); alert('Thank you! Your pledge was sent to the officers, who will get in touch.'); } catch (er) { alert('Could not send: ' + er.message); } setPledgeBusy(false); };
  const openReceipt = (pl) => { const yr = new Date().getFullYear(); const nums = pledges.map(p => p.receipt && p.receipt.no).filter(n => n && String(n).startsWith('AR-' + yr + '-')).map(n => parseInt(String(n).split('-')[2], 10) || 0); const next = (nums.length ? Math.max(...nums) : 0) + 1; setArForm({ no: `AR-${yr}-${String(next).padStart(3, '0')}`, date: new Date().toISOString().slice(0, 10), mode: pl.way === 'funds' ? 'Cash' : 'In-kind', ref: '', amount: pl.way === 'funds' ? (pl.amount || '') : '', item: pl.item || '', qty: '1', value: '', condition: 'Good', remarks: '' }); setArFor(pl); };
  const handleIssueReceipt = async (e) => { e.preventDefault(); const pl = arFor; const f = arForm; if (!pl) return; if (!f.no.trim()) return alert('Please enter the receipt number.'); if (pl.way === 'funds' && !(Number(f.amount) > 0)) return alert('Please enter the amount received.'); if (pl.way === 'inkind' && !f.item.trim()) return alert('Please describe the item received.'); setArBusy(true); try { const receipt = { no: f.no.trim(), date: f.date, mode: f.mode, ref: f.ref.trim(), amount: pl.way === 'funds' ? Number(f.amount) : 0, item: pl.way === 'inkind' ? f.item.trim() : '', qty: f.qty, value: f.value ? Number(f.value) : 0, condition: f.condition, remarks: f.remarks.trim(), way: pl.way, planName: pl.planName, alumniName: pl.name, memberId: pl.memberId, issuedBy: profile.name, issuedById: profile.memberId, issuedTitle: profile.specificTitle || '', issuedAt: new Date().toISOString() }; await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_pledges', pl.id), { status: 'fulfilled', receipt, decidedBy: profile.name, decidedAt: new Date().toISOString() }); logAction('Issue Receipt', `${receipt.no}: ${pl.name} - ${pl.way === 'funds' ? peso(receipt.amount) : receipt.item}`); setArFor(null); setArView(receipt); } catch (er) { alert('Could not issue the receipt: ' + er.message); } setArBusy(false); };
  const handleWithdrawPledge = async (pl) => { if (!confirm('Withdraw this pledge?')) return; try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_pledges', pl.id), { status: 'withdrawn' }); } catch (er) { alert('Could not save: ' + er.message); } };
  const handlePledgeStatus = async (pl, status) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_pledges', pl.id), { status, decidedBy: profile.name, decidedAt: new Date().toISOString() }); logAction('Pledge ' + status, `${pl.name}: ${pl.wayLabel} for ${pl.planName}`); } catch (er) { alert('Could not save: ' + er.message); } };
  const handleSaveHandover = async (e) => { e.preventDefault(); if (hoBusy || !hoForm) return; const f = hoForm; if (!String(f.position || '').trim()) return alert('Please enter the position.'); if (!String(f.duties || '').trim() && !String(f.ongoing || '').trim()) return alert('Please describe at least the duties or the ongoing work.'); setHoBusy(true); try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'handover_notes', slugOf(f.position)), { position: f.position.trim(), duties: f.duties || '', files: f.files || '', recurring: f.recurring || '', ongoing: f.ongoing || '', lessons: f.lessons || '', contacts: f.contacts || '', updatedBy: profile.name || '', updatedById: profile.memberId || '', updatedAt: serverTimestamp() }, { merge: true }); setHoForm(null); } catch (err) { alert('Could not save: ' + err.message); } setHoBusy(false); };
  const handleDeleteHandover = async (n) => { if (!confirm('Delete the handover notes for ' + n.position + '?')) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'handover_notes', n.id)); } catch (err) { alert('Could not delete: ' + err.message); } };
  const toggleCycle = (k) => { const next = { ...cycleDone, [k]: !cycleDone[k] }; setCycleDone(next); try { localStorage.setItem('lba_cycle_' + profile.memberId, JSON.stringify(next)); } catch (e) {} };
  const handlePostAlumni = async (e) => { e.preventDefault(); if (apBusy) return; const f = apForm; if (!f.title.trim() || !f.body.trim()) return alert('Please add a title and the details of your invitation.'); setApBusy(true); try { await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'alumni_posts'), { title: f.title.trim(), when: f.when.trim(), where: f.where.trim(), body: f.body.trim(), memberId: profile.memberId, name: profile.name || '', tier: profile.alumniTier || '', going: [], createdAt: serverTimestamp() }); setApForm({ title: '', when: '', where: '', body: '' }); } catch (err) { alert('Could not post: ' + err.message); } setApBusy(false); };
  const handleDeleteAlumniPost = async (x) => { if (!confirm('Remove this invitation?')) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_posts', x.id)); } catch (err) { alert('Could not remove: ' + err.message); } };
  const handleGoingAlumni = async (x) => { const on = (x.going || []).some(g => g.memberId === profile.memberId); try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'alumni_posts', x.id), { going: on ? arrayRemove(...(x.going || []).filter(g => g.memberId === profile.memberId)) : arrayUnion({ memberId: profile.memberId, name: profile.name || '' }) }); } catch (err) { alert('Could not save: ' + err.message); } };
  const handleSaveAlumniCfg = async () => { const src = alumniEdit || alumniSections; const clean = src.map((x, i) => ({ id: x.id || ('s' + i), title: String(x.title || '').trim(), intro: String(x.intro || '').trim(), items: (x.items || []).map(t => String(t).trim()).filter(Boolean) })).filter(x => x.title); setAlumniBusy(true); try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'alumni'), { sections: clean, updatedBy: profile.name, updatedAt: new Date().toISOString() }); setAlumniEdit(null); logAction('Edit Alumni Program', 'Updated alumni program details'); alert('Alumni program details saved.'); } catch (e) { alert('Could not save: ' + e.message); } setAlumniBusy(false); };
  const confirmRemoveMember = async () => { if (!confirmDelete) return; try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', confirmDelete.mid)); logAction("Remove Member", `Removed member: ${confirmDelete.name}`); } catch(e) { console.error(e); } finally { setConfirmDelete(null); } };
  const parseCSVText = (text) => {
    const rows = []; let row = [], cell = '', inQ = false; text = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQ) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else inQ = false; } else cell += ch; }
      else if (ch === '"') inQ = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; rows.push(row); row = []; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(v => v.trim() !== ''));
  };
  const handleBulkImportCSV = async (e) => {
    const file = e.target.files[0]; if (!file) return; setIsImporting(true);
    const reader = new FileReader();
    reader.onerror = () => { alert("That file could not be read."); setIsImporting(false); e.target.value = ""; };
    reader.onload = async (evt) => {
      try {
        const rows = parseCSVText(String(evt.target.result));
        if (rows.length < 2) { alert("The file has no member rows under the header."); return; }
        const norm = (h) => String(h).toLowerCase().replace(/[^a-z0-9]/g, '');
        const aliases = { id: 'id', memberid: 'id', name: 'name', fullname: 'name', email: 'email', emailaddress: 'email', program: 'program', course: 'program', category: 'cat', positioncategory: 'cat', title: 'title', specifictitle: 'title', committee: 'committee', status: 'status', joined: 'joined', joineddate: 'joined', studentid: 'sid', studentno: 'sid', lpuid: 'sid', idlace: 'lace' };
        const idx = {}; rows[0].forEach((h, i) => { const k = aliases[norm(h)]; if (k && idx[k] == null) idx[k] = i; });
        if (idx.name == null) { alert("No 'Name' column found. Columns in your file: " + rows[0].join(', ')); return; }
        const get = (r, k) => (idx[k] != null ? String(r[idx[k]] || '').trim() : '');
        const existing = new Set(members.filter(m => m != null).map(m => m.memberId));
        let maxNum = 0; existing.forEach(mid => { const mt = String(mid).match(/-(\d)(\d{4,})C?$/); if (mt) maxNum = Math.max(maxNum, parseInt(mt[2], 10)); });
        const meta = getMemberIdMeta(); const ops = []; let skipped = 0;
        for (let i = 1; i < rows.length; i++) {
          const r = rows[i]; const name = get(r, 'name').toUpperCase(); if (!name) { skipped++; continue; }
          const pos = POSITION_CATEGORIES.find(c => c.toLowerCase() === get(r, 'cat').toLowerCase()) || 'Member';
          let mid = get(r, 'id').toUpperCase();
          if (mid && existing.has(mid)) { skipped++; continue; }
          if (!mid) { do { maxNum++; mid = generateLBAId(pos, maxNum - 1); } while (existing.has(mid)); }
          existing.add(mid);
          const status = get(r, 'status').toLowerCase() === 'active' ? 'active' : 'expired';
          const exempt = pos !== 'Member';
          const jd = get(r, 'joined') ? new Date(get(r, 'joined')) : null;
          ops.push({ mid, data: { name, email: get(r, 'email').toLowerCase(), program: get(r, 'program') || 'UNSET', positionCategory: pos, specificTitle: get(r, 'title') || pos, committee: normCommittee(get(r, 'committee')), studentId: get(r, 'sid').toUpperCase(), idLaceIssued: ['issued', 'yes', 'true', '1', 'y'].includes(get(r, 'lace').toLowerCase()), memberId: mid, role: pos === 'Officer' ? 'admin' : 'member', status, paymentStatus: exempt ? 'exempt' : (status === 'active' ? 'paid' : 'unpaid'), lastRenewedSem: meta.sem, lastRenewedSY: meta.sy, joinedDate: jd && !isNaN(jd.getTime()) ? jd.toISOString() : new Date().toISOString() } });
        }
        for (let i = 0; i < ops.length; i++) { try { ops[i].data.uid = await createAuthAccount(ops[i].mid, "LBA" + ops[i].mid.slice(-5), 0); } catch (ce) { ops[i].data.authPending = true; } await sleep(350); }
        for (let i = 0; i < ops.length; i += 200) {
          const batch = writeBatch(db);
          ops.slice(i, i + 200).forEach(o => { batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'registry', o.mid), o.data); if (o.data.studentId) batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'studentIds', o.data.studentId), { memberId: o.mid, at: new Date().toISOString() }); });
          await batch.commit();
        }
        logAction("Bulk Import", `Imported ${ops.length} members`);
        alert(`Imported ${ops.length} members.` + (skipped ? ` Skipped ${skipped} (blank name or ID already exists).` : ''));
      } catch (err) { console.error(err); alert("Import failed: " + (err && err.message ? err.message : err)); }
      finally { setIsImporting(false); e.target.value = ""; }
    };
    reader.readAsText(file);
  };
  const downloadImportTemplate = () => { const headers = ["Name", "Email", "Program", "PositionCategory", "SpecificTitle"]; const rows = [["JUAN DELA CRUZ", "juan@lpu.edu.ph", "BSIT", "Member", "Member"]]; generateCSV(headers, rows, "LBA_Import_Template.csv"); };
  const handleRotateDailyKey = async () => {
    if (!confirm("Generate a new Daily Cash Key? The old one stops working immediately.")) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'keys'), { dailyKey: randomKey(6), lastRotation: serverTimestamp() }, { merge: true });
      logAction("KEY_ROTATION", "Daily cash key rotated");
    } catch (err) { console.error(err); alert("Failed to rotate the cash key."); }
  };
  const handleRotateSecurityKeys = async () => {
    if (!confirm("Rotate ALL security keys (Officer, Head, Committee, Bypass)? The old keys stop working immediately, so share the new ones with the right people.")) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'keys'), { officerKey: `KAP-OFF-${randomKey(6)}`, headKey: `KAP-HEAD-${randomKey(6)}`, commKey: `KAP-COMM-${randomKey(6)}`, bypassKey: `KAP-PASS-${randomKey(6)}`, lastRotation: serverTimestamp() }, { merge: true });
      logAction("KEY_ROTATION", "Security keys rotated");
    } catch (err) { console.error(err); alert("Failed to rotate the security keys."); }
  };
  const handleMigrateToRenewal = async () => { if(!confirm("This will update ALL current members to 'Renewal' status. Proceed?")) return; const batch = writeBatch(db); try { const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'registry')); const snapshot = await getDocs(q); let count = 0; snapshot.forEach(doc => { const data = doc.data(); if (data.membershipType !== 'renewal') { batch.update(doc.ref, { membershipType: 'renewal' }); count++; } }); if(count > 0) { await batch.commit(); logAction("Migrate Renewal", `Migrated ${count} members to renewal`); alert(`Migration Complete: ${count} members updated to Renewal status.`); } else { alert("No members needed updating."); } } catch (err) { alert("Migration failed."); } };
  const handleToggleStatus = async (memberId, currentStatus) => { if (!confirm(`Change status to ${currentStatus === 'active' ? 'EXPIRED' : 'ACTIVE'}?`)) return; try { const memberRef = doc(db, 'artifacts', appId, 'public', 'data', 'registry', memberId); const updates = { status: currentStatus === 'active' ? 'expired' : 'active' }; if (currentStatus === 'active') { updates.paymentStatus = 'unpaid'; } await updateDoc(memberRef, updates); logAction("Toggle Status", `Changed ${memberId} to ${updates.status}`); } catch(e) { console.error(e); } };
  const handleRenewalPayment = async (e) => { e.preventDefault(); const rm = hubSettings.allowedPayment === 'gcash_only' ? 'gcash' : renewalMethod; if (rm === 'gcash' && !renewalRef) return; if (rm === 'cash' && !renewalCashKey) return; try { const memberRef = doc(db, 'artifacts', appId, 'public', 'data', 'registry', profile.memberId); const meta = getMemberIdMeta(); if (rm === 'gcash') { const ref = cleanRef(renewalRef); if (ref.length !== 13) return alert("A GCash reference number has 13 digits. Please copy it exactly from your GCash receipt."); if (!renewalPayer.trim()) return alert("Please enter the name of the GCash sender."); if (!renewalPayDate) return alert("Please enter the date you paid."); if (await isRefUsed(ref)) return alert("This reference number has already been used. Please check your receipt or contact an officer."); await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'payrefs', ref), { memberId: profile.memberId, at: new Date().toISOString() }); await updateDoc(memberRef, { paymentStatus: 'pending', paymentDetails: { method: 'gcash', refNo: ref, payerName: renewalPayer.trim().toUpperCase(), paidDate: renewalPayDate, amount: 50, purpose: 'renewal', submittedAt: new Date().toISOString() }, refHistory: arrayUnion(ref) }); setRenewalRef(''); setRenewalPayer(''); alert("Payment details received. An officer will confirm your GCash payment. Your access stays limited until then."); } else { await updateDoc(memberRef, { status: 'active', paymentStatus: 'paid', lastRenewedSY: meta.sy, lastRenewedSem: meta.sem, membershipType: 'renewal', cashKey: renewalCashKey.trim().toUpperCase(), paymentDetails: { method: 'cash', refNo: 'CASH', amount: 50, purpose: 'renewal', submittedAt: new Date().toISOString() } }); setRenewalCashKey(''); alert("Membership renewed successfully! Welcome back."); } } catch (err) { alert(rm === 'cash' ? "Renewal failed. Please check the cash key with an officer and try again." : "Renewal failed. Please try again."); } };
  const handleGiveAccolade = async () => { if (!accoladeText.trim() || !showAccoladeModal) return; try { const docId = showAccoladeModal.id || showAccoladeModal.memberId; const memberRef = doc(db, 'artifacts', appId, 'public', 'data', 'registry', docId); await updateDoc(memberRef, { accolades: arrayUnion(accoladeText) }); setAccoladeText(""); const updated = [...(showAccoladeModal.currentAccolades || []), accoladeText]; setShowAccoladeModal(prev => ({...prev, currentAccolades: updated})); logAction("Award Accolade", `Awarded '${accoladeText}' to ${docId}`); alert("Accolade awarded!"); } catch (err) { alert("Failed to award accolade: " + err.message); } };
  const handleRemoveAccolade = async (accoladeToRemove) => { if(!confirm("Remove this accolade?")) return; try { const docId = showAccoladeModal.id || showAccoladeModal.memberId; const memberRef = doc(db, 'artifacts', appId, 'public', 'data', 'registry', docId); await updateDoc(memberRef, { accolades: arrayRemove(accoladeToRemove) }); const updated = showAccoladeModal.currentAccolades.filter(a => a !== accoladeToRemove); setShowAccoladeModal(prev => ({...prev, currentAccolades: updated})); logAction("Remove Accolade", `Removed '${accoladeToRemove}' from ${docId}`); } catch(e) { alert("Failed to remove accolade"); } };
const handleFixMemberId = async (m) => {
    if (!isSuperAdmin || !m) return; const oldId = String(m.id || m.memberId);
    const entered = window.prompt(`Type the correct Member ID for ${m.name}.\nExample: LBA2526-20003C\n(Current: ${oldId})`, ''); if (entered == null) return;
    const newId = entered.trim().toUpperCase(); if (!/^LBA\d{4}-\d{5}C?$/.test(newId)) return alert("That does not look like a Member ID. Use the format LBA2526-20003 or LBA2526-20003C.");
    if (newId === oldId) return alert("That is already this member's ID.");
    try {
      const oldRef = doc(db, 'artifacts', appId, 'public', 'data', 'registry', oldId); const newRef = doc(db, 'artifacts', appId, 'public', 'data', 'registry', newId);
      const [oldSnap, newSnap] = await Promise.all([getDoc(oldRef), getDoc(newRef)]);
      if (!oldSnap.exists()) return alert("The old record could not be found.");
      if (newSnap.exists()) return alert(`A record with ID ${newId} already exists. Delete or rename that one first.`);
      if (!confirm(`Move ${m.name} from ${oldId} to ${newId}?\n\nTheir attendance, excuses and sanction cases will be moved to the new ID. The member must log in with the new ID and will need a password reset.`)) return;
      const { id: _x, ...data } = oldSnap.data();
      await setDoc(newRef, { ...data, memberId: newId });
      let moved = 0;
      try {
        const base = (c) => ['artifacts', appId, 'public', 'data', c]; const ops = [];
        const sw = (arr) => (Array.isArray(arr) ? arr.map(x => x === oldId ? newId : x) : arr); const has = (arr) => Array.isArray(arr) && arr.includes(oldId);
        (eventsAll || []).forEach(ev => { const f = {}; ['attendees', 'excused', 'registered'].forEach(k => { if (has(ev[k])) f[k] = sw(ev[k]); }); if (Array.isArray(ev.shifts) && ev.shifts.some(sh => has(sh.attendees) || has(sh.volunteers))) f.shifts = ev.shifts.map(sh => ({ ...sh, attendees: sw(sh.attendees || []), volunteers: sw(sh.volunteers || []) })); if (Object.keys(f).length) ops.push([doc(db, ...base('events'), ev.id), f]); });
        (excuses || []).filter(x => x.memberId === oldId).forEach(x => ops.push([doc(db, ...base('excuse_requests'), x.id), { memberId: newId }]));
        (sanctions || []).filter(x => x.memberId === oldId).forEach(x => ops.push([doc(db, ...base('sanctions'), x.id), { memberId: newId }]));
        (committeeApps || []).filter(x => x.memberId === oldId).forEach(x => ops.push([doc(db, ...base('applications'), x.id), { memberId: newId }]));
        if (m.studentId) ops.push([doc(db, ...base('studentIds'), String(m.studentId).toUpperCase()), { memberId: newId }]);
        for (let q = 0; q < ops.length; q += 400) { const wb = writeBatch(db); ops.slice(q, q + 400).forEach(([r, f]) => wb.update(r, f)); await wb.commit(); }
        moved = ops.length;
      } catch (re) { alert('The ID was moved, but some history could not be re-pointed: ' + ((re && re.message) || re) + '\nOpen Standing & Sanctions and Attendance and check this member before continuing.'); }
      await deleteDoc(oldRef);
      logAction("Fix Member ID", `${m.name}: ${oldId} -> ${newId}`);
      alert("Member ID fixed. " + moved + " linked record(s) were moved to the new ID. Press Secure all passwords to finish securing this account.");
    } catch (e) { alert("Could not fix the ID: " + ((e && e.message) || e)); }
  };
const handleMigratePasswords = async () => {
    if (!isSuperAdmin) return;
    if (!confirm("Move every member to secure login and erase stored passwords? Keep this page open until it says Done. Your own session may restart - just log in again.")) return;
    setMigBusy(true); setMigMsg('Starting...');
    try {
      const all = (members || []).filter(m => m && (m.id || m.memberId));
      const targets = all.filter(m => m.password); let ok = 0; const fails = [];
      const failMap = {};
      for (let i = 0; i < targets.length; i++) { const m = targets[i]; const docId = String(m.id || m.memberId).trim(); setMigMsg(`Securing ${i + 1} of ${targets.length}...`); let done = false; for (let attempt = 0; attempt < 2 && !done; attempt++) { try { const uid = await createAuthAccount(docId.toUpperCase(), m.password, 0); await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'registry', docId), { uid, password: deleteField(), authMigrated: true }); ok++; done = true; } catch (e) { const code = (e && e.code) || (e && e.message) || 'error'; if (attempt === 0 && /too-many|quota|network/i.test(String(code))) { await sleep(6000); continue; } failMap[docId] = code; fails.push(`${docId} (${code})`); break; } } await sleep(700); }
      setMigFails(failMap);
      setMigMsg('Building duplicate-protection lists...');
      let batch = writeBatch(db), n = 0;
      for (const m of all) {
        if (m.studentId) { batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'studentIds', String(m.studentId).toUpperCase()), { memberId: m.memberId, at: new Date().toISOString() }); n++; }
        const refs = new Set([...(Array.isArray(m.refHistory) ? m.refHistory : []), m.paymentDetails && m.paymentDetails.refNo]);
        refs.forEach(r => { if (r && /^\d{13}$/.test(String(r))) { batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'payrefs', String(r)), { memberId: m.memberId, at: new Date().toISOString() }); n++; } });
        if (n >= 400) { await batch.commit(); batch = writeBatch(db); n = 0; }
      }
      if (n) await batch.commit();
      logAction("Secure Login", `Migrated ${ok} of ${targets.length} members to secure login`);
      setMigMsg(`Done. ${ok} secured.` + (fails.length ? ` Not secured (${fails.length}): ${fails.join(', ')}. Run it again to retry, or reset those passwords.` : ' Everyone is secured.'));
    } catch (e) { setMigMsg('Stopped: ' + ((e && e.message) || e)); }
    finally { setMigBusy(false); }
  };
const handleResetPassword = async (memberId, email, name) => {
    if (!confirm(`Reset password for ${name}?`)) return;
    const tempPassword = "LBA-" + randomKey(6);
    const subject = "LBA Password Reset Request";
    const body = `Dear ${name},\n\nWe received a request to reset the password associated with your membership account at LPU Baristas' Association.\n\nMember ID: ${memberId}\nTemporary Password: ${tempPassword}\n\nLogin here: ${window.location.origin}\n\nPlease change this password right after logging in (Profile > Change Password).\n\nThank you,\nLBA Support Team`;
    try {
        const regRef = doc(db, 'artifacts', appId, 'public', 'data', 'registry', memberId);
        const infoRef = doc(db, 'artifacts', appId, 'public', 'data', 'authinfo', memberId);
        const cur = await getDoc(regRef);
        if (!cur.exists()) { alert("Error: Member not found in registry."); return; }
        const inf = await getDoc(infoRef);
        const nv = (inf.exists() ? Number(inf.data().v) || 0 : 0) + 1;
        const newUid = await createAuthAccount(memberId, tempPassword, nv);
        await setDoc(infoRef, { v: nv, at: new Date().toISOString() });
        await updateDoc(regRef, { uid: newUid, password: deleteField(), authMigrated: true, passwordResetAt: new Date().toISOString(), mustChangePassword: true });
        openGmail({ to: email, subject, body });
        logAction("Reset Password", `Generated temp password for ${memberId}`);
        alert("Password reset! Opening Gmail...");
    } catch (err) {
        console.error("Reset Error:", err);
        alert("Failed to reset password. Check your connection or permissions.");
    }
};
  
  const pendingPayments = (members || []).filter(m => m && m.paymentStatus === 'pending').sort((a, b) => String(a.paymentDetails?.submittedAt || '').localeCompare(String(b.paymentDetails?.submittedAt || '')));
  const vReq = !!(videoSettings && videoSettings.required);
  const needIntro = vReq && !!(videoSettings.intro && videoSettings.intro.url) && !(profile.videoAck && profile.videoAck.intro && profile.videoAck.intro.version >= videoVersion);
  const needOrient = vReq && !!(videoSettings.orientation && videoSettings.orientation.url) && !(profile.videoAck && profile.videoAck.orientation && profile.videoAck.orientation.version >= videoVersion);
  const gateStep = needIntro ? 'intro' : (needOrient ? 'orientation' : null);
  const gateTotal = (vReq && videoSettings.intro && videoSettings.intro.url ? 1 : 0) + (vReq && videoSettings.orientation && videoSettings.orientation.url ? 1 : 0);
  const showGate = !!gateStep && !gateSkipped && !isAlumniPortal;
  const alumniSections = (alumniCfg && Array.isArray(alumniCfg.sections) && alumniCfg.sections.length) ? alumniCfg.sections : DEFAULT_ALUMNI_SECTIONS;
  const alumniPending = isOfficer ? (members || []).filter(m => m && m.approval === 'pending') : [];
  const alumniList = alumniDir.filter(m => m && !m.hidden);
  const newPledges = isOfficer ? pledges.filter(p => p && p.status === 'offered').length : 0;
  const receiptsDue = isOfficer ? pledges.filter(p => p && ['funds', 'inkind'].includes(p.way) && p.status === 'fulfilled' && !p.receipt).length : 0;
  const birthdayToday = (isOfficer || isCare) && (members || []).some(m => m && Number(m.birthMonth) === new Date().getMonth() + 1 && Number(m.birthDay) === new Date().getDate() && m.positionCategory !== 'Blacklisted');
  const brewyMsgs = (() => {
    const first = String(profile.firstName || profile.name || '').split(' ')[0]; const rem = []; const todayD = new Date(); const iso = (d) => d.toISOString().slice(0, 10); const t0 = iso(todayD); const t7 = iso(new Date(todayD.getTime() + 7 * 86400000));
    if (isBirthday) rem.push({ kind: 'reminder', text: `Happy birthday, ${first}! The whole LBA family is raising a cup to you.` });
    if (isExpired && profile.paymentStatus !== 'pending') rem.push({ kind: 'reminder', text: 'Your membership has expired. Renew on your Dashboard to get full access back.', go: 'home' });
    if (profile.paymentStatus === 'pending') rem.push({ kind: 'reminder', text: 'Your GCash payment is waiting for an officer to confirm it. Hang tight!' });
    if (!isExecomm && !isAlumniPortal && (myStanding.standing === 'Warning' || myStanding.blocked)) rem.push({ kind: 'reminder', text: `Your standing is ${myStanding.standing}. Open your dashboard to see the details and the appeal window.`, go: 'home' });
    electionsLive.filter(e => e.status === 'voting' && votedMap[e.id] === false && e.closesAt && e.closesAt.toDate && e.closesAt.toDate().getTime() > Date.now()).forEach(e => rem.push({ kind: 'reminder', text: `Voting is open for "${e.title}" until ${e.closesAt.toDate().toLocaleString()}. Cast your vote!`, go: 'elections' }));
    electionsLive.filter(e => e.status === 'filing').forEach(e => rem.push({ kind: 'reminder', text: `Candidacy filing is open for "${e.title}". Want to run?`, go: 'elections' }));
    if (isOfficer && !isAdviser && sanOverdue.length) rem.push({ kind: 'reminder', text: `${sanOverdue.length} sanction case(s) are past their deadline.`, go: 'sanctions' });
    if (isCare && exForCare) rem.push({ kind: 'reminder', text: `${exForCare} excuse request(s) are waiting for Care review.`, go: 'excuses' });
    if (isOfficer && !isAdviser && exForCosign) rem.push({ kind: 'reminder', text: `${exForCosign} excuse request(s) need an officer co-sign.`, go: 'excuses' });
    if (!profile.phone) rem.push({ kind: 'reminder', text: 'Add your mobile number in Settings so officers can reach you about events.', go: 'settings' });
    if (!isExecomm && !isAlumniPortal && !isAdviser) {
      const staffy = profile.role === 'superadmin' || ['Officer', 'Committee', 'Org Adviser'].includes(profile.positionCategory); const t14 = iso(new Date(todayD.getTime() + 14 * 86400000)); const t3 = iso(new Date(todayD.getTime() - 3 * 86400000)); const myEx = (excuses || []).filter(x => x.memberId === profile.memberId && x.status !== 'rejected' && x.status !== 'withdrawn'); const hasEx = (e) => myEx.some(x => x.eventId === e.id); const isReg = (e) => (e.registered || []).includes(profile.memberId) || (e.shifts || []).some(sh => (sh.attendees || []).includes(profile.memberId) || (sh.volunteers || []).includes(profile.memberId));
      (events || []).filter(e => e && e.startDate && e.startDate >= t0 && e.startDate <= t14 && (!e.internalMeeting || staffy) && e.registrationRequired !== false && !isReg(e) && !hasEx(e)).sort((x, y) => String(x.startDate).localeCompare(String(y.startDate))).slice(0, 2).forEach(e => rem.push({ kind: 'reminder', text: `Register for "${e.name}" on ${e.startDate}${e.attendanceRequired ? ' (attendance is required)' : ''}. Can't make it? File an excuse request before the event.`, go: 'events' }));
      (events || []).filter(e => e && e.attendanceRequired && e.startDate && e.startDate >= t0 && e.startDate <= t14 && (!e.internalMeeting || staffy) && isReg(e) && !hasEx(e)).slice(0, 1).forEach(e => rem.push({ kind: 'reminder', text: `You are registered for "${e.name}" on ${e.startDate}. If something comes up, file an excuse request before the event.`, go: 'excuse' }));
      (events || []).filter(e => e && e.attendanceRequired && (e.endDate || e.startDate) >= t3 && (e.endDate || e.startDate) < t0 && (!e.internalMeeting || staffy) && !(e.attendees || []).includes(profile.memberId) && !(e.excused || []).includes(profile.memberId) && !hasEx(e)).slice(0, 2).forEach(e => rem.push({ kind: 'reminder', text: `You were not marked present at "${e.name}". You can still file an excuse request until 3 days after the event.`, go: 'excuse' }));
    }
    (events || []).filter(e => e && e.startDate && e.startDate >= t0 && e.startDate <= t7).slice(0, 2).forEach(e => { const mine = (e.shifts || []).some(sh => (sh.volunteers || []).includes(profile.memberId)); rem.push({ kind: 'reminder', text: mine ? `You volunteered for "${e.name}" on ${e.startDate}. See you there!` : `"${e.name}" is coming up on ${e.startDate}.`, go: 'events' }); });
    if (notifications && notifications.announcements) rem.push({ kind: 'reminder', text: 'There is a new post in the Grind Report.', go: 'announcements' });
    if (isOfficer && !isAdviser) { if (pendingPayments.length) rem.push({ kind: 'reminder', text: `${pendingPayments.length} GCash payment(s) need verifying.`, go: 'payments' }); if (alumniPending.length) rem.push({ kind: 'reminder', text: `${alumniPending.length} alumni application(s) are waiting for approval.`, go: 'alumni_admin' }); if (receiptsDue) rem.push({ kind: 'reminder', text: `${receiptsDue} received pledge(s) still need an acknowledgement receipt.`, go: 'ops_plans' }); if (newPledges) rem.push({ kind: 'reminder', text: `${newPledges} new alumni pledge(s) to review.`, go: 'ops_plans' }); if (birthdayToday) rem.push({ kind: 'reminder', text: 'A member has a birthday today. A short greeting goes a long way!', go: 'birthdays' }); }
    if (isAlumniPortal && !profile.headline && !profile.currentRole) rem.push({ kind: 'reminder', text: 'Fill in your alumni business card in Settings so fellow alumni can find you.', go: 'settings' });
    if (isAlumniPortal) rem.push({ kind: 'tip', text: 'Peek at Support an Event to see where your help can make the biggest difference.', go: 'alumni_support' });
    if (isOfficer && !isAdviser) rem.push({ kind: 'tip', text: 'Keep your Operations Plan up to date so alumni know where to help.', go: 'ops_plans' });
    const day = Math.floor(todayD.getTime() / 86400000); const tips = []; for (let k = 0; k < 4; k++) tips.push({ kind: 'tip', text: BREWY_TIPS[(day + k) % BREWY_TIPS.length] });
    return [...rem, ...tips];
  })();
  const alumniMenu = [
    { id: 'explore', label: 'Explore', icon: Coffee, items: [ { id: 'about', label: 'Legacy Story', icon: History }, { id: 'team', label: 'Brew Crew', icon: Users }, { id: 'series', label: 'Barista Diaries', icon: ImageIcon } ] },
    { id: 'alumni', label: 'Alumni Corner', icon: GraduationCap, items: [ { id: 'alumni_support', label: 'Support an Event', icon: Heart }, { id: 'alumni_board', label: 'Alumni Board', icon: MessageSquare }, { id: 'alumni_dir', label: 'Alumni Directory', icon: Users } ] },
    { id: 'community', label: 'Community', icon: MessageSquare, items: [ { id: 'events', label: "What's Brewing?", icon: Calendar, hasNotification: notifications.events }, { id: 'announcements', label: 'Grind Report', icon: Bell, hasNotification: notifications.announcements }, { id: 'members_corner', label: "Member's Corner", icon: MessageSquare }, { id: 'feedback', label: 'App Feedback', icon: Smile } ] },
  ];
  const menuGroups = isAlumniPortal ? alumniMenu : [
    { id: 'explore', label: 'Explore', icon: Coffee, items: [
      { id: 'about', label: 'Legacy Story', icon: History },
      { id: 'team', label: 'Brew Crew', icon: Users },
      { id: 'masterclass', label: 'Training Academy', icon: GraduationCap },
      { id: 'series', label: 'Barista Diaries', icon: ImageIcon } ] },
    { id: 'community', label: 'Community', icon: MessageSquare, items: [
      { id: 'events', label: "What's Brewing?", icon: Calendar, hasNotification: notifications.events },
      { id: 'announcements', label: 'Grind Report', icon: Bell, hasNotification: notifications.announcements },
      { id: 'members_corner', label: "Member's Corner", icon: MessageSquare, hasNotification: notifications.suggestions },
      { id: 'feedback', label: 'App Feedback', icon: Smile, hasNotification: newFeedbackCount > 0 } ] },
    { id: 'involved', label: 'Get Involved', icon: Briefcase, items: [
      { id: 'committee_hunt', label: 'Join the Team', icon: Briefcase, hasNotification: notifications.committee_hunt },
      { id: 'videos', label: 'Orientation Videos', icon: Play },
      ...(isExecomm ? [] : [{ id: 'excuse', label: 'Excuse Request', icon: FileText }, { id: 'elections', label: 'Elections', icon: UserCheck, hasNotification: electionAlert }]) ] },
    ...(isExecomm ? [ { id: 'guide', label: 'Execomm', icon: Briefcase, items: [ { id: 'guide', label: 'Guide Desk', icon: Briefcase } ] } ] : []),
    ...(isCommitteePlus ? [ { id: 'toolkit', label: 'Team Toolkit', icon: BookOpen, items: [ { id: 'handover', label: 'Handover & Year Cycle', icon: BookOpen }, { id: 'report_center', label: 'Reports Center', icon: FileBarChart } ] } ] : []),
    ...((isOfficer || isCare) ? [ { id: 'care', label: "Member's Care Desk", icon: Heart, items: [
      { id: 'attendance', label: 'Attendance', icon: ClipboardList },
      { id: 'badgetrack', label: 'Badges Tracker', icon: Trophy },
      { id: 'excuses', label: 'Excuse Requests', icon: ClipboardList, hasNotification: (isCare && exForCare > 0) || (isOfficer && exForCosign > 0) },
      { id: 'sanctions', label: 'Standing & Sanctions', icon: ShieldCheck, hasNotification: isOfficer && sanPending > 0 },
      { id: 'birthdays', label: 'Birthdays', icon: Gift, hasNotification: birthdayToday },
      { id: 'inventory', label: 'Inventory', icon: Package } ] } ] : []),
    ...(isOfficer ? [ { id: 'admin', label: isSuperAdmin ? 'Admin Desk' : 'Officer Desk', icon: ShieldCheck, items: [
      { id: 'members', label: 'Registry', icon: Users, hasNotification: notifications.members },
      { id: 'payments', label: 'Payments', icon: Banknote, hasNotification: pendingPayments.length > 0 },
      { id: 'ops_plans', label: 'Operations Plan', icon: ClipboardList, hasNotification: newPledges > 0 || receiptsDue > 0 },
      { id: 'alumni_admin', label: 'Alumni Desk', icon: GraduationCap, hasNotification: alumniPending.length > 0 },
      { id: 'close_semester', label: 'Close Semester', icon: RefreshCcw },
      { id: 'alumni_board', label: 'Alumni Board', icon: MessageSquare },
      { id: 'alumni_dir', label: 'Alumni Directory', icon: Users },
      ...(isSuperAdmin ? [{ id: 'reports', label: 'Terminal', icon: FileText, hasNotification: pendingAppCount > 0 }] : []) ] } ] : []),
  ];

  const activeMenuClass = "w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all bg-[#FDB813] text-[#3E2723] shadow-lg font-black relative";
  const inactiveMenuClass = "w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all text-amber-200/40 hover:bg-white/5 relative";

  if (isLockedProfile(profile, myStanding.standing)) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-4 text-[#3E2723] font-sans">
        <div className="w-full max-w-md space-y-5">
          <div className="rounded-[32px] bg-[#3E2723] text-white p-8 text-center shadow-2xl border-4 border-red-500">
            <img src={avatarSrc(profile)} onError={capyFallback} alt="" className="w-24 h-24 rounded-full object-cover border-4 border-white/70 mx-auto mb-3 bg-white" />
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">LPU Baristas&apos; Association</p>
            <h2 className="font-serif text-2xl font-black uppercase mt-1">{profile.name}</h2>
            <p className="font-mono text-sm text-[#FDB813] mt-1">{profile.memberId}</p>
            <div className="mt-5 inline-flex items-center gap-2 px-5 py-2 rounded-xl border-2 border-red-500 bg-red-500/20 text-red-300 font-black uppercase text-xs"><AlertCircle size={14} /> Blacklisted</div>
          </div>
          <div className="bg-white rounded-[24px] border border-red-100 p-6 shadow-md shadow-amber-900/10">
            <h3 className="font-black uppercase text-sm text-red-700">Hub access is suspended</h3>
            <p className="text-xs font-bold text-gray-600 mt-2 leading-relaxed">Membership privileges are withdrawn, so the Hub features are switched off for this account. To ask about your case or the appeal window, please talk to an LBA officer or the Faculty Adviser in person.</p>
          </div>
          <StandingCard info={myStanding} entries={mySanctions} />
          <button onClick={() => { try { localStorage.removeItem('lba_profile'); } catch (e) {} logout(); }} className="w-full flex items-center justify-center gap-2 bg-[#3E2723] text-white py-3 rounded-2xl font-black uppercase text-xs"><LogOut size={16} /> Sign out</button>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col text-[#3E2723] font-sans relative overflow-hidden">
      {hubSettings.maintenanceMode && !isSuperAdmin && (<div className="w-full z-[101]"><MaintenanceBanner /></div>)}
      {hubSettings.maintenanceMode && isSuperAdmin && (<div className="w-full bg-red-600 text-white text-center py-2 px-4 flex items-center justify-center gap-2 font-black text-[10px] uppercase animate-pulse border-b-2 border-red-800"><AlertOctagon size={14} /><span>MAINTENANCE MODE IS CURRENTLY ACTIVE</span></div>)}
      
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-[32px] p-8 max-w-sm w-full text-center border-b-[8px] border-[#3E2723] shadow-md shadow-amber-900/10">
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={32} /></div>
                <h3 className="text-xl font-black uppercase text-[#3E2723] mb-2">Confirm Deletion</h3>
                <p className="text-sm text-gray-600 mb-8">Are you sure you want to remove <span className="font-bold text-[#3E2723]">{confirmDelete.name}</span>?</p>
                <div className="flex gap-3"><button onClick={() => setConfirmDelete(null)} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold uppercase text-xs text-gray-600 hover:bg-gray-200">Cancel</button><button onClick={confirmRemoveMember} className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold uppercase text-xs hover:bg-red-700">Delete</button></div>
            </div>
        </div>
      )}

      {profile.mustChangePassword && (<div className="fixed inset-0 z-[120] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md"><form onSubmit={handleForcedPassword} className="bg-white rounded-[32px] max-w-sm w-full p-8 space-y-3 text-[#3E2723]"><h3 className="font-serif text-2xl font-black uppercase">Set your own password</h3><p className="text-xs font-bold text-gray-600">An officer gave you a temporary password. Please choose your own now (at least 8 characters). You cannot use the Hub until you do.</p><input type="password" required placeholder="Temporary password" autoComplete="current-password" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-sm" value={pwForced.current} onChange={e => setPwForced({ ...pwForced, current: e.target.value })} /><input type="password" required placeholder="New password" autoComplete="new-password" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-sm" value={pwForced.new} onChange={e => setPwForced({ ...pwForced, new: e.target.value })} /><input type="password" required placeholder="Confirm new password" autoComplete="new-password" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-sm" value={pwForced.confirm} onChange={e => setPwForced({ ...pwForced, confirm: e.target.value })} /><button type="submit" disabled={pwBusy} className="w-full py-3 rounded-full bg-[#3E2723] text-[#FDB813] text-xs font-black uppercase">{pwBusy ? 'Saving...' : 'Save new password'}</button></form></div>)}
      {emailModal.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-[32px] p-8 max-w-lg w-full border-b-[8px] border-[#3E2723] shadow-md shadow-amber-900/10">
                <h3 className="text-xl font-black uppercase text-[#3E2723] mb-4">Send Update Email</h3>
                <div className="space-y-4">
                    <div><label className="text-[10px] font-bold text-gray-500 uppercase">Subject</label><input type="text" className="w-full p-3 border rounded-xl text-xs font-bold" value={emailModal.subject} onChange={e => setEmailModal({...emailModal, subject: e.target.value})} /></div>
                    <div><label className="text-[10px] font-bold text-gray-500 uppercase">Message Body</label><textarea className="w-full p-3 border rounded-xl text-xs h-32" value={emailModal.body} onChange={e => setEmailModal({...emailModal, body: e.target.value})} /></div>
                    <div className="flex gap-3 pt-2"><button onClick={() => setEmailModal({ isOpen: false, app: null, type: '', subject: '', body: '' })} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold uppercase text-xs text-gray-600 hover:bg-gray-200">Cancel</button><button onClick={confirmAppAction} className="flex-1 py-3 rounded-xl bg-[#3E2723] text-white font-bold uppercase text-xs hover:bg-black">Update & Open Email</button></div>
                </div>
            </div>
        </div>
      )}
      
      {editingMember && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-white rounded-[32px] p-8 max-w-sm w-full border-b-[8px] border-[#3E2723] shadow-md shadow-amber-900/10">
                  <h3 className="text-xl font-black uppercase text-[#3E2723] mb-4">Edit Member Details</h3>
                  <form onSubmit={handleUpdateMemberDetails} className="space-y-4">
                      <div><label className="text-[10px] font-bold text-gray-500 uppercase">Joined Date</label><input type="date" required className="w-full p-3 border rounded-xl text-xs font-bold" value={editMemberForm.joinedDate} onChange={e => setEditMemberForm({...editMemberForm, joinedDate: e.target.value})} /><p className="text-[9px] text-gray-400 mt-1">This date appears on their profile card.</p></div>
                      {editingMember && String(editingMember.positionCategory).toUpperCase() === 'EXECOMM' && (<div className="bg-amber-50 rounded-2xl p-4 space-y-3"><p className="text-[10px] font-black uppercase text-amber-800">Execomm guide year</p><p className="text-[10px] font-bold text-gray-600">For people who already finished serving before the Hub started, enter the dates they guided (or will guide). If the end date has passed, the Guide Desk shows the guide year as completed.</p>
                        <div><label className="text-[10px] font-bold text-gray-500 uppercase">Position guided</label><input type="text" className="w-full p-3 border rounded-xl text-xs font-bold" placeholder="e.g. Treasurer" value={editMemberForm.guideFor || ''} onChange={e => setEditMemberForm({...editMemberForm, guideFor: e.target.value})} /></div>
                        <div className="grid grid-cols-2 gap-3"><div><label className="text-[10px] font-bold text-gray-500 uppercase">Guide year starts</label><input type="date" className="w-full p-3 border rounded-xl text-xs font-bold" value={editMemberForm.guideStart || ''} onChange={e => setEditMemberForm({...editMemberForm, guideStart: e.target.value})} /></div><div><label className="text-[10px] font-bold text-gray-500 uppercase">Guide year ends</label><input type="date" className="w-full p-3 border rounded-xl text-xs font-bold" value={editMemberForm.guideEnd || ''} onChange={e => setEditMemberForm({...editMemberForm, guideEnd: e.target.value})} /></div></div></div>)}
                      <div className="flex gap-3 pt-4"><button type="button" onClick={() => setEditingMember(null)} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold uppercase text-xs text-gray-600 hover:bg-gray-200">Cancel</button><button type="submit" className="flex-1 py-3 rounded-xl bg-[#3E2723] text-white font-bold uppercase text-xs hover:bg-black">Save</button></div>
                  </form>
              </div>
          </div>
      )}

      {showCertificate && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn">
              <div className="relative max-w-4xl w-full flex justify-center">
                  <button onClick={() => setShowCertificate(false)} className="absolute -top-12 right-0 text-white hover:text-amber-400 print:hidden"><X size={32}/></button>
                  {masterclassData.certTemplate ? (
                      <div className="relative bg-white shadow-2xl overflow-hidden w-full max-w-[800px] aspect-[1.414/1]">
                          <img src={getDirectLink(masterclassData.certTemplate)} alt="Certificate Background" className="absolute inset-0 w-full h-full object-cover" />
                          <div className="absolute inset-0 w-full h-full">
                              <div className="absolute w-full flex justify-center px-4 md:px-12 text-center" style={{ top: '45%' }}>
                                  <h2 className="font-serif font-black text-[#FDB813] uppercase tracking-wide drop-shadow-md whitespace-nowrap" style={{ fontSize: 'clamp(1rem, 4vw, 2.5rem)' }}>
                                      {profile.name}
                                  </h2>
                              </div>
                              <div className="absolute w-full flex justify-center" style={{ top: '75%' }}>
                                  <p className="font-serif text-[8px] sm:text-[10px] md:text-xs text-[#FDB813] font-bold tracking-[0.2em] drop-shadow-md shadow-amber-900/10">
                                      {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                  </p>
                              </div>
                          </div>
                      </div>
                  ) : (
                      <div className="bg-white p-8 rounded-2xl text-center max-w-sm"><AlertTriangle size={48} className="mx-auto text-amber-500 mb-4"/><h3 className="font-bold text-xl mb-2">Certificate Template Missing</h3><p className="text-sm text-gray-500">The administration has not uploaded the certificate design yet.</p></div>
                  )}
                  {masterclassData.certTemplate && ( <button onClick={() => window.print()} className="absolute top-4 right-4 bg-white text-[#3E2723] p-3 rounded-full shadow-lg hover:bg-gray-100 print:hidden transition-transform hover:scale-110" title="Print or Save as PDF"><Printer size={20}/></button> )}
              </div>
          </div>
      )}

      {attendanceEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-[32px] p-8 w-full max-w-2xl h-[80vh] flex flex-col border-b-[8px] border-[#3E2723] shadow-md shadow-amber-900/10">
                <div className="flex justify-between items-center mb-6 border-b pb-4 border-amber-100">
                    <div>
                        <h3 className="text-xl font-black uppercase text-[#3E2723]">Attendance Check</h3>
                        <p className="text-xs text-amber-600 font-bold mt-1">{attendanceEvent.name} • {getEventDay(attendanceEvent.startDate)} {getEventMonth(attendanceEvent.startDate)}</p>
                        {attendanceEvent.masterclassModuleIds && attendanceEvent.masterclassModuleIds.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">{attendanceEvent.masterclassModuleIds.map(mid => (<span key={mid} className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[8px] font-black uppercase rounded-full">Module {mid}</span>))}</div>
                        )}
                    </div>
                    <div className="flex gap-2"><button onClick={handleDownloadAttendance} className="p-2 bg-green-100 text-green-700 rounded-full hover:bg-green-200" title="Download List"><Download size={20}/></button><button onClick={() => setAttendanceEvent(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X size={20}/></button></div>
                </div>
                <CheckinOfficer ev={attendanceEvent} profile={profile} logAction={logAction} />
                {(() => {
                    const validMembers = members.filter(m => m != null);
                    let targetList = validMembers;
                    if (attendanceEvent.scheduleType === 'MULTIPLE_SHIFTS' && attendanceEvent.shifts) { 
                        const shiftAttendees = attendanceEvent.shifts.flatMap(s => [...(s.attendees || []), ...(s.volunteers || [])]); 
                        targetList = validMembers.filter(m => shiftAttendees.includes(m.memberId)); 
                    } else if (attendanceEvent.registrationRequired) { 
                        targetList = validMembers.filter(m => attendanceEvent.registered && attendanceEvent.registered.includes(m.memberId)); 
                    }
                    if (Array.isArray(attendanceEvent.attendees)) { const extra = validMembers.filter(m => attendanceEvent.attendees.includes(m.memberId) && !targetList.includes(m)); if (extra.length) targetList = [...targetList, ...extra]; }
                    const sortedMembers = [...targetList].sort((a,b) => (a?.name || "").localeCompare(b?.name || ""));
                    return (
                        <>
                            <div className="flex justify-between items-center mb-4 px-2"><span className="text-xs font-bold text-gray-500 uppercase">{attendanceEvent.registrationRequired ? 'Registered List' : 'Member List (Open Event)'}</span><span className="text-xs font-bold bg-[#3E2723] text-[#FDB813] px-3 py-1 rounded-full">Present: {attendanceEvent.attendees?.length || 0} / {targetList.length}</span></div>
                            <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                                {sortedMembers.length > 0 ? (
                                    sortedMembers.map(m => {
                                        const isPresent = attendanceEvent.attendees?.includes(m.memberId);
                                        return (
                                            <div key={m.id} onClick={() => handleToggleAttendanceLocal(m.memberId)} className={`p-4 rounded-xl flex items-center justify-between cursor-pointer transition-all border ${isPresent ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-transparent hover:bg-amber-50'}`}>
                                                <div className="flex items-center gap-3"><div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${isPresent ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-500'}`}>{m.name ? m.name.charAt(0) : "?"}</div><div><p className={`text-xs font-bold uppercase ${isPresent ? 'text-green-900' : 'text-gray-600'}`}>{m.name}</p><p className="text-[9px] text-gray-400">{m.memberId}</p></div></div>
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${isPresent ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>{isPresent && <CheckCircle2 size={14} className="text-white" />}</div>
                                            </div>
                                        );
                                    })
                                ) : (<div className="text-center py-10 opacity-50"><p className="text-sm font-bold">No members found.</p><p className="text-xs">{attendanceEvent.registrationRequired ? "Members must register first." : "Check database sync."}</p></div>)}
                            </div>
                        </>
                    );
                })()}
            </div>
        </div>
      )}

      {showAccoladeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-[32px] p-8 max-w-sm w-full text-center border-b-[8px] border-[#3E2723] shadow-md shadow-amber-900/10">
                <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4"><Trophy size={32} /></div>
                <h3 className="text-xl font-black uppercase text-[#3E2723] mb-2">Award Accolade</h3>
                {showAccoladeModal.currentAccolades && showAccoladeModal.currentAccolades.length > 0 && (
                    <div className="mb-4 bg-gray-50 rounded-xl p-3 max-h-32 overflow-y-auto">
                        <p className="text-[9px] font-black uppercase text-gray-400 mb-2 text-left">Current Badges</p>
                        <ul className="space-y-1">{showAccoladeModal.currentAccolades.map((acc, idx) => (<li key={idx} className="flex justify-between items-center bg-white p-2 rounded-lg border border-gray-100"><span className="text-[10px] font-bold text-gray-700">{acc}</span><button onClick={() => handleRemoveAccolade(acc)} className="text-red-400 hover:text-red-600"><X size={12}/></button></li>))}</ul>
                    </div>
                )}
                <input type="text" placeholder="Achievement Title" className="w-full p-3 border rounded-xl text-xs mb-6" value={accoladeText} onChange={e => setAccoladeText(e.target.value)} />
                <div className="flex gap-3"><button onClick={() => setShowAccoladeModal(null)} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold uppercase text-xs text-gray-600 hover:bg-gray-200">Close</button><button onClick={handleGiveAccolade} className="flex-1 py-3 rounded-xl bg-yellow-500 text-white font-bold uppercase text-xs hover:bg-yellow-600">Award</button></div>
            </div>
        </div>
      )}

      {showPollForm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-white rounded-[32px] p-8 max-w-md w-full border-b-[8px] border-[#3E2723] shadow-md shadow-amber-900/10">
                  <h3 className="text-xl font-black uppercase text-[#3E2723] mb-4">Create New Poll</h3>
                  <div className="space-y-4">
                      <input type="text" placeholder="Poll Question" className="w-full p-3 border border-amber-200 rounded-xl text-sm font-bold" value={newPoll.question} onChange={e => setNewPoll({...newPoll, question: e.target.value})} />
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                          {newPoll.options.map((opt, index) => (
                              <div key={index} className="flex gap-2">
                                  <input type="text" placeholder={`Option ${index + 1}`} className="flex-1 p-3 border rounded-xl text-xs" value={opt} onChange={e => { const updatedOptions = [...newPoll.options]; updatedOptions[index] = e.target.value; setNewPoll({...newPoll, options: updatedOptions}); }} />
                                  {newPoll.options.length > 2 && (<button type="button" onClick={() => { const filtered = newPoll.options.filter((_, i) => i !== index); setNewPoll({...newPoll, options: filtered}); }} className="text-red-400 hover:text-red-600 font-bold px-2">X</button>)}
                              </div>
                          ))}
                      </div>
                      <button type="button" onClick={() => setNewPoll({...newPoll, options: [...newPoll.options, '']})} className="text-xs text-amber-600 font-bold uppercase w-full text-center hover:text-amber-800">+ Add Another Option</button>
                      <div className="flex gap-3 pt-4 border-t border-gray-100"><button onClick={() => setShowPollForm(false)} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold uppercase text-xs text-gray-600 hover:bg-gray-200">Cancel</button><button onClick={handleCreatePoll} className="flex-1 py-3 rounded-xl bg-[#3E2723] text-[#FDB813] font-bold uppercase text-xs hover:bg-black">Post Poll</button></div>
                  </div>
              </div>
          </div>
      )}

      {showSeriesForm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-white rounded-[32px] p-8 max-w-md w-full border-b-[8px] border-[#3E2723] shadow-md shadow-amber-900/10">
                  <h3 className="text-xl font-black uppercase text-[#3E2723] mb-4">{editingSeriesId ? 'Edit Diary Post' : 'Post to Barista Diaries'}</h3>
                  <div className="space-y-4">
                      <input type="text" placeholder="Post Title" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={newSeriesPost.title} onChange={e => setNewSeriesPost({...newSeriesPost, title: e.target.value})} />
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                          <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Image URLs (Google Drive / Direct Links)</label>
                          {newSeriesPost.imageUrls.map((url, index) => (
                              <div key={index} className="flex gap-2">
                                  <input type="text" placeholder={`Image URL ${index + 1}`} className="flex-1 p-3 border rounded-xl text-xs" value={url} onChange={e => { const updatedUrls = [...newSeriesPost.imageUrls]; updatedUrls[index] = e.target.value; setNewSeriesPost({...newSeriesPost, imageUrls: updatedUrls}); }} />
                                  {index === newSeriesPost.imageUrls.length - 1 ? (<button type="button" onClick={() => setNewSeriesPost({...newSeriesPost, imageUrls: [...newSeriesPost.imageUrls, '']})} className="bg-amber-100 text-amber-700 font-black rounded-xl px-4 hover:bg-amber-200">+</button>) : (<button type="button" onClick={() => { const filtered = newSeriesPost.imageUrls.filter((_, i) => i !== index); setNewSeriesPost({...newSeriesPost, imageUrls: filtered}); }} className="text-red-400 hover:text-red-600 font-bold px-3">X</button>)}
                              </div>
                          ))}
                      </div>
                      <textarea placeholder="Write your caption here..." className="w-full p-3 border border-amber-200 rounded-xl text-xs h-24 custom-scrollbar" value={newSeriesPost.caption} onChange={e => setNewSeriesPost({...newSeriesPost, caption: e.target.value})} />
                      <div className="flex gap-3 pt-2"><button onClick={() => setShowSeriesForm(false)} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold uppercase text-xs text-gray-600 hover:bg-gray-200">Cancel</button><button onClick={handlePostSeries} className="flex-1 py-3 rounded-xl bg-[#3E2723] text-[#FDB813] font-bold uppercase text-xs hover:bg-black">{editingSeriesId ? 'Save Changes' : 'Publish'}</button></div>
                  </div>
              </div>
          </div>
      )}

      {showEventForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-[32px] p-8 max-w-2xl w-full border-b-[8px] border-[#3E2723] h-[80vh] overflow-y-auto custom-scrollbar shadow-md shadow-amber-900/10">
                <h3 className="text-xl font-black uppercase text-[#3E2723] mb-4">{editingEvent ? 'Edit Event' : 'Create Event'}</h3>
                <form onSubmit={handleAddEvent} className="space-y-4">
                    <input type="text" placeholder="Event Name" required className="w-full p-3 border rounded-xl text-xs font-bold uppercase" value={newEvent.name} onChange={e => setNewEvent({...newEvent, name: e.target.value})} />
                    <input type="text" placeholder="Venue" required className="w-full p-3 border rounded-xl text-xs font-bold uppercase" value={newEvent.venue} onChange={e => setNewEvent({...newEvent, venue: e.target.value})} />
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-bold text-gray-500 uppercase">Start</label><div className="flex gap-2"><input type="date" required className="w-full p-3 border rounded-xl text-xs" value={newEvent.startDate} onChange={e => setNewEvent({...newEvent, startDate: e.target.value})} /><input type="time" className="w-full p-3 border rounded-xl text-xs" value={newEvent.startTime} onChange={e => setNewEvent({...newEvent, startTime: e.target.value})} /></div></div>
                        <div><label className="text-[10px] font-bold text-gray-500 uppercase">End</label><div className="flex gap-2"><input type="date" className="w-full p-3 border rounded-xl text-xs" value={newEvent.endDate} onChange={e => setNewEvent({...newEvent, endDate: e.target.value})} /><input type="time" className="w-full p-3 border rounded-xl text-xs" value={newEvent.endTime} onChange={e => setNewEvent({...newEvent, endTime: e.target.value})} /></div></div>
                    </div>
                    <div className="flex gap-6 bg-gray-50 p-4 rounded-xl border border-gray-200">
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                            <input type="radio" name="scheduleType" value="WHOLE_DAY" checked={newEvent.scheduleType === 'WHOLE_DAY' || !newEvent.scheduleType} onChange={() => setNewEvent({...newEvent, scheduleType: 'WHOLE_DAY'})} className="w-4 h-4 text-amber-600 focus:ring-amber-500" /> Whole Day Event
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                            <input type="radio" name="scheduleType" value="MULTIPLE_SHIFTS" checked={newEvent.scheduleType === 'MULTIPLE_SHIFTS'} onChange={() => setNewEvent({...newEvent, scheduleType: 'MULTIPLE_SHIFTS'})} className="w-4 h-4 text-amber-600 focus:ring-amber-500" /> More Than 1 Shift
                        </label>
                    </div>
                    <textarea placeholder="Description" className="w-full p-3 border rounded-xl text-xs h-24" value={newEvent.description} onChange={e => setNewEvent({...newEvent, description: e.target.value})} />
                    <div className="flex flex-wrap gap-4">
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-600 cursor-pointer"><input type="checkbox" checked={newEvent.registrationRequired} onChange={e => setNewEvent({...newEvent, registrationRequired: e.target.checked})} className="rounded text-amber-600 focus:ring-amber-500"/> Registration Required</label>
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-600 cursor-pointer"><input type="checkbox" checked={newEvent.isVolunteer} onChange={e => setNewEvent({...newEvent, isVolunteer: e.target.checked})} className="rounded text-amber-600 focus:ring-amber-500"/> Volunteer Event</label>
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-600 cursor-pointer"><input type="checkbox" checked={newEvent.attendanceRequired} onChange={e => setNewEvent({...newEvent, attendanceRequired: e.target.checked})} className="rounded text-amber-600 focus:ring-amber-500"/> Attendance Check</label>
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-600 cursor-pointer"><input type="checkbox" checked={!!newEvent.internalMeeting} onChange={e => setNewEvent({...newEvent, internalMeeting: e.target.checked, attendanceRequired: e.target.checked ? true : newEvent.attendanceRequired})} className="rounded text-amber-600 focus:ring-amber-500"/> Internal meeting (officers and committee only)</label>
                    </div>


                    {newEvent.scheduleType === 'MULTIPLE_SHIFTS' && (
                        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 space-y-4">
                            <h4 className="text-xs font-black uppercase text-amber-800">Define Shifts / Days</h4>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                                <div><label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Date</label><input type="date" className="w-full p-2 border rounded-lg text-xs" value={tempShift.date} onChange={e => setTempShift({...tempShift, date: e.target.value})} /></div>
                                <div><div className="flex justify-between items-center ml-1 mb-1"><label className="text-[10px] font-bold text-gray-500 uppercase">Session Name</label><select className="text-[9px] border-none outline-none bg-transparent text-amber-600 font-black uppercase cursor-pointer" onChange={e => { const val = e.target.value; if (val === 'AM Session') setTempShift({...tempShift, name: 'AM Session', startTime: '08:00', endTime: '12:00'}); else if (val === 'PM Session') setTempShift({...tempShift, name: 'PM Session', startTime: '13:00', endTime: '17:00'}); e.target.value = ''; }}><option value="">Quick Fill ▼</option><option value="AM Session">AM Session (8am-12nn)</option><option value="PM Session">PM Session (1pm-5pm)</option></select></div><input type="text" placeholder="e.g. AM Session" className="w-full p-2 border border-amber-200 rounded-lg text-xs font-bold" value={tempShift.name} onChange={e => setTempShift({...tempShift, name: e.target.value})} /></div>
                                <div><label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Start Time</label><input type="time" className="w-full p-2 border rounded-lg text-xs" value={tempShift.startTime} onChange={e => setTempShift({...tempShift, startTime: e.target.value})} /></div>
                                <div><label className="text-[10px] font-bold text-gray-500 uppercase ml-1">End Time</label><input type="time" className="w-full p-2 border rounded-lg text-xs" value={tempShift.endTime} onChange={e => setTempShift({...tempShift, endTime: e.target.value})} /></div>
                            </div>
                            <div className="flex gap-4 items-center bg-white p-2 rounded-lg border border-amber-200">
                                <label className="flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase">Attendee Cap: <input type="number" className="p-2 border rounded-lg text-xs w-16" value={tempShift.capacity} onChange={e => setTempShift({...tempShift, capacity: parseInt(e.target.value)})} /></label>
                                {newEvent.isVolunteer && (<label className="flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase">Volunteer Cap: <input type="number" className="p-2 border rounded-lg text-xs w-16" value={tempShift.volunteerCapacity} onChange={e => setTempShift({...tempShift, volunteerCapacity: parseInt(e.target.value)})} /></label>)}
                                <button type="button" onClick={addShift} className="ml-auto bg-amber-600 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase hover:bg-amber-700">Add Slot</button>
                            </div>
                            {newEvent.shifts?.length > 0 && (
                                <div className="space-y-2 mt-4 pt-4 border-t border-amber-200">
                                    {newEvent.shifts.map(s => (
                                        <div key={s.id} className="flex justify-between items-center text-xs bg-white p-3 rounded-xl border border-amber-200 shadow-md shadow-amber-900/10">
                                            <div><span className="font-bold text-[#3E2723] uppercase">{s.name}</span> <span className="text-gray-500">| {s.date} ({s.startTime} - {s.endTime})</span><div className="text-[9px] text-gray-400 mt-1">Capacity: {s.capacity} Attendees {newEvent.isVolunteer ? `| ${s.volunteerCapacity} Volunteers` : ''}</div></div>
                                            <button type="button" onClick={() => removeShift(s.id)} className="text-red-500 hover:text-red-700 p-2"><Trash2 size={14}/></button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    <input type="text" placeholder="Evaluation Link (Optional)" className="w-full p-3 border rounded-xl text-xs" value={newEvent.evaluationLink} onChange={e => setNewEvent({...newEvent, evaluationLink: e.target.value})} />
                    <div className="flex gap-3 pt-2"><button type="button" onClick={() => { setShowEventForm(false); setEditingEvent(null); }} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold uppercase text-xs text-gray-600 hover:bg-gray-200">Cancel</button><button type="submit" className="flex-1 py-3 rounded-xl bg-[#3E2723] text-white font-bold uppercase text-xs hover:bg-black">{editingEvent ? 'Update' : 'Create'}</button></div>
                </form>
            </div>
        </div>
      )}

      {showAnnounceForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-[32px] p-8 max-w-lg w-full border-b-[8px] border-[#3E2723] shadow-md shadow-amber-900/10">
                <h3 className="text-xl font-black uppercase text-[#3E2723] mb-4">{editingAnnouncement ? 'Edit Notice' : 'Post Notice'}</h3>
                <form onSubmit={handlePostAnnouncement} className="space-y-4">
                    <input type="text" placeholder="Title" required className="w-full p-3 border rounded-xl text-xs font-bold uppercase" value={newAnnouncement.title} onChange={e => setNewAnnouncement({...newAnnouncement, title: e.target.value})} />
                    <textarea placeholder="Content" required className="w-full p-3 border rounded-xl text-xs h-32" value={newAnnouncement.content} onChange={e => setNewAnnouncement({...newAnnouncement, content: e.target.value})} />
                    <div className="flex gap-3 pt-2"><button type="button" onClick={() => { setShowAnnounceForm(false); setEditingAnnouncement(null); }} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold uppercase text-xs text-gray-600 hover:bg-gray-200">Cancel</button><button type="submit" className="flex-1 py-3 rounded-xl bg-[#3E2723] text-white font-bold uppercase text-xs hover:bg-black">{editingAnnouncement ? 'Update' : 'Post'}</button></div>
                </form>
            </div>
        </div>
      )}

      <div className="flex-1 flex flex-col md:flex-row min-w-0 overflow-hidden relative">
          <aside className={`bg-[#3E2723] text-amber-50 flex-col md:w-64 md:flex ${mobileMenuOpen ? 'fixed inset-0 z-50 w-64 shadow-2xl flex' : 'hidden'}`}>
            <div className="p-8 border-b border-amber-900/30 text-center"><img src={getDirectLink(ORG_LOGO_URL)} alt="LBA" className="w-20 h-20 object-contain mx-auto mb-4" /><h1 className="font-serif font-black text-[10px] uppercase">LPU Baristas' Association</h1><p className="text-[8px] text-amber-200/30 mt-1">Hub build 24 Nov · menu v2</p></div>
            <div className="md:hidden p-4 flex justify-end absolute top-2 right-2"><button onClick={() => setMobileMenuOpen(false)}><X size={24} /></button></div>
            <nav className="p-4 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
              {(() => {
                const go = (id) => { setView(id); updateLastVisited(id); setMobileMenuOpen(false); };
                const row = (item, sub) => { const active = view === item.id; const Icon = item.icon; return (
                  <button key={item.id} onClick={() => go(item.id)} className={(active ? activeMenuClass : inactiveMenuClass) + (sub ? ' !py-3 !pl-6' : '')}>
                    <Icon size={sub ? 16 : 18}/> <span className="uppercase text-[10px] font-black">{item.label}</span>
                    {item.hasNotification && (<div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-md shadow-amber-900/10"></div>)}
                  </button>); };
                return (<>
                  {isStaffPortal && row({ id: 'overview', label: 'Overview', icon: BarChart2 })}
                  {row({ id: 'home', label: isStaffPortal ? 'My Dashboard' : 'Dashboard', icon: Home })}
                  {isStaffPortal && (<a href={TASK_BOARD_URL} target="_blank" rel="noreferrer" className={inactiveMenuClass}><CheckSquare2 size={18}/> <span className="uppercase text-[10px] font-black flex-1">LBA Task Board</span><Link2 size={12}/></a>)}
                  {menuGroups.map(g => {
                    const hasActive = g.items.some(i => i.id === view); const isOpen = openGroups[g.id] !== undefined ? openGroups[g.id] : hasActive; const GI = g.icon; const dot = g.items.some(i => i.hasNotification);
                    return (
                      <div key={g.id}>
                        <button onClick={() => setOpenGroups(prev => ({ ...prev, [g.id]: !isOpen }))} className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all text-amber-200/70 hover:bg-white/5 relative">
                          <GI size={18}/> <span className="uppercase text-[10px] font-black flex-1 text-left">{g.label}</span>
                          {dot && !isOpen && <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>}
                          <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && <div className="space-y-1 mt-1 border-l border-amber-900/40 ml-6">{g.items.map(i => row(i, true))}</div>}
                      </div>);
                  })}
                </>);
              })()}
            </nav>
            <div className="p-6 border-t border-amber-900/30 space-y-4">
                <div className="flex justify-center gap-4"><a href={SOCIAL_LINKS.facebook} target="_blank" rel="noreferrer" className="text-amber-200/60 hover:text-[#FDB813] transition-colors"><Facebook size={18} /></a><a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" className="text-amber-200/60 hover:text-[#FDB813] transition-colors"><Instagram size={18} /></a><a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noreferrer" className="text-amber-200/60 hover:text-[#FDB813] transition-colors"><Music size={18} /></a><a href={gmailUrl({ to: SOCIAL_LINKS.email })} target="_blank" rel="noreferrer" className="text-amber-200/60 hover:text-[#FDB813] transition-colors"><Mail size={18} /></a></div>
                <button onClick={() => { localStorage.removeItem('lba_profile'); logout(); }} className="w-full flex items-center justify-center gap-2 text-red-400 font-black text-[10px] uppercase hover:text-red-300"><LogOut size={16} /> Exit Hub</button>
            </div>
          </aside>
          
          {mobileMenuOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileMenuOpen(false)}></div>}

          {showGate && <VideoGate cfg={videoSettings} profile={profile} step={gateStep} stepNo={gateStep === 'intro' ? 1 : gateTotal} stepTotal={gateTotal} onAck={handleVideoAck} canSkip={isSuperAdmin} onSkip={() => setGateSkipped(true)} />}
          <main className="flex-1 overflow-y-auto p-4 md:p-10 relative custom-scrollbar">
            <ErrorBoundary resetKey={view}>
                <header className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-4"><button onClick={() => setMobileMenuOpen(true)} className="md:hidden text-[#3E2723]"><Menu size={24}/></button><h2 className="font-serif text-3xl font-black uppercase text-[#3E2723]">KAPErata Hub</h2></div>
                <div onClick={() => setView('settings')} className="bg-white p-2 pr-6 rounded-full border border-amber-100 flex items-center gap-3 shadow-md shadow-amber-900/10 cursor-pointer hover:bg-amber-50 transition-colors" title="Edit Profile"><img src={avatarSrc(profile)} onError={capyFallback} className="w-10 h-10 rounded-full object-cover" /><div className="hidden sm:block"><p className="text-[10px] font-black uppercase text-[#3E2723]">{profile.nickname || profile.name.split(' ')[0]} {isSuperAdmin && <ShieldCheck size={10} className="inline text-amber-500"/>}</p><p className="text-[8px] font-black text-amber-500 uppercase">{profile.specificTitle}</p></div></div>
                </header>

                {view === 'home' && !isAlumniPortal && (
                  <div className="space-y-10 animate-fadeIn">
                    <div className="text-center mb-8"><h2 className="font-serif text-3xl md:text-4xl font-black uppercase text-[#3E2723] mb-2 tracking-wide">WELCOME TO THE KAPERATA HUB!</h2><p className="text-amber-700/80 font-bold uppercase text-xs md:text-sm tracking-widest max-w-xl mx-auto">Your go-to space for updates, announcements, and everything brewing in the KAPErata community. ☕✨</p>
                      <div className="flex flex-wrap justify-center gap-3 mt-5"><button onClick={() => setView('manual')} className="flex items-center gap-2 bg-white border border-amber-200 hover:bg-amber-50 text-[#3E2723] px-4 py-2 rounded-full shadow-md shadow-amber-900/10 text-[10px] font-black uppercase"><BookOpen size={14} className="text-amber-500"/> User Manual</button><button onClick={() => setView('videos')} className="flex items-center gap-2 bg-white border border-amber-200 hover:bg-amber-50 text-[#3E2723] px-4 py-2 rounded-full shadow-md shadow-amber-900/10 text-[10px] font-black uppercase"><Play size={14} className="text-amber-500"/> Orientation Videos</button><button onClick={() => setView('feedback')} className="flex items-center gap-2 bg-white border border-amber-200 hover:bg-amber-50 text-[#3E2723] px-4 py-2 rounded-full shadow-md shadow-amber-900/10 text-[10px] font-black uppercase"><Smile size={14} className="text-amber-500"/> Give Feedback</button></div></div>

                    {isBirthday && (<BirthdayBanner name={profile.nickname || String(profile.name || '').split(' ')[0]} />)}
                    <div className="relative overflow-hidden rounded-[32px] bg-[#3E2723] text-[#FDB813] p-8 shadow-2xl border-4 border-[#FDB813] max-w-md mx-auto transform transition-all hover:scale-[1.02] mb-12">
                        {isBirthday && <BirthdayDecor />}
                        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                        <div className="relative z-10 flex flex-col items-center text-center">
                            <img src={getDirectLink(ORG_LOGO_URL)} alt="LBA Logo" className="w-24 h-24 object-contain mb-4 drop-shadow-md" />
                            <h2 className="font-serif text-3xl font-black uppercase tracking-widest mb-1">LPU Baristas</h2>
                            <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-80 mb-6">Official Membership ID</p>
                            <div className="w-full bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 mb-6 shadow-inner">
                                <img src={avatarSrc(profile)} onError={capyFallback} alt="Member photo" className="w-24 h-24 rounded-full object-cover border-4 border-[#FDB813] mx-auto mb-3 bg-white shadow-lg" />
                                <h3 className="font-black text-2xl uppercase text-white mb-1">{profile.name}</h3>
                                <p className="font-mono text-lg text-[#FDB813] tracking-wider">{profile.memberId}</p>
                                <p className="text-[10px] font-bold uppercase text-white/60 mt-2">{profile.specificTitle}</p>
                            </div>
                            <div className="flex items-center gap-4 w-full">
                                <div className={`flex-1 py-3 rounded-xl font-black uppercase text-xs border-2 flex items-center justify-center gap-2 ${isLockedProfile(profile, myStanding.standing) ? 'bg-red-500/20 border-red-500 text-red-400' : profile.status === 'active' ? 'bg-green-500/20 border-green-500 text-green-400' : profile.status === 'expired' ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-gray-500/20 border-gray-500 text-gray-400'}`}>
                                    {profile.status === 'active' && !isLockedProfile(profile, myStanding.standing) ? <CheckCircle2 size={14}/> : <AlertCircle size={14}/>}
                                    {isLockedProfile(profile, myStanding.standing) ? 'Blacklisted' : profile.status === 'active' ? 'Active Status' : profile.status}
                                </div>
                                {profile.status === 'active' && !isLockedProfile(profile, myStanding.standing) && (<div className="flex-1 py-3 rounded-xl font-black uppercase text-xs bg-[#FDB813] text-[#3E2723] flex items-center justify-center gap-2 shadow-lg"><Coffee size={14}/> 10% Off B&apos;Cafe</div>)}
                            </div>
                            <p className="text-[8px] font-bold uppercase text-white/40 mt-6">Valid for AY {profile.lastRenewedSY || new Date().getFullYear()} &bull; Non-Transferable</p>
                        </div>
                    </div>

                    {profile.status === 'expired' && profile.paymentStatus !== 'pending' && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-xl mb-6 shadow-md">
                            <div className="flex items-start justify-between"><div><h3 className="text-xl font-black uppercase text-red-700 flex items-center gap-2"><AlertCircle size={24}/> Membership Expired</h3><p className="text-sm text-red-800 mt-2 font-medium">Your membership access is currently limited. Please settle your full membership fee to reactivate your account and restore full access to all features.</p></div><div className="text-right"><span className="bg-red-200 text-red-800 px-3 py-1 rounded-full text-[10px] font-black uppercase">Status: Expired</span></div></div>
                            {profile.paymentDetails && profile.paymentDetails.status === 'rejected' && <p className="mt-4 text-xs font-bold text-red-700">Your last GCash payment was not confirmed{profile.paymentDetails.rejectedReason ? ': ' + profile.paymentDetails.rejectedReason : ''}. Please check the reference number and try again, or pay in cash to an officer.</p>}
                            <div className="mt-6 bg-white p-6 rounded-2xl border border-red-100 shadow-md shadow-amber-900/10">
                                <h4 className="text-sm font-black uppercase text-gray-700 mb-4">Renewal Payment</h4>
                                <p className="text-xs text-gray-500 mb-4">Please send the full membership fee via GCash to the number below, then enter your Reference Number to verify.</p>
                                <div className="flex flex-col md:flex-row gap-6 items-center">
                                    <div className="bg-blue-50 p-4 rounded-xl text-center w-full md:w-auto"><p className="text-[10px] font-black uppercase text-blue-800">{hubSettings.allowedPayment === 'gcash_only' ? 'GCash Only' : 'GCash Number'}</p><p className="text-lg font-black text-blue-900">+63{hubSettings.gcashNumber || '9063751402'}</p></div>
                                    <form onSubmit={handleRenewalPayment} className="flex-1 w-full flex flex-col gap-3">
                                        {hubSettings.allowedPayment !== 'gcash_only' && (<div className="flex gap-2"><button type="button" onClick={() => setRenewalMethod('gcash')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${renewalMethod === 'gcash' ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-white border-gray-200 text-gray-500'}`}>GCash</button><button type="button" onClick={() => setRenewalMethod('cash')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${renewalMethod === 'cash' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-white border-gray-200 text-gray-500'}`}>Cash</button></div>)}
                                        {(hubSettings.allowedPayment === 'gcash_only' || renewalMethod === 'gcash') ? (<>
                                            <input type="text" required placeholder="13-digit GCash Reference No." className="w-full p-3 border border-gray-300 rounded-xl text-xs uppercase focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none" value={renewalRef} onChange={(e) => setRenewalRef(e.target.value)} />
                                            <input type="text" required placeholder="Name of the GCash sender" className="w-full p-3 border border-gray-300 rounded-xl text-xs uppercase focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none" value={renewalPayer} onChange={(e) => setRenewalPayer(e.target.value)} />
                                            <div><label className="text-[9px] font-bold text-gray-400 uppercase ml-1">Date you paid</label><input type="date" required max={new Date().toISOString().slice(0, 10)} className="w-full p-3 border border-gray-300 rounded-xl text-xs outline-none focus:border-red-500" value={renewalPayDate} onChange={(e) => setRenewalPayDate(e.target.value)} /></div>
                                            <p className="text-[10px] text-gray-500 font-bold">An officer confirms every GCash payment against the GCash records. Your access stays limited until then.</p>
                                        </>) : (<><div className="text-xs bg-green-50 p-3 rounded-lg text-green-900">Pay an officer in cash to get the Daily Cash Key.</div><input type="text" required placeholder="Enter Daily Cash Key" className="w-full p-3 border border-gray-300 rounded-xl text-xs uppercase outline-none focus:border-red-500" value={renewalCashKey} onChange={(e) => setRenewalCashKey(e.target.value.toUpperCase())} /></>)}
                                        <button type="submit" className="bg-red-600 text-white px-6 py-3 rounded-xl font-black uppercase text-xs hover:bg-red-700 transition-colors shadow-lg">Reactivate</button></form>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {profile.paymentStatus === 'pending' && (<div className="border-l-4 border-amber-500 bg-amber-50 p-6 rounded-r-xl mb-6"><h3 className="text-xl font-black uppercase text-amber-800 flex items-center gap-2"><Banknote size={24}/> Payment Waiting for Confirmation</h3><p className="text-sm text-amber-900 mt-2 font-medium">We received your GCash payment details (Ref. {profile.paymentDetails?.refNo || ''}). An officer will confirm it against the GCash records. Until then your access is limited: you can browse, but you cannot join events, vote, post or apply.</p></div>)}
                    {!isExpired && profile.paymentStatus !== 'pending' && hubSettings.renewalMode && !isExemptFromRenewal && (
                        <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-r-xl mb-6 shadow-md animate-slideIn">
                             <div className="flex items-start justify-between"><div><h3 className="text-xl font-black uppercase text-orange-700 flex items-center gap-2"><RefreshCcw size={24}/> Renewal Period Open</h3><p className="text-sm text-orange-800 mt-2 font-medium">Please renew your membership within the 15-day period to avoid expiration.</p></div><div className="text-right"><span className="bg-orange-200 text-orange-800 px-3 py-1 rounded-full text-[10px] font-black uppercase">Action Required</span></div></div>
                            <div className="mt-6 bg-white p-6 rounded-2xl border border-orange-100 shadow-md shadow-amber-900/10">
                                 <h4 className="text-sm font-black uppercase text-gray-700 mb-4">Renew Membership</h4>
                                 <div className="flex flex-col gap-4">
                                     {hubSettings.allowedPayment !== 'gcash_only' && (<div className="flex gap-2"><button type="button" onClick={() => setRenewalMethod('gcash')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${renewalMethod === 'gcash' ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-white border-gray-200 text-gray-500'}`}>GCash</button><button type="button" onClick={() => setRenewalMethod('cash')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${renewalMethod === 'cash' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-white border-gray-200 text-gray-500'}`}>Cash</button></div>)}
                                     <form onSubmit={handleRenewalPayment} className="flex flex-col gap-3">
                                         {(hubSettings.allowedPayment === 'gcash_only' || renewalMethod === 'gcash') ? (<div className="space-y-3"><div className="text-xs bg-blue-50 p-3 rounded-lg text-blue-900"><strong>Send to:</strong> 0{hubSettings.gcashNumber || '9063751402'} (GCash)</div><input type="text" required placeholder="13-digit GCash Reference No." className="w-full p-3 border border-gray-300 rounded-xl text-xs uppercase outline-none focus:border-orange-500" value={renewalRef} onChange={(e) => setRenewalRef(e.target.value)} /><input type="text" required placeholder="Name of the GCash sender" className="w-full p-3 border border-gray-300 rounded-xl text-xs uppercase outline-none focus:border-orange-500" value={renewalPayer} onChange={(e) => setRenewalPayer(e.target.value)} /><div><label className="text-[9px] font-bold text-gray-400 uppercase ml-1">Date you paid</label><input type="date" required max={new Date().toISOString().slice(0, 10)} className="w-full p-3 border border-gray-300 rounded-xl text-xs outline-none focus:border-orange-500" value={renewalPayDate} onChange={(e) => setRenewalPayDate(e.target.value)} /></div><p className="text-[10px] text-gray-500 font-bold">An officer confirms GCash payments against the GCash records. Access stays limited until then.</p></div>) : (<div className="space-y-3"><div className="text-xs bg-green-50 p-3 rounded-lg text-green-900">Pay to an officer to get the Daily Cash Key.</div><input type="text" required placeholder="Enter Daily Cash Key" className="w-full p-3 border border-gray-300 rounded-xl text-xs uppercase outline-none focus:border-orange-500" value={renewalCashKey} onChange={(e) => setRenewalCashKey(e.target.value.toUpperCase())} /></div>)}
                                         <button type="submit" className="w-full bg-orange-600 text-white px-6 py-3 rounded-xl font-black uppercase text-xs hover:bg-orange-700 transition-colors shadow-lg">Confirm Renewal</button>
                                     </form>
                                 </div>
                            </div>
                        </div>
                    )}

                    {!isExecomm && (<StandingCard info={myStanding} entries={mySanctions} />)}
                    {!isExecomm && (<AttendanceCard a={myAttendance} min={ATT_MIN} watch={ATT_WATCH} />)}
                    <div className="space-y-4">
                        {isAnniversary && (<div className="bg-gradient-to-r from-[#FDB813] to-amber-500 p-8 rounded-[40px] shadow-xl flex items-center gap-6 relative overflow-hidden"><div className="absolute top-0 right-0 p-8 opacity-10"><Sparkles size={120} /></div><div className="bg-white/20 p-4 rounded-full text-white"><Sparkles size={40} /></div><div className="text-white z-10"><h3 className="font-serif text-3xl font-black uppercase">Happy Anniversary, LBA!</h3><p className="font-medium text-white/90">Celebrating another year of brewing excellence and community. ☕✨</p></div></div>)}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-3 space-y-6">
                            <div>
                                <h3 className="font-serif text-xl font-black uppercase text-[#3E2723] mb-4 flex items-center gap-2"><Bell size={20} className="text-amber-600"/> Latest Notices</h3>
                                <div className="space-y-4">
                                {announcements.length === 0 ? 
                                    <div className="p-6 bg-white rounded-3xl border border-dashed border-gray-200 text-center shadow-md shadow-amber-900/10"><p className="text-xs font-bold text-gray-400 uppercase">All caught up!</p><p className="text-[10px] text-gray-300">No new notices to display.</p></div>
                                : announcements.slice(0, 2).map(ann => (
                                    <div key={ann.id} className="bg-white p-6 rounded-3xl border border-amber-100 shadow-md shadow-amber-900/10 relative group hover:shadow-md transition-shadow">
                                        {isOfficer && (<div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"><button onClick={() => handleEditAnnouncement(ann)} className="p-2 bg-white rounded-full text-amber-500 hover:text-amber-600 hover:bg-amber-50 shadow-md shadow-amber-900/10" title="Edit"><Pen size={14}/></button><button onClick={() => handleDeleteAnnouncement(ann.id)} className="p-2 bg-white rounded-full text-red-500 hover:text-red-600 hover:bg-red-50 shadow-md shadow-amber-900/10" title="Delete"><Trash2 size={14}/></button></div>)}
                                        <div className="flex justify-between items-start mb-2"><h4 className="font-black text-sm uppercase text-[#3E2723] pr-16">{isRecentPost(ann) && <span className="bg-red-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full mr-2 align-middle">NEW</span>}{ann.title}</h4><span className="text-[8px] font-bold text-gray-400 uppercase">{formatDate(ann.date)}</span></div>
                                        <p className="text-xs text-gray-600 line-clamp-2">{ann.content}</p>
                                    </div>
                                ))}
                                </div>
                            </div>
                            <div>
                                <h3 className="font-serif text-xl font-black uppercase text-[#3E2723] mb-4 flex items-center gap-2"><Calendar size={20} className="text-amber-600"/> Upcoming Events</h3>
                                <div className="space-y-4">
                                {events.length === 0 ? 
                                    <div className="p-6 bg-white rounded-3xl border border-dashed border-gray-200 text-center shadow-md shadow-amber-900/10"><Calendar size={24} className="mx-auto text-gray-300 mb-2"/><p className="text-xs font-bold text-gray-400 uppercase">No upcoming events</p><p className="text-[10px] text-gray-300">Stay tuned for future updates!</p></div>
                                : events.slice(0, 3).map(ev => {
                                    const { day, month } = getEventDateParts(ev.startDate, ev.endDate);
                                    return (
                                        <div key={ev.id} className="bg-white p-4 rounded-3xl border border-amber-100 flex items-center gap-4 hover:shadow-md transition-shadow relative group">
                                            {isOfficer && (<div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"><button onClick={() => handleEditEvent(ev)} className="p-2 bg-white rounded-full text-amber-500 hover:text-amber-600 hover:bg-amber-50 shadow-md shadow-amber-900/10" title="Edit"><Pen size={12}/></button></div>)}
                                            <div className="bg-[#3E2723] text-[#FDB813] w-12 h-12 rounded-xl flex flex-col items-center justify-center font-black leading-tight shrink-0"><span className="text-xs font-black">{day}</span><span className="text-[8px] uppercase">{month}</span></div>
                                            <div className="min-w-0 pr-12"><h4 className="font-black text-xs uppercase truncate">{ev.name}</h4><p className="text-[10px] text-gray-500 truncate">{ev.venue} • {ev.startTime}</p></div>
                                        </div>
                                    );
                                })}
                                </div>
                            </div>
                        </div>

                        {/* Badges */}
                        <div className="bg-white p-6 md:p-8 rounded-[32px] border border-amber-100 lg:col-span-3 shadow-md shadow-amber-900/10">
                            {(() => { const rows = (badgeDefs || []).map(b => ({ b, st: badgeStatus(b) })); const got = rows.filter(r => r.st.earned).length; const manualNames = (badgeDefs || []).filter(b => b.kind === 'manual').map(b => String(b.name).trim().toLowerCase()); const extra = (Array.isArray(profile.accolades) ? profile.accolades : []).filter(a => !manualNames.includes(String(a).trim().toLowerCase())); return (<>
                                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6"><div><h3 className="font-black text-sm uppercase text-[#3E2723] flex items-center gap-2"><Trophy size={16} className="text-amber-500"/> Badges</h3><p className="text-[10px] font-bold text-gray-400 uppercase mt-1">Each badge shows what it is for and how to earn it.</p></div><span className="text-[10px] font-black uppercase bg-amber-100 text-amber-800 px-3 py-1 rounded-full self-start">{got} of {rows.length} earned</span></div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                                    {rows.map(({ b, st }) => (
                                        <div key={b.id} className={`flex items-start gap-4 p-4 rounded-2xl border ${st.earned ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-100'}`}>
                                            <div className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center text-3xl ${st.earned ? 'bg-white shadow-md shadow-amber-900/10' : 'bg-gray-100 grayscale opacity-50'}`}>{b.icon}</div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 flex-wrap"><p className={`font-black text-xs uppercase ${st.earned ? 'text-[#3E2723]' : 'text-gray-500'}`}>{b.name}</p>{st.earned ? <span className="text-[8px] font-black uppercase bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Earned</span> : <span className="text-[8px] font-black uppercase bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full flex items-center gap-1"><Lock size={8}/> Locked</span>}</div>
                                                <p className="text-[10px] font-bold text-gray-500 mt-1 leading-snug"><span className="uppercase text-amber-600">How to earn: </span>{b.desc}</p>
                                                {!st.earned && st.note && <p className="text-[9px] font-black uppercase text-amber-700 mt-1">{st.note}</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {extra.length > 0 && (<div className="mt-6"><p className="text-[10px] font-black uppercase text-gray-400 mb-2">Special recognition</p><div className="flex flex-wrap gap-2">{extra.map((a, i) => (<span key={i} className="bg-purple-50 text-purple-800 border border-purple-100 px-3 py-1.5 rounded-full text-[10px] font-black uppercase">🏆 {a}</span>))}</div></div>)}
                            </>); })()}
                        </div>
                    </div>
                  </div>
                )}

            {view === 'about' && (
                <div className="space-y-8 animate-fadeIn text-[#3E2723]">
                    {legacyContent.imageUrl && (<div className="w-full h-64 md:h-80 rounded-[40px] overflow-hidden mb-8 shadow-xl"><img src={getDirectLink(legacyContent.imageUrl)} alt="Legacy Banner" className="w-full h-full object-cover" /></div>)}
                    <div className="bg-white p-8 rounded-[40px] shadow-md shadow-amber-900/10 border-t-[8px] border-[#3E2723]">
                        <h3 className="font-serif text-4xl font-black uppercase mb-4">Our Legacy</h3>
                        {isEditingLegacy ? (
                            <div className="space-y-4">
                                <textarea className="w-full p-4 border rounded-xl" rows="6" value={legacyForm.body} onChange={e => setLegacyForm({ ...legacyForm, body: e.target.value })} />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><input type="text" placeholder="Banner Image URL" className="p-3 border rounded-xl text-xs" value={legacyForm.imageUrl || ''} onChange={e => setLegacyForm({ ...legacyForm, imageUrl: e.target.value })} /><input type="text" placeholder="Gallery Folder Link" className="p-3 border rounded-xl text-xs" value={legacyForm.galleryUrl || ''} onChange={e => setLegacyForm({ ...legacyForm, galleryUrl: e.target.value })} /></div>
                                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 space-y-3">
                                    <p className="text-xs font-black uppercase text-amber-800">Milestones</p>
                                    {(legacyForm.achievements || []).length === 0 && <p className="text-[11px] text-gray-500 font-bold">No milestones yet. Add the first one below.</p>}
                                    {(legacyForm.achievements || []).map((ach, i) => (<div key={i} className="flex flex-col sm:flex-row gap-2"><input type="date" className="p-2 border rounded-xl text-xs" value={ach.date || ''} onChange={e => handleUpdateAchievement(i, 'date', e.target.value)} /><input type="text" className="flex-1 p-2 border rounded-xl text-xs" value={ach.text || ''} onChange={e => handleUpdateAchievement(i, 'text', e.target.value)} /><button type="button" onClick={() => handleRemoveAchievement(i)} className="px-3 py-2 text-[10px] font-black uppercase text-red-500 hover:bg-red-50 rounded-xl">Remove</button></div>))}
                                    <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-amber-200"><input type="date" className="p-2 border rounded-xl text-xs" value={tempAchievement.date} onChange={e => setTempAchievement({ ...tempAchievement, date: e.target.value })} /><input type="text" placeholder="New milestone, e.g. Hosted our first Barista Showdown" className="flex-1 p-2 border rounded-xl text-xs" value={tempAchievement.text} onChange={e => setTempAchievement({ ...tempAchievement, text: e.target.value })} /><button type="button" onClick={handleAddAchievement} className="px-4 py-2 bg-amber-500 text-white rounded-xl text-[10px] font-black uppercase hover:bg-amber-600">Add milestone</button></div>
                                    <p className="text-[10px] text-gray-400 font-bold">Remember to press Save Changes below.</p>
                                </div>
                                <div className="flex gap-2"><input type="date" className="p-3 border rounded-xl" value={legacyForm.establishedDate || ''} onChange={e => setLegacyForm({ ...legacyForm, establishedDate: e.target.value })} /><button onClick={handleSaveLegacy} className="bg-green-600 text-white px-6 py-2 rounded-xl font-bold uppercase">Save Changes</button><button onClick={() => setIsEditingLegacy(false)} className="bg-gray-200 text-gray-600 px-6 py-2 rounded-xl font-bold uppercase">Cancel</button></div>
                            </div>
                        ) : (
                            <div>
                                <p className="text-lg leading-relaxed whitespace-pre-wrap font-medium text-gray-700">{legacyContent.body}</p>
                                {legacyContent.galleryUrl && (<a href={legacyContent.galleryUrl} target="_blank" rel="noreferrer" className="inline-block mt-4 text-amber-600 font-bold underline">View Photo Gallery</a>)}
                                {isOfficer && <button onClick={() => setIsEditingLegacy(true)} className="block mt-4 text-amber-600 text-xs font-bold uppercase hover:underline">Edit Story</button>}
                            </div>
                        )}
                    </div>
                    <div className="bg-[#3E2723] text-white p-8 rounded-[40px]">
                        <h3 className="font-serif text-2xl font-black uppercase mb-6 text-[#FDB813]">Milestones</h3>
                        <div className="space-y-6 border-l-2 border-[#FDB813] pl-6 ml-2">
                            {legacyContent.achievements?.map((ach, i) => (<div key={i} className="relative"><div className="absolute -left-[31px] top-1 w-4 h-4 bg-[#FDB813] rounded-full border-2 border-[#3E2723]"></div><span className="text-xs font-bold text-amber-200/60 uppercase tracking-widest">{ach.date}</span><p className="font-bold text-lg">{ach.text}</p></div>))}
                        </div>
                    </div>
                </div>
            )}

            {view === 'masterclass' && (
                <div className="space-y-8 animate-fadeIn text-[#3E2723]">
                    <div className="relative overflow-hidden rounded-[40px] bg-[#3E2723] text-[#FDB813] p-10 md:p-16 text-center shadow-2xl border-4 border-[#FDB813]">
                        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                        <div className="relative z-10 flex flex-col items-center gap-4">
                            <GraduationCap size={56} />
                            <span className="bg-[#FDB813] text-[#3E2723] px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.3em]">Coming Soon</span>
                            <h3 className="font-serif text-4xl md:text-6xl font-black uppercase tracking-wide">Barista Training Academy</h3>
                            <p className="text-amber-100/80 font-bold text-xs md:text-sm uppercase tracking-widest max-w-xl">Hands-on coffee training with different certification levels. Still in planning and discussion with the officers.</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[['📚', 'Structured training', 'Lessons from coffee basics to advanced brewing.'], ['🎖️', 'Certifications', 'Different certification levels you can earn.'], ['🤝', 'Led by LBA', 'Trainings run by our officers and trained members.']].map(([ic, t, d]) => (<div key={t} className="bg-white p-6 rounded-[28px] border border-amber-100 text-center shadow-md shadow-amber-900/10"><div className="text-3xl mb-2">{ic}</div><p className="font-black text-xs uppercase">{t}</p><p className="text-[11px] text-gray-500 font-bold mt-1">{d}</p></div>))}
                    </div>
                    <p className="text-center text-[11px] font-bold text-gray-500 uppercase">Details will be announced in the Grind Report. Your past Masterclass attendance is safely kept.</p>
                    {isOfficer && (
                        <details className="bg-white rounded-[28px] border border-amber-100 p-6 shadow-md shadow-amber-900/10">
                            <summary className="cursor-pointer font-black uppercase text-xs">Officers: saved Masterclass attendance records</summary>
                            <div className="mt-4 space-y-4">
                                {DEFAULT_MASTERCLASS_MODULES.map(mod => { const ids = masterclassData.moduleAttendees?.[mod.id] || []; const details = masterclassData.moduleDetails?.[mod.id] || {}; return (<div key={mod.id}><p className="text-[10px] font-black uppercase text-amber-700">Module {mod.id}: {details.title || mod.title} ({ids.length})</p><p className="text-[11px] text-gray-600 font-bold mt-1">{ids.length ? ids.map(id => { const m = (members || []).find(x => x && x.memberId === id); return m ? m.name : id; }).join(', ') : 'No attendees recorded.'}</p></div>); })}
                            </div>
                        </details>
                    )}
                </div>
            )}

            {view === 'team' && (
                <div className="space-y-16 animate-fadeIn text-center pb-20">
                    <div><h3 className="font-serif text-5xl font-black uppercase text-[#3E2723] mb-2">The Brew Crew</h3><p className="text-amber-600 text-sm font-bold uppercase tracking-widest">Executive Board {getMemberIdMeta().sy}</p></div>
                    {teamStructure.tier1.length > 0 && (<div className="flex justify-center">{teamStructure.tier1.map(m => <MemberCard key={m.id} m={m} />)}</div>)}
                    {teamStructure.tier2.length > 0 && (<div className="flex justify-center gap-6 flex-wrap">{teamStructure.tier2.map(m => <MemberCard key={m.id} m={m} />)}</div>)}
                    {teamStructure.tier3.length > 0 && (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center">{teamStructure.tier3.map(m => <MemberCard key={m.id} m={m} />)}</div>)}
                    <div className="border-t-[4px] border-[#3E2723]/10 pt-16 space-y-20">
                        <div className="text-center mb-10"><h3 className="font-serif text-4xl font-black uppercase text-[#3E2723]">Committee Departments</h3><p className="text-amber-600 text-xs font-bold uppercase tracking-widest mt-2">The Backbone of LBA</p></div>
                        {COMMITTEES_INFO.map(c => {
                            const group = teamStructure.committees[c.id];
                            if (!group || (group.heads.length === 0 && group.members.length === 0)) return null;
                            return (
                                <div key={c.id} className="bg-white p-10 rounded-[48px] border-2 border-amber-100 shadow-md shadow-amber-900/10 relative overflow-hidden">
                                    <div className="absolute top-0 left-0 right-0 h-32 bg-[#3E2723] opacity-5"></div>
                                    <div className="relative z-10 mb-10"><h3 className="font-serif text-3xl font-black uppercase text-[#3E2723] mb-2">{c.title}</h3><p className="text-gray-500 text-xs font-bold uppercase tracking-widest max-w-2xl mx-auto">{c.description}</p></div>
                                    {group.heads.length > 0 && (<div className="mb-12 relative z-10"><span className="inline-block bg-[#FDB813] text-[#3E2723] px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-md shadow-amber-900/10 border border-amber-200">Department Heads</span><div className="flex flex-wrap justify-center gap-6 mt-6">{group.heads.map(m => <MemberCard key={m.id} m={m} />)}</div></div>)}
                                    {group.members.length > 0 && (<div className="relative z-10"><span className="inline-block bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-gray-200">Committee Members</span><div className="flex flex-wrap justify-center gap-6 mt-6">{group.members.map(m => <MemberCard key={m.id} m={m} />)}</div></div>)}
                                </div>
                            );
                        })}
                        {(teamStructure.committees['Unassigned']?.heads.length > 0 || teamStructure.committees['Unassigned']?.members.length > 0) && (
                             <div className="bg-gray-50 p-10 rounded-[48px] border border-gray-200"><h3 className="font-serif text-2xl font-black uppercase text-gray-500 mb-8">General Pool (Unassigned)</h3><div className="flex flex-wrap justify-center gap-6">{[...teamStructure.committees['Unassigned'].heads, ...teamStructure.committees['Unassigned'].members].map(m => <MemberCard key={m.id} m={m} />)}</div></div>
                        )}
                    </div>
                </div>
            )}

            {view === 'events' && (
                <div className="space-y-6 animate-fadeIn">
                     <div className="flex justify-between items-center">
                        <h3 className="font-serif text-4xl font-black uppercase text-[#3E2723]">What's Brewing?</h3>
                        {isCommitteePlus && <button onClick={() => { setEditingEvent(null); setNewEvent({ name: '', startDate: '', endDate: '', startTime: '', endTime: '', venue: '', description: '', attendanceRequired: false, evaluationLink: '', isVolunteer: false, registrationRequired: true, openForAll: true, volunteerTarget: { officer: 0, committee: 0, member: 0 }, shifts: [], masterclassModuleIds: [], scheduleType: 'WHOLE_DAY' }); setShowEventForm(true); }} className="bg-[#3E2723] text-[#FDB813] px-4 py-3 rounded-2xl shadow-md hover:bg-black transition-colors font-black uppercase text-[10px] flex items-center gap-2"><Plus size={16}/> New Event</button>}
                    </div>
                    <CheckinMember events={events} profile={profile} />
                    {isCommitteePlus && <div className="flex justify-end gap-2"><button onClick={() => runReport('events')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button><button onClick={() => runReport('event_roster')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>}
                    {isCommitteePlus && (eventsAll || []).some(x => x.cancelled) && (<details className="bg-white rounded-2xl border border-amber-100 p-4 shadow-md shadow-amber-900/10"><summary className="text-[10px] font-black uppercase cursor-pointer text-amber-800">Cancelled events ({(eventsAll || []).filter(x => x.cancelled).length}): kept in history, not counted</summary><div className="mt-3 space-y-2">{(eventsAll || []).filter(x => x.cancelled).map(x => (<div key={x.id} className="flex flex-wrap items-center gap-2 text-xs font-bold"><span className="flex-1 min-w-[160px]">{x.name} <span className="text-gray-400">{x.startDate}</span></span><button onClick={() => handleRestoreEvent(x.id)} className="px-3 py-1.5 rounded-full bg-green-100 text-green-700 text-[10px] font-black uppercase">Restore</button></div>))}</div></details>)}
                    <div className="space-y-4">
                        {events.length === 0 ? (
                            <div className="p-10 bg-white rounded-[32px] border border-dashed border-amber-200 text-center shadow-md shadow-amber-900/10"><Calendar size={32} className="mx-auto text-amber-300 mb-3"/><p className="text-sm font-black text-amber-900 uppercase">No upcoming events</p><p className="text-xs text-amber-700/60 mt-1">Stay tuned for future updates!</p></div>
                        ) : (
                            events.map(ev => {
                                const { day, month } = getEventDateParts(ev.startDate, ev.endDate);
                                return (
                                    <div key={ev.id} className="bg-white p-6 rounded-[32px] border border-amber-100 shadow-md shadow-amber-900/10 hover:shadow-md transition-shadow relative overflow-hidden group">
                                         {isCommitteePlus && (<div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"><button onClick={() => handleEditEvent(ev)} className="p-2 bg-white border border-amber-100 rounded-xl text-amber-600 hover:bg-amber-50 shadow-md shadow-amber-900/10" title="Edit Event"><Pen size={14}/></button><button onClick={() => handleDeleteEvent(ev.id)} className="p-2 bg-white border border-red-100 rounded-xl text-red-600 hover:bg-red-50 shadow-md shadow-amber-900/10" title="Delete Event"><Trash2 size={14}/></button></div>)}
                                         <div className="flex flex-col sm:flex-row gap-6">
                                            <div className="bg-[#3E2723] text-[#FDB813] w-24 h-24 rounded-2xl flex flex-col items-center justify-center font-black leading-none shrink-0 shadow-inner"><span className="text-3xl">{day}</span><span className="text-xs uppercase mt-2 tracking-widest">{month}</span></div>
                                            <div className="flex-1">
                                                <div className="pr-24">
                                                    <h4 className="font-serif text-2xl font-black uppercase text-[#3E2723]">{ev.name}</h4>
                                                    {false && ev.masterclassModuleIds && ev.masterclassModuleIds.length > 0 && (
                                                        <div className="flex flex-wrap gap-2 mt-2">
                                                            {ev.masterclassModuleIds.map(mid => (
                                                                <button key={mid} onClick={() => setView('masterclass')} className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-[8px] font-black uppercase flex items-center gap-1 hover:bg-purple-200 transition-colors shadow-md shadow-amber-900/10"><GraduationCap size={10}/> Masterclass Module {mid}</button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-xs font-bold text-amber-700 uppercase mt-3 flex items-center gap-2 flex-wrap">
                                                    <MapPin size={12}/> {ev.venue} • <Clock size={12}/> {ev.startTime} {ev.endTime ? `- ${ev.endTime}` : ''}
                                                    {ev.scheduleType === 'MULTIPLE_SHIFTS' && <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md text-[8px] tracking-wider ml-1">MULTIPLE SHIFTS</span>}
                                                </p>
                                                <p className="text-sm text-gray-600 mt-3 leading-relaxed whitespace-pre-wrap">{ev.description}</p>
                                                
                                                {ev.scheduleType === 'MULTIPLE_SHIFTS' ? (
                                                    <div className="w-full mt-6 space-y-2 bg-gray-50 p-4 rounded-2xl border border-gray-200">
                                                        <h5 className="text-[10px] font-black uppercase text-gray-500 mb-3 border-b pb-2">Available Slots</h5>
                                                        {ev.shifts?.map(shift => {
                                                            const isAttending = shift.attendees?.includes(profile.memberId);
                                                            const isVolunteering = shift.volunteers?.includes(profile.memberId);
                                                            return (
                                                                <div key={shift.id} className="flex flex-col xl:flex-row justify-between items-start xl:items-center bg-white p-3 rounded-xl border border-gray-200 gap-3 shadow-md shadow-amber-900/10">
                                                                    <div>
                                                                        <p className="text-xs font-bold text-[#3E2723] uppercase">{shift.name}</p>
                                                                        <p className="text-[9px] text-gray-500 uppercase mt-1 flex items-center gap-1"><Calendar size={10}/> {formatDate(shift.date)} • <Clock size={10}/> {shift.startTime} - {shift.endTime}</p>
                                                                    </div>
                                                                    <div className="flex flex-wrap gap-2 w-full xl:w-auto">
                                                                        {ev.registrationRequired && (
                                                                            <button onClick={() => handleShiftRegistration(ev, shift.id, 'attendee')} className={`flex-1 xl:flex-none px-4 py-2 rounded-lg font-black uppercase text-[9px] transition-all ${isAttending ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-white border border-amber-200 text-amber-700 hover:bg-amber-50'}`}>
                                                                                {isAttending ? 'Registered ✓' : `Join (${shift.attendees?.length || 0}/${shift.capacity})`}
                                                                            </button>
                                                                        )}
                                                                        {ev.isVolunteer && (
                                                                            <button onClick={() => handleShiftRegistration(ev, shift.id, 'volunteer')} className={`flex-1 xl:flex-none px-4 py-2 rounded-lg font-black uppercase text-[9px] transition-all ${isVolunteering ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-purple-50 border border-purple-200 text-purple-700 hover:bg-purple-100'}`}>
                                                                                {isVolunteering ? 'Volunteering ✓' : `Volunteer (${shift.volunteers?.length || 0}/${shift.volunteerCapacity})`}
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                        {isCommitteePlus && ev.attendanceRequired && (<button onClick={() => setAttendanceEvent(ev)} className="w-full mt-2 px-6 py-3 bg-indigo-100 text-indigo-700 rounded-xl font-black uppercase text-[10px] hover:bg-indigo-200 transition-colors flex justify-center items-center gap-2 border border-indigo-200"><ClipboardList size={14}/> Open Attendance</button>)}
                                                    </div>
                                                ) : (
                                                    <div className="mt-6 flex flex-wrap gap-3">
                                                        {ev.registrationRequired && (<button onClick={() => handleRegisterEvent(ev)} className={`px-6 py-3 rounded-xl font-black uppercase text-[10px] transition-all shadow-md shadow-amber-900/10 ${ev.registered?.includes(profile.memberId) ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-[#FDB813] text-[#3E2723] hover:bg-amber-400'}`}>{ev.registered?.includes(profile.memberId) ? 'Registered ✓' : 'Register Now'}</button>)}
                                                        {isCommitteePlus && ev.attendanceRequired && (<button onClick={() => setAttendanceEvent(ev)} className="px-6 py-3 bg-indigo-100 text-indigo-700 rounded-xl font-black uppercase text-[10px] hover:bg-indigo-200 transition-colors flex items-center gap-2 border border-indigo-200"><ClipboardList size={14}/> Open Attendance</button>)}
                                                    </div>
                                                )}
                                                
                                                {ev.evaluationLink && <a href={ev.evaluationLink} target="_blank" rel="noreferrer" className="inline-block mt-4 text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-100 transition-colors border border-blue-200">📝 Post-Event Evaluation</a>}
                                            </div>
                                          </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {view === 'announcements' && (
                <div className="space-y-6 animate-fadeIn">
                     <div className="flex justify-between items-center">
                        <h3 className="font-serif text-4xl font-black uppercase text-[#3E2723]">Grind Report</h3>
                        {isCommitteePlus && <button onClick={() => { setEditingAnnouncement(null); setNewAnnouncement({ title: '', content: '' }); setShowAnnounceForm(true); }} className="bg-[#3E2723] text-[#FDB813] px-4 py-3 rounded-2xl shadow-md hover:bg-black transition-colors font-black uppercase text-[10px] flex items-center gap-2"><Plus size={16}/> New Notice</button>}
                    </div>
                    {announcements.length === 0 ? (
                        <div className="p-10 bg-white rounded-[32px] border border-dashed border-amber-200 text-center shadow-md shadow-amber-900/10"><Bell size={32} className="mx-auto text-amber-300 mb-3"/><p className="text-sm font-black text-amber-900 uppercase">All caught up!</p><p className="text-xs text-amber-700/60 mt-1">No new notices to display.</p></div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {announcements.map(ann => (
                                <div key={ann.id} className="bg-yellow-50 p-8 rounded-[32px] border border-yellow-200 shadow-md shadow-amber-900/10 relative group hover:shadow-md transition-shadow">
                                    {isCommitteePlus && (<div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={() => handleEditAnnouncement(ann)} className="p-2 bg-white rounded-xl text-amber-600 border border-amber-100 hover:bg-amber-50 shadow-md shadow-amber-900/10" title="Edit"><Pen size={14}/></button><button onClick={() => handleDeleteAnnouncement(ann.id)} className="p-2 bg-white rounded-xl text-red-600 border border-red-100 hover:bg-red-50 shadow-md shadow-amber-900/10" title="Delete"><Trash2 size={14}/></button></div>)}
                                    {isRecentPost(ann) && <span className="inline-block bg-red-500 text-white px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest mb-4 mr-2">New</span>}<span className="inline-block bg-[#FDB813] px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest text-[#3E2723] mb-4 shadow-md shadow-amber-900/10">{formatDate(ann.date)}</span>
                                    <h4 className="font-serif text-2xl font-black uppercase text-[#3E2723] mb-3 pr-20 leading-tight">{ann.title}</h4>
                                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{ann.content}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {view === 'overview' && isStaffPortal && (() => {
              const all = (members || []).filter(m => m && m.positionCategory !== 'Blacklisted' && m.approval !== 'pending');
              const hasReg = isOfficer || isCare;
              const advOpenCases = (sanctions || []).filter(x => x && ['recorded', 'investigating', 'appealed'].includes(x.status)).length;
              const advExPending = (excuses || []).filter(x => x && ['pending', 'care_approved'].includes(x.status)).length;
              const attRows = (attendanceData && attendanceData.rows || []).filter(r => r.pct !== null); const attAvg = attRows.length ? Math.round(attRows.reduce((a, r) => a + r.pct, 0) / attRows.length) : null; const attLow = attRows.filter(r => r.pct < ATT_MIN).length;
              const todayStr = new Date().toISOString().slice(0, 10);
              const upcoming = (events || []).filter(e => e && String(e.endDate || e.startDate || '') >= todayStr).sort((a, b) => String(a.startDate || '').localeCompare(String(b.startDate || ''))).slice(0, 4);
              const lowStock = (inventory || []).filter(i => i && Number(i.quantity || 0) <= Number(i.reorderLevel || 0)).length;
              const openApps = (committeeApps || []).filter(a => a && !['accepted', 'denied'].includes(a.status)).length;
              const newFb = newFeedbackCount;
              const tiles = [
                ...(hasReg ? [
                  { label: 'Members', value: all.length, sub: all.filter(m => m.status === 'active').length + ' active', go: 'members', color: 'text-[#3E2723]' },
                  { label: 'Expired', value: all.filter(m => m.status === 'expired').length, sub: 'need renewal', go: 'members', color: 'text-red-600' } ] : []),
                ...(isOfficer ? [
                  { label: 'Paid', value: financialStats?.totalPaid || 0, sub: (financialStats?.gcashCount || 0) + ' GCash · ' + (financialStats?.cashCount || 0) + ' cash', go: 'payments', color: 'text-green-600' },
                  { label: 'Open Applications', value: openApps, sub: 'committee / Execomm', go: 'reports', color: 'text-purple-600' } ] : []),
                ...(isAdviser ? [
                  { label: 'Open Sanction Cases', value: advOpenCases, sub: sanOverdue.length + ' past deadline', go: 'sanctions', color: 'text-red-600' },
                  { label: 'Excuse Requests', value: advExPending, sub: 'in review', go: 'excuses', color: 'text-amber-700' },
                  { label: 'Average Attendance', value: attAvg === null ? 'n/a' : attAvg + '%', sub: attLow + ' below ' + ATT_MIN + '% this semester', go: 'attendance', color: 'text-blue-600' } ] : []),
                { label: 'Upcoming Events', value: upcoming.length, sub: upcoming[0] ? upcoming[0].name : 'none scheduled', go: 'events', color: 'text-blue-600' },
                ...(hasReg ? [{ label: 'Low Stock Items', value: lowStock, sub: 'inventory', go: 'inventory', color: 'text-orange-600' }] : []),
              ];
              const attention = isAdviser ? [] : [
                ...(isOfficer && pendingPayments.length ? [{ t: pendingPayments.length + ' GCash payment(s) waiting for verification', go: 'payments' }] : []),
                ...(isOfficer && receiptsDue ? [{ t: receiptsDue + ' received pledge(s) still need an acknowledgement receipt', go: 'ops_plans' }] : []),
                ...(isOfficer && newPledges ? [{ t: newPledges + ' new alumni pledge(s) to review', go: 'ops_plans' }] : []),
                ...(isOfficer && alumniPending.length ? [{ t: alumniPending.length + ' alumni application(s) waiting for approval', go: 'alumni_admin' }] : []),
                ...(isOfficer && openApps ? [{ t: openApps + ' committee/Execomm application(s) to review', go: 'reports' }] : []),
                ...(isSuperAdmin && (!hubSettings || !hubSettings.lastBackupAt || (Date.now() - Date.parse(hubSettings.lastBackupAt)) > 30 * 86400000) ? [{ t: 'Monthly backup is due. Open Reports Center and press Backup.', go: 'report_center' }] : []),
                ...(isOfficer && newFb ? [{ t: newFb + ' new app feedback', go: 'feedback' }] : []),
                ...(isOfficer && sanOverdue.length ? [{ t: sanOverdue.length + ' sanction case(s) are past their deadline', go: 'sanctions' }] : []),
                ...(isOfficer && sanPending ? [{ t: sanPending + ' sanction case(s) waiting for a decision', go: 'sanctions' }] : []),
                ...(isOfficer && exForCosign ? [{ t: exForCosign + ' excuse request(s) waiting for an officer co-sign', go: 'excuses' }] : []),
                ...(isCare && exForCare ? [{ t: exForCare + ' excuse request(s) waiting for Care review', go: 'excuses' }] : []),
                ...(isOfficer && blacklistDue.length ? [{ t: blacklistDue.length + ' member(s) reached the blacklist threshold. Set their position to Blacklisted in the Registry once the Executive Board confirms (' + blacklistDue.slice(0, 3).map(m => m.name).join(', ') + (blacklistDue.length > 3 ? '...' : '') + ')', go: 'sanctions' }] : []),
                ...((isOfficer || isCare) && attendanceData.rows.filter(r => r.pct !== null && r.pct < ATT_MIN).length ? [{ t: attendanceData.rows.filter(r => r.pct !== null && r.pct < ATT_MIN).length + ' member(s) are below ' + ATT_MIN + '% attendance this semester', go: 'attendance' }] : []),
                ...(isCommitteePlus && profile.specificTitle && !hoNotes.some(n => n.id === slugOf(profile.specificTitle)) && !['superadmin'].includes(profile.role) ? [{ t: 'No handover notes yet for ' + profile.specificTitle + '. Start them now so your successor is ready.', go: 'handover' }] : []),
                ...(birthdayToday ? [{ t: 'Member birthday today', go: 'birthdays' }] : []),
                ...(hasReg && lowStock ? [{ t: lowStock + ' inventory item(s) at or below reorder level', go: 'inventory' }] : []),
              ];
              return (
              <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
                <div className="rounded-[28px] bg-[#3E2723] text-[#FDB813] p-6 md:p-8 shadow-xl flex flex-wrap items-center justify-between gap-4">
                  <div><p className="text-[10px] font-black uppercase tracking-widest text-amber-200/70">{isSuperAdmin ? 'Admin' : isAdviser ? 'Adviser' : isOfficer ? 'Officer' : 'Committee'} Overview</p><h2 className="font-serif text-2xl md:text-3xl font-black uppercase">Hi, {String(profile.firstName || profile.name || '').split(' ')[0]}!</h2><p className="text-[11px] font-bold uppercase text-amber-200/80 mt-1">{profile.specificTitle}{profile.committee ? ' · ' + profile.committee : ''} · {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p></div>
                  <a href={TASK_BOARD_URL} target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-[#FDB813] text-[#3E2723] px-5 py-3 rounded-2xl font-black uppercase text-[11px] shadow-lg hover:scale-105 transition-transform"><CheckSquare2 size={16}/> Open LBA Task Board <Link2 size={13}/></a>
                </div>
                <section>
                  <h3 className="font-black uppercase text-xs text-amber-700 tracking-widest mb-3">Summary of Reports</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{tiles.map(t => (
                    <button key={t.label} onClick={() => setView(t.go)} className="text-left bg-white border border-amber-100 rounded-2xl p-5 shadow-md shadow-amber-900/10 hover:bg-amber-50 transition-colors"><p className="text-[10px] font-bold text-gray-400 uppercase">{t.label}</p><p className={`text-3xl font-black ${t.color}`}>{t.value}</p><p className="text-[10px] font-bold text-gray-500 uppercase truncate">{t.sub}</p></button>))}</div>
                  {!hasReg && <p className="text-[10px] font-bold text-gray-400 uppercase mt-2">Member and payment reports are visible to officers and the Care committee.</p>}
                </section>
                <section>
                  <h3 className="font-black uppercase text-xs text-amber-700 tracking-widest mb-3">Needs Your Attention</h3>
                  <div className="bg-white border border-amber-100 rounded-2xl divide-y divide-amber-50 shadow-md shadow-amber-900/10">{attention.length === 0 ? <p className="p-5 text-xs font-bold text-green-700">All clear. Nothing is waiting on you.</p> : attention.map((a, i) => (<button key={i} onClick={() => setView(a.go)} className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-amber-50"><span className="flex items-center gap-3 text-sm font-bold text-[#3E2723]"><span className="w-2 h-2 bg-red-500 rounded-full"></span>{a.t}</span><ChevronRight size={16} className="text-amber-700" /></button>))}</div>
                </section>
                <div className="grid md:grid-cols-2 gap-6">
                  <section><h3 className="font-black uppercase text-xs text-amber-700 tracking-widest mb-3">Upcoming Events</h3><div className="space-y-2">{upcoming.length === 0 && <p className="text-xs text-gray-400 font-bold">No upcoming events.</p>}{upcoming.map(e => (<button key={e.id} onClick={() => setView('events')} className="w-full text-left bg-white border border-amber-100 rounded-2xl p-4 shadow-md shadow-amber-900/10 hover:bg-amber-50"><p className="font-black uppercase text-sm text-[#3E2723]">{e.name}</p><p className="text-[10px] font-bold text-gray-500 uppercase">{e.startDate}{e.endDate && e.endDate !== e.startDate ? ' → ' + e.endDate : ''}{e.venue ? ' · ' + e.venue : ''}</p></button>))}</div></section>
                  <section><h3 className="font-black uppercase text-xs text-amber-700 tracking-widest mb-3">Latest Grind Report</h3><div className="space-y-2">{(announcements || []).slice().sort((a, b) => postTime(b) - postTime(a)).slice(0, 3).map(a => (<button key={a.id} onClick={() => setView('announcements')} className="w-full text-left bg-white border border-amber-100 rounded-2xl p-4 shadow-md shadow-amber-900/10 hover:bg-amber-50"><p className="font-black uppercase text-sm text-[#3E2723]">{a.title}</p><p className="text-xs text-gray-500 line-clamp-2">{a.content}</p></button>))}{(announcements || []).length === 0 && <p className="text-xs text-gray-400 font-bold">No announcements yet.</p>}</div></section>
                </div>
                <section>
                  <h3 className="font-black uppercase text-xs text-amber-700 tracking-widest mb-3">Quick Links</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <a href={TASK_BOARD_URL} target="_blank" rel="noreferrer" className="bg-[#FDB813] text-[#3E2723] rounded-2xl p-4 flex flex-col items-center gap-2 shadow-md shadow-amber-900/10 font-black uppercase text-[10px] text-center"><CheckSquare2 size={22}/> LBA Task Board</a>
                    {[...(hasReg ? [['attendance', 'Attendance', ClipboardList], ['members', 'Registry', Users]] : []), ...(isOfficer ? [['payments', 'Payments', Banknote]] : []), ['events', "What's Brewing?", Calendar], ['announcements', 'Grind Report', Bell], ['handover', 'Handover & Year Cycle', BookOpen], ['home', 'My Dashboard', Home], ['manual', 'User Manual', BookOpen]].map(([id, label, Ic]) => (<button key={id} onClick={() => setView(id)} className="bg-white border border-amber-100 rounded-2xl p-4 flex flex-col items-center gap-2 shadow-md shadow-amber-900/10 hover:bg-amber-50"><Ic size={22} className="text-amber-700"/><span className="text-[10px] font-black uppercase text-[#3E2723] text-center">{label}</span></button>))}
                  </div>
                </section>
              </div>); })()}
            {view === 'guide' && isExecomm && (() => {
              const gEnd = profile.guideEnd ? new Date(profile.guideEnd + 'T00:00:00') : null; const daysLeft = gEnd ? Math.ceil((gEnd - new Date()) / 86400000) : null; const gDone = daysLeft !== null && daysLeft <= 0;
              return (
              <div className="space-y-6 animate-fadeIn max-w-3xl mx-auto">
                <div className="rounded-[32px] bg-[#3E2723] text-[#FDB813] p-8 shadow-2xl border-4 border-[#FDB813] text-center">
                  <Briefcase size={40} className="mx-auto mb-3" />
                  <h2 className="font-serif text-3xl font-black uppercase">Execomm Guide Desk</h2>
                  <p className="text-amber-100/80 text-xs font-bold uppercase tracking-widest mt-2">Honorary position for former officers</p>
                </div>
                <div className="bg-white rounded-3xl border-2 border-amber-100 p-6 space-y-3 shadow-md shadow-amber-900/10">
                  <p className="text-sm font-bold leading-relaxed">{gDone ? 'Thank you for guiding the officer who took over your position. Your guide year is complete. Execomm remains an honor on your record. It is not an alumni membership, and it has no fees.' : 'You finished your term as an officer. As Execomm, you are the guide of the officer who now holds your position, for one year. Execomm is an honor. It is not an alumni membership, and it has no fees.'}{!profile.guideEnd && ' An officer will set your guide dates. If your service ended before the Hub started, they can record it for you.'}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-amber-50 rounded-2xl p-4"><p className="text-[10px] font-black uppercase text-gray-400">Position you guide</p><p className="font-black text-lg">{profile.guideFor || profile.specificTitle || 'Not set yet'}</p></div>
                    <div className="bg-amber-50 rounded-2xl p-4"><p className="text-[10px] font-black uppercase text-gray-400">Guide year started</p><p className="font-black text-lg">{profile.guideStart || 'Not set yet'}</p></div>
                    <div className="bg-amber-50 rounded-2xl p-4"><p className="text-[10px] font-black uppercase text-gray-400">Guide year ends</p><p className="font-black text-lg">{profile.guideEnd || 'Not set yet'}</p>{daysLeft !== null && (<p className="text-[10px] font-bold text-amber-700 mt-1">{daysLeft > 0 ? daysLeft + ' days left' : 'Guide year completed'}</p>)}</div>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border-2 border-amber-100 p-6 shadow-md shadow-amber-900/10">
                  <h3 className="font-black uppercase text-sm mb-2">{gDone ? 'What a guide did' : 'What a guide does'}</h3>
                  <ul className="list-disc pl-5 text-sm font-semibold space-y-1"><li>Walk the new officer through the duties, files and contacts of the position.</li><li>Share lessons from your own term and help with the handover.</li><li>Be available for advice during events and projects, without taking over the role.</li></ul>
                </div>
              </div>);
            })()}
            {(view === 'alumni_home' || (view === 'home' && isAlumniPortal)) && (
              <div className="space-y-8 animate-fadeIn max-w-3xl mx-auto">
                {isBirthday && (<BirthdayBanner name={profile.nickname || String(profile.name || '').split(' ')[0]} />)}
                <div className="rounded-[32px] bg-[#3E2723] text-[#FDB813] p-8 shadow-2xl border-4 border-[#FDB813] text-center">
                  <GraduationCap size={40} className="mx-auto mb-3" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-200/70">LBA Alumni</p>
                  <h2 className="font-serif text-3xl font-black uppercase mt-1">Welcome back, {String(profile.firstName || profile.name || '').split(' ')[0]}!</h2>
                  <p className="text-xs font-bold uppercase text-amber-200/80 mt-2">{profile.alumniTier || (String(profile.positionCategory).toUpperCase() === 'EXECOMM' ? 'Executive Board' : 'General Alumni Member')} · {profile.memberId}</p>
                </div>
                <button onClick={() => setView('alumni_support')} className="w-full text-left bg-white border-2 border-[#FDB813] rounded-3xl p-6 shadow-md shadow-amber-900/10 hover:bg-amber-50 flex items-center gap-4"><Heart size={30} className="text-amber-700 shrink-0" /><span><span className="block font-serif font-black uppercase text-[#3E2723]">Support an Event</span><span className="block text-xs text-gray-600 font-bold mt-1">See the events and projects that need help and choose how you would like to give back.</span></span></button>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[['alumni_board', 'Alumni Board', MessageSquare], ['alumni_dir', 'Alumni Directory', Users], ['announcements', 'Grind Report', Bell], ['events', "What's Brewing?", Calendar], ['members_corner', "Member's Corner", MessageSquare], ['manual', 'User Manual', BookOpen]].map(([id, label, Ic]) => (<button key={id} onClick={() => setView(id)} className="bg-white border border-amber-100 rounded-2xl p-4 flex flex-col items-center gap-2 shadow-md shadow-amber-900/10 hover:bg-amber-50"><Ic size={22} className="text-amber-700" /><span className="text-[10px] font-black uppercase text-[#3E2723] text-center">{label}</span></button>))}
                </div>
                {alumniPosts.length > 0 && (<div className="space-y-2"><p className="text-[10px] font-black uppercase text-amber-700">Latest on the Alumni Board</p>{[...alumniPosts].sort((x, y) => postTime(y) - postTime(x)).slice(0, 2).map(x => (<button key={x.id} onClick={() => setView('alumni_board')} className="w-full text-left bg-white rounded-2xl border border-amber-100 p-4 shadow-md shadow-amber-900/10"><p className="font-black uppercase text-sm text-[#3E2723]">{x.title}</p><p className="text-[10px] font-bold uppercase text-gray-500">{[x.when, x.where].filter(Boolean).join(' · ')} · by {x.name}</p></button>))}</div>)}
              </div>
            )}
            {view === 'alumni_board' && (isAlumniPortal || isOfficer) && (() => {
              const list = [...alumniPosts].sort((x, y) => postTime(y) - postTime(x)); const inp = "w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold";
              return (
              <div className="space-y-6 animate-fadeIn max-w-3xl mx-auto">
                <div><h2 className="font-serif text-3xl font-black uppercase text-[#3E2723]">Alumni Board</h2><p className="text-xs font-bold uppercase text-amber-700/80">Invitations from alumni, for alumni. Members cannot see this page.</p></div>
                {isAlumniPortal && (<form onSubmit={handlePostAlumni} className="bg-white rounded-3xl border-2 border-[#FDB813] p-6 space-y-3 shadow-lg">
                  <h3 className="font-black uppercase text-sm text-[#3E2723]">Invite fellow alumni</h3>
                  <input className={inp} placeholder="Title (e.g. Alumni coffee night)" value={apForm.title} onChange={(e) => setApForm({ ...apForm, title: e.target.value })} />
                  <div className="grid md:grid-cols-2 gap-3"><input className={inp} placeholder="When (e.g. Jan 18, 6 PM)" value={apForm.when} onChange={(e) => setApForm({ ...apForm, when: e.target.value })} /><input className={inp} placeholder="Where" value={apForm.where} onChange={(e) => setApForm({ ...apForm, where: e.target.value })} /></div>
                  <textarea rows={3} className={inp} placeholder="Details of your invitation, and how to reach you" value={apForm.body} onChange={(e) => setApForm({ ...apForm, body: e.target.value })} />
                  <button disabled={apBusy} className="px-6 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase disabled:opacity-40">{apBusy ? 'Posting...' : 'Post invitation'}</button>
                </form>)}
                {list.length === 0 && <p className="text-sm text-gray-400 font-bold">No invitations yet.</p>}
                <div className="space-y-3">{list.map(x => { const going = x.going || []; const me = going.some(g => g.memberId === profile.memberId); return (
                  <div key={x.id} className="bg-white rounded-2xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-2">
                    <div className="flex flex-wrap justify-between gap-2"><div><p className="font-black uppercase text-[#3E2723]">{x.title}</p><p className="text-[10px] font-bold uppercase text-gray-500">{[x.when, x.where].filter(Boolean).join(' · ')}</p></div>{(isOfficer || x.memberId === profile.memberId) && <button onClick={() => handleDeleteAlumniPost(x)} className="text-red-500 h-fit" title="Remove"><Trash2 size={14} /></button>}</div>
                    <p className="text-sm text-gray-700 whitespace-pre-line">{x.body}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[10px] font-bold uppercase text-gray-400">Posted by {x.name}{x.tier ? ' · ' + x.tier : ''}</p>{isAlumniPortal && <button onClick={() => handleGoingAlumni(x)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase ${me ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-[#3E2723]'}`}>{me ? "I'm going ✓" : "I'm interested"}</button>}</div>
                    {going.length > 0 && <p className="text-[10px] font-bold text-gray-500">Going: {going.map(g => g.name).join(', ')}</p>}
                  </div>); })}</div>
              </div>); })()}
            {view === 'alumni_dir' && (
              <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
                <div><h2 className="font-serif text-3xl font-black uppercase text-[#3E2723]">Alumni Directory</h2><p className="text-xs font-bold uppercase text-amber-700/80">{alumniList.length} alumni &amp; executive board</p></div>
                    <div className="flex justify-end"><button onClick={() => runReport('alumni')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>
                <div className="relative"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" /><input value={alumniSearch} onChange={(e) => setAlumniSearch(e.target.value)} placeholder="Search name, program or workplace" className="w-full pl-11 pr-4 py-3 rounded-2xl border border-amber-200 bg-white text-sm font-bold outline-none" /></div>
                <div className="grid md:grid-cols-2 gap-3">{alumniList.filter(m => { const q = alumniSearch.trim().toLowerCase(); return !q || [m.name, m.program, m.currentWork, m.currentRole, m.currentCompany, m.headline, m.tier, m.business && m.business.name].some(v => String(v || '').toLowerCase().includes(q)); }).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''))).map(m => (
                  <button key={m.memberId || m.id} onClick={() => setCardOpen(m)} className="text-left bg-white border border-amber-100 rounded-2xl p-4 shadow-md shadow-amber-900/10 hover:bg-amber-50"><div className="flex justify-between gap-2"><p className="font-black uppercase text-sm text-[#3E2723]">{m.name}</p>{isOfficer && <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full h-fit ${ENG_CLASS[engagementOf(m)]}`}>{engagementOf(m)}</span>}</div><p className="text-[10px] font-black uppercase text-amber-700">{m.tier || m.kind}</p>{m.headline && <p className="text-xs text-gray-700 mt-1 font-bold">{m.headline}</p>}<p className="text-xs text-gray-600 mt-1">{m.program || '—'}{m.gradYear ? ' · Class of ' + m.gradYear : ''}</p>{(m.currentRole || m.currentWork) && <p className="text-xs text-gray-500 mt-1">{[m.currentRole, m.currentCompany || m.currentWork].filter(Boolean).join(' @ ')}</p>}<p className="text-[9px] font-black uppercase text-amber-700 mt-2">View card</p></button>))}
                  {alumniList.length === 0 && <p className="text-sm text-gray-400 font-bold">No alumni listed yet.</p>}</div>
              </div>
            )}
            {view === 'alumni_admin' && isOfficer && (
              <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
                <div><h2 className="font-serif text-3xl font-black uppercase text-[#3E2723]">Alumni Desk</h2><p className="text-xs font-bold uppercase text-amber-700/80">Approve applications and manage alumni</p></div>
                <div className="bg-white rounded-3xl border border-amber-100 p-6 shadow-md shadow-amber-900/10 space-y-3">
                  <h3 className="font-black uppercase text-sm text-[#3E2723]">Pending applications ({alumniPending.length})</h3>
                  {alumniPending.length === 0 && <p className="text-xs text-gray-400 font-bold">No applications waiting.</p>}
                  {alumniPending.map(m => (<div key={m.memberId || m.id} className="border border-amber-200 rounded-2xl p-4 space-y-2"><div className="flex flex-wrap justify-between gap-2"><div><p className="font-black uppercase text-sm">{m.name}</p><p className="text-[10px] font-bold text-gray-500 uppercase">{m.memberId} · Student ID {m.studentId}</p></div><div className="flex gap-2"><button onClick={() => handleAlumniDecision(m, true)} className="px-4 py-2 rounded-xl bg-green-600 text-white text-[10px] font-black uppercase">Approve</button><button onClick={() => handleAlumniDecision(m, false)} className="px-4 py-2 rounded-xl bg-red-100 text-red-700 text-[10px] font-black uppercase">Decline</button></div></div><p className="text-xs text-gray-600">{m.program} · Graduated {m.gradYear} · {m.semestersAsMember} semesters as LBA member · Good standing confirmed{m.currentWork ? ' · Works at ' + m.currentWork : ''}</p><p className="text-[10px] text-gray-400">{m.email} · Please check this against your old membership records before approving.</p></div>))}
                </div>
                <div className="bg-white rounded-3xl border border-amber-100 p-6 shadow-md shadow-amber-900/10 space-y-3">
                  <div className="flex flex-wrap justify-between items-center gap-2"><h3 className="font-black uppercase text-sm text-[#3E2723]">Alumni tiers</h3><button onClick={handleSyncAlumniDir} className="text-[10px] font-black uppercase text-amber-700 underline">Sync directory from registry</button></div>
                  {alumniList.filter(m => String(m.positionCategory).toUpperCase() === 'ALUMNI').length === 0 && <p className="text-xs text-gray-400 font-bold">No approved alumni yet.</p>}
                  {alumniList.filter(m => String(m.positionCategory).toUpperCase() === 'ALUMNI').map(m => (<div key={m.memberId || m.id} className="flex items-center justify-between gap-3 text-xs"><span className="font-bold uppercase">{m.name}</span><select value={m.alumniTier || ALUMNI_TIERS[0]} onChange={(e) => handleAlumniTier(m, e.target.value)} className="p-2 border border-amber-200 rounded-xl text-[10px] font-black uppercase">{ALUMNI_TIERS.map(t => <option key={t} value={t}>{t}</option>)}</select></div>))}
                </div>
                <div className="bg-white rounded-3xl border border-amber-100 p-6 shadow-md shadow-amber-900/10 space-y-3">
                  <h3 className="font-black uppercase text-sm text-[#3E2723]">Alumni engagement</h3>
                  <p className="text-[11px] text-gray-500 font-bold">Based on their last login: Active (within 12 months), Dormant (12 to 24 months), Inactive (over 24 months). Inactive alumni can be archived (hidden from the directory) and come back by logging in again.</p>
                  <div className="flex flex-wrap gap-2">{['all', 'Active', 'New', 'Dormant', 'Inactive'].map(f => (<button key={f} onClick={() => setEngFilter(f)} className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${engFilter === f ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-amber-50 text-amber-800'}`}>{f === 'all' ? 'All' : f} ({f === 'all' ? alumniDir.length : alumniDir.filter(m => engagementOf(m) === f).length})</button>))}</div>
                  <div className="divide-y divide-amber-50">{alumniDir.filter(m => engFilter === 'all' || engagementOf(m) === engFilter).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''))).map(m => (<div key={m.id} className="flex items-center justify-between gap-2 py-2 text-xs"><div className="min-w-0"><span className="font-bold uppercase">{m.name}</span>{m.hidden && <span className="ml-2 text-[9px] font-black uppercase text-gray-400">archived</span>}<p className="text-[10px] text-gray-400">{m.lastSeen ? 'Last login ' + new Date(m.lastSeen).toLocaleDateString() : 'Has not logged in yet'}</p></div><div className="flex items-center gap-2"><span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${ENG_CLASS[engagementOf(m)]}`}>{engagementOf(m)}</span><button onClick={() => handleToggleArchive(m)} className="text-[10px] font-black uppercase text-amber-700 underline">{m.hidden ? 'Restore' : 'Archive'}</button></div></div>))}{alumniDir.length === 0 && <p className="text-xs text-gray-400 font-bold py-2">No alumni in the directory yet.</p>}</div>
                  <button onClick={() => { const ids = alumniDir.filter(m => ['Dormant', 'Inactive'].includes(engagementOf(m))).map(m => m.id); const mails = (members || []).filter(m => m && ids.includes(m.memberId || m.id) && m.email).map(m => m.email); if (!mails.length) return alert('No dormant or inactive alumni emails found.'); navigator.clipboard.writeText(mails.join(', ')).then(() => alert(mails.length + ' email addresses copied. Paste them into the BCC field of a check-in message.')).catch(() => prompt('Copy these emails:', mails.join(', '))); }} className="px-4 py-2 rounded-xl bg-amber-100 text-[#3E2723] text-[10px] font-black uppercase">Copy emails of dormant &amp; inactive alumni</button>
                </div>
              </div>
            )}
            {view === 'handover' && isCommitteePlus && (() => {
              const inp = "w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold"; const notes = [...hoNotes].sort((a, b) => String(a.position).localeCompare(String(b.position)));
              const fields = [['duties', 'Duties of the position', 'What this role does week to week'], ['files', 'Files, folders and links', 'Drive folders, forms, templates, task board'], ['recurring', 'Recurring deadlines', 'What must be done each semester or month'], ['ongoing', 'Ongoing work and open items', 'What your successor must continue'], ['lessons', 'Lessons learned', 'What worked, what to avoid'], ['contacts', 'Key contacts', 'Adviser, SAO, suppliers, partners (no passwords)']];
              const total = YEAR_CYCLE.reduce((a, g) => a + g.items.length, 0); const done = YEAR_CYCLE.reduce((a, g) => a + g.items.filter((_, i) => cycleDone[g.id + i]).length, 0);
              return (
              <div className="space-y-6 animate-fadeIn max-w-3xl mx-auto">
                <div><h2 className="font-serif text-3xl font-black uppercase text-[#3E2723]">Handover & Year Cycle</h2><p className="text-xs font-bold uppercase text-amber-700/80">Everything the next team needs to hit the ground running</p></div>
                    <div className="flex justify-end"><button onClick={() => runReport('handover')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>
                <div className="flex gap-2">{[['notes', 'Handover notes'], ['cycle', 'Year cycle checklist']].map(([k, l]) => (<button key={k} onClick={() => setHoTab(k)} className={`px-4 py-2 rounded-full text-[10px] font-black uppercase ${hoTab === k ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-white border border-amber-200 text-[#3E2723]'}`}>{l}</button>))}</div>
                {hoTab === 'notes' && (<div className="space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-[11px] font-bold text-amber-900">One page per position. Write it while you hold the role, so your successor and the Execomm guide can pick up where you left off. Never write passwords here. Only officers and committee members can read these notes.</div>
                  {!hoForm && <button onClick={() => setHoForm({ position: profile.specificTitle || '', duties: '', files: '', recurring: '', ongoing: '', lessons: '', contacts: '' })} className="px-5 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">+ Write or update a position's notes</button>}
                  {hoForm && (<form onSubmit={handleSaveHandover} className="bg-white rounded-3xl border-2 border-[#FDB813] p-6 space-y-3 shadow-lg">
                    <div><label className="text-[10px] font-bold text-gray-400 uppercase">Position</label><input list="ho-positions" className={inp} value={hoForm.position} onChange={(e) => { const v = e.target.value; const ex = hoNotes.find(n => n.id === slugOf(v)); setHoForm(ex && !hoForm.touched ? { ...ex, touched: true } : { ...hoForm, position: v }); }} placeholder="Choose or type a position" /><datalist id="ho-positions">{[...EXEC_POSITIONS, 'Committee Head', 'Committee Member'].map(x => <option key={x} value={x} />)}</datalist></div>
                    {fields.map(([k, l, ph]) => (<div key={k}><label className="text-[10px] font-bold text-gray-400 uppercase">{l}</label><textarea rows={3} className={inp} placeholder={ph} value={hoForm[k] || ''} onChange={(e) => setHoForm({ ...hoForm, [k]: e.target.value })} /></div>))}
                    <div className="flex gap-2"><button disabled={hoBusy} className="px-6 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase disabled:opacity-40">{hoBusy ? 'Saving...' : 'Save notes'}</button><button type="button" onClick={() => setHoForm(null)} className="px-6 py-3 rounded-2xl bg-gray-100 text-[10px] font-black uppercase text-gray-600">Cancel</button></div>
                  </form>)}
                  {notes.length === 0 && !hoForm && <p className="text-sm text-gray-400 font-bold">No handover notes yet. Be the first to write one.</p>}
                  {notes.map(n => (<details key={n.id} className="bg-white rounded-2xl border border-amber-100 shadow-md shadow-amber-900/10 group">
                    <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-5 py-4"><span><span className="font-serif font-black uppercase text-[#3E2723]">{n.position}</span><span className="block text-[10px] font-bold uppercase text-gray-400">Last updated by {n.updatedBy || 'unknown'}{n.updatedAt && n.updatedAt.toDate ? ' · ' + n.updatedAt.toDate().toLocaleDateString('en-CA') : ''}</span></span><ChevronDown size={16} className="text-amber-700 group-open:rotate-180 transition-transform" /></summary>
                    <div className="px-5 pb-5 space-y-3">{fields.map(([k, l]) => n[k] ? (<div key={k}><p className="text-[10px] font-black uppercase text-amber-700">{l}</p><p className="text-sm text-gray-700 whitespace-pre-line">{n[k]}</p></div>) : null)}
                      <div className="flex gap-3 pt-1"><button onClick={() => { setHoForm({ ...n, touched: true }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-[10px] font-black uppercase text-[#3E2723] underline">Edit</button>{isOfficer && <button onClick={() => handleDeleteHandover(n)} className="text-[10px] font-black uppercase text-red-600">Delete</button>}</div></div>
                  </details>))}
                </div>)}
                {hoTab === 'cycle' && (<div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-amber-100 p-4 shadow-md shadow-amber-900/10"><p className="text-[10px] font-black uppercase text-amber-700">Your progress (saved on this device)</p><div className="h-2 rounded-full bg-gray-100 mt-2 overflow-hidden"><div className="h-full bg-green-500" style={{ width: Math.round(done / total * 100) + '%' }} /></div><p className="text-[10px] font-bold text-gray-500 mt-1">{done} of {total} done</p></div>
                  {YEAR_CYCLE.map((g, gi) => (<details key={g.id} open={gi === 0} className="bg-white rounded-2xl border border-amber-100 shadow-md shadow-amber-900/10 group"><summary className="cursor-pointer list-none flex items-center justify-between px-5 py-4"><span className="font-serif font-black uppercase text-[#3E2723]">{g.title}</span><ChevronDown size={16} className="text-amber-700 group-open:rotate-180 transition-transform" /></summary><div className="px-5 pb-5 space-y-2">{g.items.map((it, i) => (<label key={i} className="flex gap-3 text-sm text-gray-700 cursor-pointer"><input type="checkbox" className="mt-1" checked={!!cycleDone[g.id + i]} onChange={() => toggleCycle(g.id + i)} /><span className={cycleDone[g.id + i] ? 'line-through text-gray-400' : ''}>{it}</span></label>))}</div></details>))}
                </div>)}
              </div>); })()}
            {view === 'ops_plans' && isOfficer && (() => {
              const toggle = (key, v) => setPlanForm(f => ({ ...f, [key]: f[key].includes(v) ? f[key].filter(x => x !== v) : [...f[key], v] }));
              const inp = "w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold"; const lab = "text-[10px] font-bold text-gray-400 uppercase ml-1";
              const stat = { published: 'bg-green-100 text-green-700', draft: 'bg-gray-100 text-gray-600', closed: 'bg-red-100 text-red-700' };
              const pst = { offered: 'bg-blue-100 text-blue-700', accepted: 'bg-green-100 text-green-700', declined: 'bg-red-100 text-red-700', fulfilled: 'bg-purple-100 text-purple-700', withdrawn: 'bg-gray-100 text-gray-500' };
              const sorted = [...opsPlans].sort((a, b) => String(a.targetDate || '').localeCompare(String(b.targetDate || '')));
              return (
              <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
                {receiptsDue > 0 && <div className="bg-red-50 border-l-4 border-red-500 rounded-r-xl p-4 text-xs font-bold text-red-800">{receiptsDue} pledge(s) were received but have no acknowledgement receipt yet. Open the plan and tap Issue receipt.</div>}
                <div className="flex flex-wrap justify-between items-center gap-3"><div><h2 className="font-serif text-3xl font-black uppercase text-[#3E2723]">Operations Plan</h2><p className="text-xs font-bold uppercase text-amber-700/80">Events and projects alumni can pledge support to</p></div><button onClick={() => { setPlanEditing(null); setPlanForm(EMPTY_PLAN); setShowPlanForm(v => !v); }} className="px-5 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">{showPlanForm && !planEditing ? 'Close form' : '+ New event / project'}</button></div>
                    <div className="flex justify-end"><button onClick={() => runReport('pledges')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>
                {showPlanForm && (
                  <form onSubmit={handleSavePlan} className="bg-white rounded-3xl border-2 border-amber-100 p-6 space-y-4 shadow-md shadow-amber-900/10">
                    <h3 className="font-black uppercase text-sm text-[#3E2723]">{planEditing ? 'Edit plan' : 'New plan'}</h3>
                    <div><label className={lab}>Name of event / project *</label><input required className={inp} value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} /></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3"><div><label className={lab}>Target date *</label><input required type="date" className={inp} value={planForm.targetDate} onChange={(e) => setPlanForm({ ...planForm, targetDate: e.target.value })} /></div><div><label className={lab}>Venue *</label><input required className={inp} value={planForm.venue} onChange={(e) => setPlanForm({ ...planForm, venue: e.target.value })} /></div><div><label className={lab}>Event type *</label><select required className={inp} value={planForm.eventType} onChange={(e) => setPlanForm({ ...planForm, eventType: e.target.value })}><option value="">Choose...</option>{OPS_EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div></div>
                    <div><label className={lab}>Description</label><textarea rows={3} className={inp} value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} /></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3"><div><label className={lab}>Budget proposal (PHP)</label><input type="number" min="0" className={inp} value={planForm.budget} onChange={(e) => setPlanForm({ ...planForm, budget: e.target.value })} /></div><div><label className={lab}>Target audience / participants</label><input className={inp} placeholder="e.g. CITHM students" value={planForm.audience} onChange={(e) => setPlanForm({ ...planForm, audience: e.target.value })} /></div><div><label className={lab}>Expected number</label><input type="number" min="0" className={inp} value={planForm.participants} onChange={(e) => setPlanForm({ ...planForm, participants: e.target.value })} /></div></div>
                    <div><label className={lab}>UN Sustainable Development Goals</label><div className="flex flex-wrap gap-2 mt-1">{UN_SDGS.map(g => (<button type="button" key={g} onClick={() => toggle('sdgs', g)} className={`px-3 py-1 rounded-full text-[10px] font-bold ${planForm.sdgs.includes(g) ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-amber-50 text-amber-900'}`}>{g}</button>))}</div></div>
                    <div><label className={lab}>Support wanted from alumni / sponsors</label><div className="grid md:grid-cols-2 gap-2 mt-1">{GIVE_WAYS.map(w => (<label key={w.id} className="flex items-start gap-2 text-xs font-bold text-gray-700 bg-amber-50 rounded-xl p-3"><input type="checkbox" className="mt-0.5" checked={planForm.supportWanted.includes(w.id)} onChange={() => toggle('supportWanted', w.id)} /><span>{w.label}<span className="block text-[10px] font-normal text-gray-500">{w.hint}</span></span></label>))}</div></div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3"><div><label className={lab}>Judges needed</label><input type="number" min="0" className={inp} value={planForm.judges} onChange={(e) => setPlanForm({ ...planForm, judges: e.target.value })} /></div><div><label className={lab}>Mentors / coaches needed</label><input type="number" min="0" className={inp} value={planForm.mentors} onChange={(e) => setPlanForm({ ...planForm, mentors: e.target.value })} /></div><div className="flex items-end"><label className="flex items-center gap-2 text-xs font-bold text-gray-700 pb-3"><input type="checkbox" checked={planForm.host} onChange={(e) => setPlanForm({ ...planForm, host: e.target.checked })} /> Needs a host / emcee</label></div><div><label className={lab}>Equipment needed</label><input className={inp} placeholder="e.g. 2 grinders, espresso machine" value={planForm.equipment} onChange={(e) => setPlanForm({ ...planForm, equipment: e.target.value })} /></div></div>
                    <div className="flex flex-wrap items-center gap-3"><label className={lab}>Visibility</label><select className="p-2 rounded-xl border border-gray-200 text-xs font-bold" value={planForm.status} onChange={(e) => setPlanForm({ ...planForm, status: e.target.value })}><option value="published">Published (alumni can see and pledge)</option><option value="draft">Draft (officers only)</option><option value="closed">Closed (no more pledges)</option></select></div>
                    <div className="flex gap-2"><button disabled={planBusy} className="px-6 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase disabled:opacity-40">{planBusy ? 'Saving...' : 'Save plan'}</button><button type="button" onClick={() => { setShowPlanForm(false); setPlanEditing(null); setPlanForm(EMPTY_PLAN); }} className="px-6 py-3 rounded-2xl bg-gray-100 text-gray-600 text-[10px] font-black uppercase">Cancel</button></div>
                  </form>)}
                <div className="space-y-3">{sorted.length === 0 && <p className="text-sm text-gray-400 font-bold">No plans yet. Add the first event or project above.</p>}{sorted.map(pl => { const pp = pledges.filter(x => x.planId === pl.id && x.status !== 'withdrawn'); const fundsTotal = pp.filter(x => x.way === 'funds' && ['offered', 'accepted', 'fulfilled'].includes(x.status)).reduce((a, x) => a + Number(x.amount || 0), 0); const gotTotal = pp.filter(x => x.receipt && x.way === 'funds').reduce((a, x) => a + Number(x.receipt.amount || 0), 0); const open = planOpen === pl.id; return (
                  <div key={pl.id} className="bg-white rounded-2xl border border-amber-100 shadow-md shadow-amber-900/10">
                    <button onClick={() => setPlanOpen(open ? null : pl.id)} className="w-full text-left p-4 flex flex-wrap items-center justify-between gap-2"><div><p className="font-black uppercase text-sm text-[#3E2723]">{pl.name}</p><p className="text-[10px] font-bold text-gray-500 uppercase">{pl.targetDate} · {pl.venue} · {pl.eventType}</p></div><div className="flex items-center gap-2"><span className="text-[10px] font-black text-amber-700 uppercase">{pp.length} pledge(s){fundsTotal ? ' · pledged ' + peso(fundsTotal) : ''}{gotTotal ? ' · received ' + peso(gotTotal) : ''}</span><span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${stat[pl.status] || stat.draft}`}>{pl.status}</span><ChevronDown size={14} className={open ? 'rotate-180' : ''} /></div></button>
                    {open && (<div className="px-4 pb-4 space-y-3 border-t border-amber-50 pt-3 text-xs text-gray-700">
                      {pl.description && <p>{pl.description}</p>}
                      <p><b>Budget:</b> {peso(pl.budget)} · <b>Audience:</b> {pl.audience || '—'}{pl.participants ? ' (' + pl.participants + ')' : ''}</p>
                      <p><b>Needs:</b> {[pl.judges ? pl.judges + ' judge(s)' : '', pl.mentors ? pl.mentors + ' mentor(s)' : '', pl.host ? 'host' : '', pl.equipment ? 'equipment: ' + pl.equipment : ''].filter(Boolean).join(' · ') || 'none listed'}</p>
                      {(pl.sdgs || []).length > 0 && <p><b>SDGs:</b> {pl.sdgs.join(', ')}</p>}
                      <p><b>Support wanted:</b> {(pl.supportWanted || []).map(k => (GIVE_WAYS.find(w => w.id === k) || {}).label).filter(Boolean).join(', ') || '—'}</p>
                      <div className="flex flex-wrap gap-2"><button onClick={() => { setPlanEditing(pl.id); setPlanForm({ ...EMPTY_PLAN, ...pl, budget: pl.budget || '', participants: pl.participants || '' }); setShowPlanForm(true); window.scrollTo && window.scrollTo(0, 0); }} className="px-3 py-1 rounded-full bg-amber-100 text-[10px] font-black uppercase">Edit</button>{pl.status !== 'published' && <button onClick={() => handlePlanStatus(pl, 'published')} className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-[10px] font-black uppercase">Publish</button>}{pl.status === 'published' && <button onClick={() => handlePlanStatus(pl, 'closed')} className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase">Close pledges</button>}{pl.status === 'published' && <button onClick={() => handlePlanStatus(pl, 'draft')} className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-[10px] font-black uppercase">Unpublish</button>}<button onClick={() => handleDeletePlan(pl)} className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-black uppercase">Delete</button></div>
                      <div className="space-y-2"><p className="text-[10px] font-black uppercase text-amber-700">Alumni pledges</p>{pp.length === 0 && <p className="text-gray-400 font-bold">No pledges yet.</p>}{pp.map(x => (<div key={x.id} className="border border-amber-100 rounded-xl p-3 space-y-1"><div className="flex flex-wrap justify-between gap-2"><span className="font-black uppercase">{x.name}</span><span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${pst[x.status] || pst.offered}`}>{x.status}</span></div><p className="font-bold text-amber-800">{x.wayLabel}{x.way === 'funds' ? ' · ' + peso(x.amount) : ''}{x.way === 'inkind' ? ' · ' + x.item : ''}{x.way === 'mentorship' ? ' · ' + x.role : ''}{x.way === 'career' ? ' · ' + x.careerType : ''}</p>{x.details && <p>{x.details}</p>}{x.message && <p className="italic text-gray-500">"{x.message}"</p>}<div className="flex gap-2 pt-1">{x.status === 'offered' && <><button onClick={() => handlePledgeStatus(x, 'accepted')} className="px-3 py-1 rounded-full bg-green-600 text-white text-[10px] font-black uppercase">Accept</button><button onClick={() => handlePledgeStatus(x, 'declined')} className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase">Decline</button></>}{x.status === 'accepted' && (['funds', 'inkind'].includes(x.way) ? <button onClick={() => openReceipt(x)} className="px-3 py-1 rounded-full bg-purple-600 text-white text-[10px] font-black uppercase">Mark received + issue receipt</button> : <button onClick={() => handlePledgeStatus(x, 'fulfilled')} className="px-3 py-1 rounded-full bg-purple-600 text-white text-[10px] font-black uppercase">Mark fulfilled</button>)}{x.receipt && <button onClick={() => setArView(x.receipt)} className="px-3 py-1 rounded-full bg-amber-100 text-[#3E2723] text-[10px] font-black uppercase">View receipt {x.receipt.no}</button>}{!x.receipt && x.status === 'fulfilled' && <button onClick={() => handleUndoReceived(x)} className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-[10px] font-black uppercase">Undo: not received</button>}<button onClick={() => handleDeletePledge(x)} className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-black uppercase">Remove</button>{!x.receipt && x.status === 'fulfilled' && ['funds', 'inkind'].includes(x.way) && <><span className="text-[10px] font-black uppercase text-red-600">Receipt needed</span><button onClick={() => openReceipt(x)} className="px-3 py-1 rounded-full bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Issue receipt</button></>}</div></div>))}</div>
                    </div>)}
                  </div>); })}</div>
                {(() => { const orph = pledges.filter(x => x && x.status !== 'withdrawn' && !opsPlans.some(pl => pl.id === x.planId)); if (!orph.length) return null; return (<div className="bg-white rounded-2xl border-2 border-red-200 p-4 space-y-2 shadow-md shadow-amber-900/10"><p className="text-[10px] font-black uppercase text-red-700">Pledges for plans that no longer exist ({orph.length})</p>{orph.map(x => (<div key={x.id} className="border border-amber-100 rounded-xl p-3 text-xs space-y-1"><p className="font-black uppercase">{x.name} <span className="font-bold text-gray-500 normal-case">for "{x.planName}" · {x.status}</span></p><p className="font-bold text-amber-800">{x.wayLabel}{x.way === 'funds' ? ' · ' + peso(x.amount) : ''}{x.way === 'inkind' ? ' · ' + x.item : ''}{x.receipt ? ' · receipt ' + x.receipt.no : ''}</p><div className="flex gap-2">{x.receipt && <button onClick={() => setArView(x.receipt)} className="px-3 py-1 rounded-full bg-amber-100 text-[10px] font-black uppercase">View receipt</button>}<button onClick={() => handleDeletePledge(x)} className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-black uppercase">Remove</button></div></div>))}</div>); })()}
              </div>); })()}
            {view === 'alumni_support' && isAlumniPortal && (() => {
              const today = new Date().toISOString().slice(0, 10);
              const list = opsPlans.filter(x => x.status === 'published').sort((a, b) => String(a.targetDate || '').localeCompare(String(b.targetDate || '')));
              const upcoming = list.filter(x => String(x.targetDate || '') >= today); const past = list.filter(x => String(x.targetDate || '') < today);
              const mine = [...pledges].sort((a, b) => postTime(b) - postTime(a)); const pst = { offered: 'bg-blue-100 text-blue-700', accepted: 'bg-green-100 text-green-700', declined: 'bg-red-100 text-red-700', fulfilled: 'bg-purple-100 text-purple-700', withdrawn: 'bg-gray-100 text-gray-500' };
              const inp = "w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold";
              return (
              <div className="space-y-6 animate-fadeIn max-w-3xl mx-auto">
                <div><h2 className="font-serif text-3xl font-black uppercase text-[#3E2723]">Support an Event</h2><p className="text-xs font-bold uppercase text-amber-700/80">Pick an event or project and choose how you would like to help</p></div>
                {pledgeFor && (
                  <form onSubmit={handleSubmitPledge} className="bg-white rounded-3xl border-2 border-[#FDB813] p-6 space-y-4 shadow-lg">
                    <div className="flex justify-between gap-2"><div><p className="text-[10px] font-black uppercase text-amber-700">Pledge to</p><h3 className="font-black uppercase text-[#3E2723]">{pledgeFor.name}</h3></div><button type="button" onClick={() => { setPledgeFor(null); setPf(EMPTY_PLEDGE); }}><X size={18} /></button></div>
                    <div className="space-y-2">{GIVE_WAYS.map(w => (<label key={w.id} className={`flex items-start gap-3 rounded-xl p-3 border cursor-pointer ${pf.way === w.id ? 'border-[#3E2723] bg-amber-50' : 'border-gray-200'}`}><input type="radio" name="way" className="mt-1" checked={pf.way === w.id} onChange={() => setPf({ ...pf, way: w.id })} /><span className="text-xs font-bold text-[#3E2723]">{w.label}{(pledgeFor.supportWanted || []).includes(w.id) && <span className="ml-2 text-[9px] font-black uppercase text-green-700">needed</span>}<span className="block text-[10px] font-normal text-gray-500">{w.hint}</span></span></label>))}</div>
                    {pf.way === 'funds' && <div><label className="text-[10px] font-bold text-gray-400 uppercase">Amount (PHP)</label><input type="number" min="1" className={inp} value={pf.amount} onChange={(e) => setPf({ ...pf, amount: e.target.value })} /></div>}
                    {pf.way === 'inkind' && <div><label className="text-[10px] font-bold text-gray-400 uppercase">Equipment or product you can donate</label><input className={inp} placeholder="e.g. 5 kg medium roast beans, 1 hand grinder" value={pf.item} onChange={(e) => setPf({ ...pf, item: e.target.value })} /></div>}
                    {pf.way === 'mentorship' && <div><label className="text-[10px] font-bold text-gray-400 uppercase">I can serve as</label><select className={inp} value={pf.role} onChange={(e) => setPf({ ...pf, role: e.target.value })}>{['Judge', 'Coach', 'Guest speaker / trainer', 'Panel evaluator', 'Other'].map(r => <option key={r}>{r}</option>)}</select></div>}
                    {pf.way === 'career' && <div><label className="text-[10px] font-bold text-gray-400 uppercase">Type of career support</label><select className={inp} value={pf.careerType} onChange={(e) => setPf({ ...pf, careerType: e.target.value })}>{['Internship / OJT', 'Part-time barista shifts', 'Entry-level job referral', 'Study visit / workplace tour', 'Career talk or mentoring'].map(r => <option key={r}>{r}</option>)}</select></div>}
                    {pf.way && <div><label className="text-[10px] font-bold text-gray-400 uppercase">{pf.way === 'funds' ? 'Notes (optional)' : 'Write in detail what you can offer'}</label><textarea rows={3} className={inp} value={pf.details} onChange={(e) => setPf({ ...pf, details: e.target.value })} /></div>}
                    <div><label className="text-[10px] font-bold text-gray-400 uppercase">Message to the officers (optional)</label><input className={inp} placeholder="Your availability, preferred contact, etc." value={pf.message} onChange={(e) => setPf({ ...pf, message: e.target.value })} /></div>
                    <button disabled={pledgeBusy} className="w-full py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase disabled:opacity-40">{pledgeBusy ? 'Sending...' : 'Send my pledge'}</button>
                  </form>)}
                {upcoming.length === 0 && <p className="text-sm text-gray-400 font-bold">No upcoming events or projects are open for support yet. Check back soon.</p>}
                <div className="space-y-3">{upcoming.map(pl => (
                  <div key={pl.id} className="bg-white rounded-2xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-2">
                    <div className="flex flex-wrap justify-between gap-2"><div><p className="font-black uppercase text-[#3E2723]">{pl.name}</p><p className="text-[10px] font-bold uppercase text-gray-500">{pl.targetDate} · {pl.venue}</p></div><span className="text-[10px] font-black uppercase text-amber-700 h-fit">{pl.eventType}</span></div>
                    {pl.description && <p className="text-sm text-gray-700">{pl.description}</p>}
                    <p className="text-xs text-gray-600"><b>Audience:</b> {pl.audience || '—'}{pl.participants ? ' · ' + pl.participants + ' expected' : ''} · <b>Budget:</b> {peso(pl.budget)}</p>
                    <p className="text-xs text-gray-600"><b>Needs:</b> {[pl.judges ? pl.judges + ' judge(s)' : '', pl.mentors ? pl.mentors + ' mentor(s)/coach(es)' : '', pl.host ? 'a host' : '', pl.equipment ? 'equipment: ' + pl.equipment : ''].filter(Boolean).join(' · ') || 'see support options below'}</p>
                    {(pl.sdgs || []).length > 0 && <div className="flex flex-wrap gap-1">{pl.sdgs.map(g => <span key={g} className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[9px] font-black">SDG {g}</span>)}</div>}
                    {(pl.supportWanted || []).length > 0 && <div className="flex flex-wrap gap-1">{pl.supportWanted.map(k => <span key={k} className="px-2 py-0.5 rounded-full bg-green-50 text-green-800 text-[9px] font-black uppercase">{(GIVE_WAYS.find(w => w.id === k) || {}).label}</span>)}</div>}
                    <button onClick={() => { setPledgeFor(pl); setPf(EMPTY_PLEDGE); window.scrollTo && window.scrollTo(0, 0); }} className="mt-1 px-5 py-2 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Pledge support</button>
                  </div>))}</div>
                <div className="space-y-2"><h3 className="font-black uppercase text-xs text-amber-700 tracking-widest">My pledges</h3>{mine.length === 0 && <p className="text-xs text-gray-400 font-bold">You have not pledged yet.</p>}{mine.map(x => (<div key={x.id} className="bg-white border border-amber-100 rounded-xl p-3 text-xs space-y-1"><div className="flex flex-wrap justify-between gap-2"><span className="font-black uppercase">{x.planName}</span><span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${pst[x.status] || pst.offered}`}>{x.status}</span></div><p className="font-bold text-amber-800">{x.wayLabel}{x.way === 'funds' ? ' · ' + peso(x.amount) : ''}{x.way === 'inkind' ? ' · ' + x.item : ''}{x.way === 'mentorship' ? ' · ' + x.role : ''}{x.way === 'career' ? ' · ' + x.careerType : ''}</p>{x.details && <p className="text-gray-600">{x.details}</p>}{x.receipt && <button onClick={() => setArView(x.receipt)} className="text-[10px] font-black uppercase text-amber-700 underline mr-3">View receipt {x.receipt.no}</button>}{x.status === 'offered' && <button onClick={() => handleWithdrawPledge(x)} className="text-[10px] font-black uppercase text-red-600 underline">Withdraw</button>}</div>))}</div>
                {past.length > 0 && <p className="text-[10px] font-bold text-gray-400 uppercase">{past.length} past event(s) are no longer shown.</p>}
              </div>); })()}
            {view === 'feedback' && (() => {
                const cats = ['Suggestion', 'Bug / Problem', 'Compliment', 'Other']; const stat = { new: 'bg-red-100 text-red-700', reviewed: 'bg-blue-100 text-blue-700', planned: 'bg-purple-100 text-purple-700', done: 'bg-green-100 text-green-700' };
                const rated = feedbackList.filter(f => f.rating); const avg = rated.length ? (rated.reduce((a, f) => a + Number(f.rating), 0) / rated.length).toFixed(1) : '—';
                const shown = feedbackList.filter(f => fbFilter === 'all' || (f.status || 'new') === fbFilter);
                return (
                <div className="space-y-6 animate-fadeIn max-w-3xl mx-auto text-[#3E2723]">
                    <div className="text-center"><h3 className="font-serif text-4xl font-black uppercase">App Feedback</h3><p className="text-gray-500 font-bold text-xs uppercase">Tell us what to fix, add or keep.</p></div>
                    <div className="flex justify-end"><button onClick={() => runReport('feedback')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>
                    <form onSubmit={handleSubmitFeedback} className="bg-white p-6 md:p-8 rounded-[32px] border border-amber-100 space-y-4 shadow-md shadow-amber-900/10">
                        <div><p className="text-[10px] font-black uppercase text-gray-400 mb-2">How is the Hub for you?</p><div className="flex gap-1">{[1, 2, 3, 4, 5].map(n => (<button key={n} type="button" onClick={() => setFbForm({ ...fbForm, rating: n })} className={`text-4xl leading-none transition-transform hover:scale-110 ${n <= fbForm.rating ? 'text-[#FDB813]' : 'text-gray-200'}`} aria-label={`${n} star${n > 1 ? 's' : ''}`}>★</button>))}</div></div>
                        <div className="flex flex-wrap gap-2">{cats.map(c => (<button key={c} type="button" onClick={() => setFbForm({ ...fbForm, category: c })} className={`px-4 py-2 rounded-full text-[10px] font-black uppercase ${fbForm.category === c ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-amber-50 text-amber-900'}`}>{c}</button>))}</div>
                        <textarea required placeholder="What would make the Hub better? Tell us what you like, what is confusing, or what is broken." className="w-full p-4 border border-amber-200 rounded-2xl text-xs h-32 outline-none focus:border-amber-500" value={fbForm.message} onChange={e => setFbForm({ ...fbForm, message: e.target.value })} />
                        <label className="flex items-center gap-2 text-[11px] font-bold text-gray-500 cursor-pointer"><input type="checkbox" checked={fbForm.anonymous} onChange={e => setFbForm({ ...fbForm, anonymous: e.target.checked })} /> Hide my name from the list officers see</label>
                        <button type="submit" disabled={fbBusy} className="w-full bg-[#3E2723] text-[#FDB813] py-4 rounded-2xl font-black uppercase text-xs hover:bg-black disabled:opacity-50">{fbBusy ? 'Sending...' : 'Send Feedback'}</button>
                    </form>
                    {isOfficer && (<div className="grid grid-cols-3 gap-3">{[['Total', feedbackList.length], ['Average rating', avg + (rated.length ? ' ★' : '')], ['New', newFeedbackCount]].map(([l, v]) => (<div key={l} className="bg-white p-4 rounded-2xl border border-amber-100 text-center shadow-md shadow-amber-900/10"><p className="text-2xl font-black">{v}</p><p className="text-[9px] font-black uppercase text-gray-500">{l}</p></div>))}</div>)}
                    {isOfficer && (<div className="flex gap-2 flex-wrap">{[['all', 'All'], ['new', 'New'], ['reviewed', 'Reviewed'], ['planned', 'Planned'], ['done', 'Done']].map(([k, l]) => (<button key={k} onClick={() => setFbFilter(k)} className={`px-4 py-2 rounded-full text-[10px] font-black uppercase ${fbFilter === k ? 'bg-amber-500 text-white' : 'bg-white border border-amber-100 text-amber-900'}`}>{l}</button>))}</div>)}
                    <div className="space-y-3">
                        <p className="text-[10px] font-black uppercase text-gray-400">{isOfficer ? 'Member feedback' : 'Your feedback'}</p>
                        {shown.length === 0 && <div className="bg-white p-6 rounded-2xl border border-dashed border-gray-200 text-center text-xs text-gray-400 font-bold uppercase shadow-md shadow-amber-900/10">{isOfficer ? 'No feedback yet.' : 'You have not sent any feedback yet.'}</div>}
                        {shown.map(f => (<div key={f.id} className="bg-white p-5 rounded-2xl border border-amber-100 shadow-md shadow-amber-900/10">
                            <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[#FDB813] text-lg leading-none">{'★'.repeat(Number(f.rating) || 0)}<span className="text-gray-200">{'★'.repeat(5 - (Number(f.rating) || 0))}</span></p><p className="text-[9px] font-black uppercase text-gray-400 mt-1">{f.category}{isOfficer ? ' · ' + (f.anonymous ? 'Anonymous' : (f.name || f.memberId)) : ''}</p></div><span className={`text-[8px] font-black uppercase px-3 py-1 rounded-full ${stat[f.status || 'new']}`}>{f.status || 'new'}</span></div>
                            <p className="text-xs font-medium mt-3 whitespace-pre-wrap">{f.message}</p>
                            {isOfficer && (<div className="flex items-center gap-2 mt-4 flex-wrap"><select value={f.status || 'new'} onChange={e => handleFeedbackStatus(f, e.target.value)} className="p-2 border border-amber-200 rounded-lg text-[10px] font-black uppercase"><option value="new">New</option><option value="reviewed">Reviewed</option><option value="planned">Planned</option><option value="done">Done</option></select><button onClick={() => handleDeleteFeedback(f)} className="ml-auto text-[10px] font-black uppercase text-red-500 hover:underline">Delete</button></div>)}
                        </div>))}
                    </div>
                </div>); })()}

            {view === 'members_corner' && (
                <div className="space-y-6 animate-fadeIn max-w-2xl mx-auto">
                    <div className="text-center mb-8"><h3 className="font-serif text-4xl font-black uppercase text-[#3E2723]">Member's Corner</h3><p className="text-gray-500 font-bold text-xs uppercase">Your voice, your vote, your community.</p></div>
                    <div className="bg-[#3E2723] text-[#FDB813] p-6 rounded-[28px] flex flex-col sm:flex-row sm:items-center gap-4 justify-between"><div><p className="font-black uppercase text-sm flex items-center gap-2"><Smile size={18}/> Help us improve the Hub</p><p className="text-[11px] text-amber-100/80 font-bold mt-1">Rate the app and share ideas, bugs or compliments.</p></div><button onClick={() => setView('feedback')} className="bg-[#FDB813] text-[#3E2723] px-6 py-3 rounded-2xl font-black uppercase text-[10px] hover:bg-amber-400 self-start sm:self-auto">Give Feedback</button></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div className="flex justify-between items-center"><h4 className="font-black uppercase text-sm flex items-center gap-2 text-[#3E2723]"><BarChart2 size={18}/> Community Polls</h4>{isCommitteePlus && <button onClick={() => { setNewPoll({ question: '', options: ['', ''] }); setShowPollForm(true); }} className="bg-amber-100 text-amber-700 p-2 rounded-xl hover:bg-amber-200"><Plus size={16}/></button>}</div>
                            <div className="space-y-4">
                                {polls.length === 0 ? (<div className="p-6 bg-white rounded-3xl border border-dashed border-gray-200 text-center text-xs text-gray-400 shadow-md shadow-amber-900/10">No active polls.</div>) : (
                                    polls.map(poll => (
                                        <div key={poll.id} className="bg-white p-6 rounded-[32px] border border-amber-100 shadow-md shadow-amber-900/10 relative group">
                                            {isCommitteePlus && <button onClick={() => handleDeletePoll(poll.id)} className="absolute top-4 right-4 text-red-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity z-10"><Trash2 size={14}/></button>}
                                            <h5 className="font-bold text-sm text-[#3E2723] mb-4 pr-6">{poll.question}</h5>
                                            <div className="space-y-3">
                                                {poll.options && poll.options.map(opt => {
                                                    const totalVotes = poll.options.reduce((acc, o) => acc + (o.votes?.length || 0), 0);
                                                    const percent = totalVotes === 0 ? 0 : Math.round(((opt.votes?.length || 0) / totalVotes) * 100);
                                                    const hasVoted = opt.votes?.includes(profile.memberId);
                                                    return (
                                                        <div key={opt.id} onClick={() => handleVotePoll(poll.id, opt.id)} className={`relative overflow-hidden rounded-xl border-2 cursor-pointer transition-all ${hasVoted ? 'border-[#3E2723]' : 'border-gray-100 hover:border-amber-200'}`}>
                                                            <div className="absolute top-0 left-0 bottom-0 bg-amber-100 transition-all duration-500" style={{ width: `${percent}%` }}></div>
                                                            <div className="relative p-3 flex justify-between items-center z-10"><span className={`text-xs font-bold ${hasVoted ? 'text-[#3E2723]' : 'text-gray-600'}`}>{opt.text}</span><span className="text-[10px] font-black opacity-60">{percent}%</span></div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <p className="text-[9px] text-gray-400 text-right mt-3 uppercase font-bold">{poll.options?.reduce((acc,o)=>acc+(o.votes?.length||0),0)} Votes</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                        <div className="space-y-6">
                            <div className="flex justify-between items-center"><h4 className="font-black uppercase text-sm flex items-center gap-2 text-[#3E2723]"><MessageSquare size={18}/> Suggestion Box</h4></div>
                            <div className="bg-white p-6 rounded-[32px] border border-amber-100 shadow-md shadow-amber-900/10">
                                <form onSubmit={handlePostSuggestion}>
                                    <textarea className="w-full p-4 bg-gray-50 rounded-2xl border-none outline-none text-sm resize-none focus:ring-2 ring-amber-100" rows="3" placeholder="Drop your thoughts anonymously..." value={suggestionText} onChange={e => setSuggestionText(e.target.value)} />
                                    <div className="flex justify-end mt-4"><button type="submit" disabled={!suggestionText.trim()} className="bg-[#3E2723] text-white px-6 py-3 rounded-xl font-black uppercase text-xs flex items-center gap-2 hover:bg-black disabled:opacity-50"><Send size={14}/> Send</button></div>
                                </form>
                            </div>
                             <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                {suggestions.map(s => (
                                    <div key={s.id} className="bg-white p-4 rounded-2xl border border-gray-100 relative group shadow-md shadow-amber-900/10">
                                        {isCommitteePlus && <button onClick={() => handleDeleteSuggestion(s.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600"><Trash2 size={12}/></button>}
                                        <p className="text-gray-800 text-xs font-medium italic">"{s.text}"</p>
                                        <p className="text-[8px] font-bold text-gray-400 uppercase mt-2 text-right">{s.createdAt?.toDate ? formatDate(s.createdAt.toDate()) : "Just now"}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {view === 'series' && (
                <div className="space-y-8 animate-fadeIn">
                     <div className="flex justify-between items-end mb-4">
                         <div><h3 className="font-serif text-4xl font-black uppercase text-[#3E2723]">Barista Diaries</h3><p className="text-gray-500 font-bold text-xs uppercase">Life behind the bar & beyond</p></div>
                        {isCommitteePlus && (<button onClick={() => { setEditingSeriesId(null); setNewSeriesPost({ title: '', imageUrls: [''], caption: '' }); setShowSeriesForm(true); }} className="bg-[#3E2723] text-white px-6 py-3 rounded-xl font-black uppercase text-xs hover:bg-black flex items-center gap-2"><Plus size={16}/> New Post</button>)}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                         {seriesPosts.length === 0 ? (<div className="col-span-full py-20 text-center text-gray-400"><Smile size={48} className="mx-auto mb-4 opacity-50"/><p>No stories yet. Be the first to share!</p></div>) : (
                             seriesPosts.map(post => {
                                 const postImages = post.imageUrls && post.imageUrls.length > 0 ? post.imageUrls : (post.imageUrl ? [post.imageUrl] : []);
                                 const canEdit = isCommitteePlus || profile.memberId === post.authorId;
                                 return (
                                     <div key={post.id} className="bg-white rounded-[32px] overflow-hidden border border-amber-100 shadow-md shadow-amber-900/10 hover:shadow-lg transition-shadow group relative">
                                         {canEdit && (<div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={() => handleEditSeries(post)} className="p-2 bg-white/90 backdrop-blur rounded-full text-amber-600 hover:text-amber-800 shadow-md"><Pen size={14}/></button><button onClick={() => handleDeleteSeries(post.id)} className="p-2 bg-white/90 backdrop-blur rounded-full text-red-500 hover:text-red-700 shadow-md"><Trash2 size={14}/></button></div>)}
                                         <div className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar h-64 bg-gray-100">
                                             {postImages.map((imgUrl, idx) => (
                                                 <div key={idx} className="w-full flex-shrink-0 snap-center relative"><img src={getDirectLink(imgUrl)} alt={`${post.title} ${idx+1}`} className="w-full h-full object-cover" />{postImages.length > 1 && (<div className="absolute bottom-2 right-3 bg-black/50 text-white text-[9px] px-2 py-1 rounded-full font-bold tracking-widest backdrop-blur-sm">{idx + 1} / {postImages.length}</div>)}</div>
                                             ))}
                                         </div>
                                         <div className="p-6">
                                             <h4 className="font-black text-lg text-[#3E2723] mb-2 leading-tight">{post.title}</h4>
                                             <p className="text-xs text-gray-600 leading-relaxed mb-4 whitespace-pre-wrap">{post.caption}</p>
                                             <div className="flex justify-between items-center text-[9px] font-bold uppercase text-gray-400 border-t border-gray-100 pt-4"><span>By {post.author}</span><span>{post.createdAt?.toDate ? formatDate(post.createdAt.toDate()) : 'Recently'}</span></div>
                                         </div>
                                     </div>
                                 );
                             })
                         )}
                    </div>
                </div>
            )}

            {view === 'committee_hunt' && (
                <div className="space-y-8 animate-fadeIn">
                     <div className="bg-[#3E2723] text-white p-10 rounded-[48px] text-center relative overflow-hidden">
                        <div className="relative z-10"><h3 className="font-serif text-4xl font-black uppercase mb-4">Join the Team</h3><p className="text-amber-200/80 font-bold uppercase text-sm max-w-xl mx-auto">Apply for a committee or the executive board. Serve the student body, hone your leadership skills, and be part of the legacy.</p></div>
                        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                    </div>
                    {userApplications && userApplications.length > 0 && (
                        <div className="bg-white p-8 rounded-[32px] border-2 border-amber-200 shadow-md">
                            <h4 className="font-black uppercase text-sm mb-4 text-[#3E2723] flex items-center gap-2"><Briefcase size={18}/> Your Application Status</h4>
                            <div className="space-y-3">
                                {userApplications.map(app => {
                                    let statusBg = 'bg-yellow-50 border-yellow-200'; let statusText = <p className="text-yellow-700 font-black uppercase text-xs">Application Pending</p>;
                                    if (app.status === 'for_interview') { statusBg = 'bg-blue-50 border-blue-200 animate-pulse'; statusText = <><p className="text-blue-700 font-black uppercase text-xs">For Interview</p><p className="text-[10px] text-blue-600 mt-1">Please check your email.</p></>; } 
                                    else if (app.status === 'accepted') { statusBg = 'bg-green-50 border-green-300'; statusText = <><p className="text-green-700 font-black uppercase text-sm">🎉 CONGRATULATIONS!</p><p className="text-[10px] text-green-600 mt-1">Welcome to the team!</p></>; } 
                                    else if (app.status === 'denied') { statusBg = 'bg-gray-50 border-gray-200'; statusText = <><p className="text-gray-700 font-black uppercase text-xs">Application Closed</p><p className="text-[10px] text-gray-500 mt-1">Reach out to any officer for feedback.</p></>; }
                                    return (
                                        <div key={app.id} className={`flex flex-col sm:flex-row sm:justify-between sm:items-center p-5 rounded-2xl border-2 ${statusBg} gap-4`}>
                                            <div><p className="font-black text-[#3E2723] uppercase text-lg">{committeeTitle(app.committee)}</p><p className="text-xs text-gray-500 font-bold uppercase">{app.role}</p><p className="text-[9px] text-gray-400 mt-1">Applied: {app.createdAt?.toDate ? formatDate(app.createdAt.toDate()) : 'Recently'}</p></div>
                                            <div className="text-left sm:text-right">{statusText}</div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    <div>
                        <h4 className="font-serif text-2xl font-black uppercase text-[#3E2723] mb-1">Committees</h4>
                        <p className="text-xs text-gray-500 font-bold mb-4">Pick the committee that fits you and tap Apply Now.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                            {COMMITTEES_INFO.map(c => {
                                const hasAppliedToThis = userApplications && userApplications.some(a => a.committee === c.id && a.status !== 'denied');
                                return (
                                    <div key={c.id} className="bg-white p-6 rounded-[32px] border border-amber-100 shadow-md shadow-amber-900/10 hover:shadow-xl transition-shadow flex flex-col">
                                        <div className="h-32 rounded-2xl bg-gray-100 mb-6 overflow-hidden"><img src={c.image} className="w-full h-full object-cover" alt={c.title} /></div>
                                        <h4 className="font-serif text-2xl font-black uppercase text-[#3E2723] mb-2">{c.title}</h4>
                                        <p className="text-xs text-gray-600 mb-4 leading-relaxed flex-1">{c.description}</p>
                                        <div className="flex flex-wrap gap-1 mb-4">{(c.roles || []).map(r => <span key={r} className="bg-amber-50 text-amber-800 text-[8px] font-black uppercase px-2 py-1 rounded-full">{r}</span>)}</div>
                                        <button onClick={(e) => handleApplyCommittee(e, c.id)} disabled={submittingApp || hasAppliedToThis} className={`w-full py-4 rounded-xl font-black uppercase text-xs transition-all ${hasAppliedToThis ? 'bg-green-100 text-green-700 cursor-not-allowed border border-green-200' : 'bg-[#3E2723] text-[#FDB813] hover:bg-black shadow-md hover:shadow-lg'}`}>{hasAppliedToThis ? 'Applied ✓' : 'Apply Now'}</button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="py-2">
                        <h4 className="font-serif text-2xl font-black uppercase text-[#3E2723] mb-1">Executive Board Positions</h4>
                        <p className="text-xs text-gray-500 font-bold mb-4">Read the roles and responsibilities of each position before you apply.</p>
                        <div className="divide-y divide-amber-900/10 border-y border-amber-900/10">
                            {EXEC_ROLES.map(r => (
                                <details key={r.position} className="py-4">
                                    <summary className="cursor-pointer list-none flex items-center justify-between gap-3"><span className="font-black uppercase text-sm text-[#3E2723]">{r.position}</span><ChevronRight size={16} className="text-gray-400"/></summary>
                                    {r.duties.length > 0 ? (
                                        <ol className="mt-3 space-y-2 list-decimal list-inside text-xs leading-relaxed font-medium text-gray-700">{r.duties.map((d, k) => <li key={k}>{d}</li>)}</ol>
                                    ) : (<p className="mt-3 text-xs text-gray-500 font-medium">Responsibilities for this position have not been listed yet. Ask any officer for details.</p>)}
                                    <button type="button" onClick={() => { setOfficerForm({ ...officerForm, role: r.position }); const el = document.getElementById('exec-application'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="mt-4 text-[10px] font-black uppercase text-amber-700 border border-amber-700/30 px-4 py-2 rounded-lg hover:bg-amber-50">Apply for {r.position}</button>
                                </details>
                            ))}
                        </div>
                    </div>

                    <div id="exec-application" className="bg-white p-8 rounded-[40px] border-4 border-[#3E2723] shadow-md shadow-amber-900/10">
                        <h4 className="font-serif text-2xl font-black uppercase text-[#3E2723] mb-1">Executive Board Application</h4>
                        <p className="text-xs text-gray-500 font-bold mb-6">Ready to lead? Choose a position to start your application. The current officers review every application and may invite you for an interview.</p>
                        {(userApplications || []).some(a => a.appType === 'officer' && ['pending', 'for_interview'].includes(a.status)) ? (
                            <p className="bg-green-50 text-green-700 border border-green-200 rounded-2xl p-4 text-xs font-black uppercase">Application submitted ✓ Track it under Your Application Status.</p>
                        ) : (
                        <form onSubmit={handleApplyOfficer} className="space-y-5 max-w-2xl">
                            <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Position you are applying for</label><select required className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm uppercase" value={officerForm.role} onChange={e => setOfficerForm({ ...officerForm, role: e.target.value })}><option value="">Choose a position...</option>{EXEC_POSITIONS.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                            {officerForm.role && (<>
                                <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Resume link</label><input type="url" required placeholder="https://drive.google.com/..." className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={officerForm.resumeLink} onChange={e => setOfficerForm({ ...officerForm, resumeLink: e.target.value })} /><p className="text-[9px] text-gray-400 mt-1 ml-1">Upload your resume to Google Drive, set sharing to "Anyone with the link can view", then paste the link here.</p></div>
                                <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Brief self-introduction</label><textarea required rows="4" maxLength={700} className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={officerForm.intro} onChange={e => setOfficerForm({ ...officerForm, intro: e.target.value })} placeholder="Who are you, what is your program and year, and how have you been involved in LBA?"></textarea></div>
                                <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Why are you fit for {officerForm.role}?</label><textarea required rows="4" maxLength={700} className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={officerForm.whyFit} onChange={e => setOfficerForm({ ...officerForm, whyFit: e.target.value })} placeholder="Your skills, experience and strengths for this role."></textarea></div>
                                <div className="pt-2 border-t border-amber-100"><p className="text-[10px] font-black uppercase text-[#3E2723]">Leadership questions</p><p className="text-[9px] text-gray-400 font-bold">Tip: answer with the situation, what you did, and the result. Real examples work best.</p></div>
                                {EXEC_QUESTIONS.map((q, i) => (
                                    <div key={i}><label className="text-[11px] font-bold text-[#3E2723] ml-1 block mb-1">{i + 1}. {q}</label><textarea required rows="4" maxLength={700} className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={officerForm.answers[i]} onChange={e => setOfficerForm({ ...officerForm, answers: officerForm.answers.map((a, k) => k === i ? e.target.value : a) })}></textarea></div>
                                ))}
                                <div><label className="text-[11px] font-bold text-[#3E2723] ml-1 block mb-1">{EXEC_QUESTIONS.length + 1}. What would you do in your first 30 days as {officerForm.role}?</label><textarea required rows="4" maxLength={700} className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={officerForm.plan} onChange={e => setOfficerForm({ ...officerForm, plan: e.target.value })}></textarea></div>
                                <button type="submit" disabled={submittingApp} className="w-full sm:w-auto px-8 py-4 rounded-xl font-black uppercase text-xs bg-[#3E2723] text-[#FDB813] hover:bg-black shadow-md disabled:opacity-50">{submittingApp ? 'Submitting...' : 'Submit Application'}</button>
                            </>)}
                        </form>
                        )}
                    </div>
                </div>
            )}

            {view === 'manual' && (
                <div className="space-y-6 animate-fadeIn max-w-3xl mx-auto text-[#3E2723]">
                    <div className="flex items-center gap-4 border-b-4 border-[#3E2723] pb-6">
                        <StatIcon icon={BookOpen} variant="amber" />
                        <div><h3 className="font-serif text-4xl font-black uppercase">User Manual</h3><p className="text-amber-500 font-black uppercase text-[10px]">How to use the Kaperata Hub</p></div>
                    </div>
                    {MANUAL_SECTIONS.filter(sec => sec.level === 'all' || (sec.level === 'officer' && isOfficer) || (sec.level === 'admin' && isSuperAdmin) || (sec.level === 'staff' && isCommitteePlus) || (sec.level === 'alumni' && (isAlumniPortal || isOfficer))).map((sec, idx) => (
                        <details key={sec.title} open={idx === 0} className="bg-white rounded-[28px] border border-amber-100 shadow-md shadow-amber-900/10 group">
                            <summary className="cursor-pointer list-none p-6 flex items-center justify-between gap-3">
                                <span className="font-black uppercase text-sm">{sec.title}</span>
                                {sec.level !== 'all' && <span className="bg-purple-100 text-purple-700 text-[8px] font-black uppercase px-3 py-1 rounded-full">{sec.level === 'admin' ? 'System Admin' : sec.level === 'alumni' ? 'Alumni' : sec.level === 'staff' ? 'Officers & Committees' : 'Officers'}</span>}
                            </summary>
                            <ul className="px-6 pb-6 space-y-3 list-disc list-inside text-xs leading-relaxed font-medium text-gray-700">{sec.items.map((it, k) => <li key={k}>{it}</li>)}</ul>
                        </details>
                    ))}
                    <p className="text-center text-[10px] font-bold text-gray-400 uppercase">Need help? lbaofficial.pr@gmail.com</p>
                </div>
            )}

            {view === 'payments' && isOfficer && (() => {
                const confirmed = (members || []).filter(m => m && m.paymentDetails && m.paymentDetails.method === 'gcash' && m.paymentDetails.status === 'confirmed').sort((a, b) => String(b.paymentDetails.verifiedAt || '').localeCompare(String(a.paymentDetails.verifiedAt || ''))).slice(0, 15);
                const fmt = (iso) => { const d = iso ? new Date(iso) : null; return d && !isNaN(d.getTime()) ? d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '-'; };
                const waitDays = (iso) => { const d = iso ? new Date(iso) : null; return d && !isNaN(d.getTime()) ? Math.floor((Date.now() - d.getTime()) / 86400000) : 0; };
                return (
                <div className="space-y-8 animate-fadeIn text-[#3E2723] max-w-4xl">
                    <div className="pb-6 border-b border-amber-900/10"><h3 className="font-serif text-4xl font-black uppercase">Payments to Verify</h3><p className="text-amber-500 font-black uppercase text-[10px]">Match each GCash payment with the GCash records, then confirm</p></div>
                    <div className="flex justify-end"><button onClick={() => runReport('payments_pending')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-[11px] font-bold text-amber-900 leading-relaxed">How to verify: open the GCash app, go to Transactions, and look for the same reference number, amount and sender. If it matches, tap Confirm. If it is not there, tap Reject and give a reason. Members stay on limited access until you confirm.</div>
                    {pendingPayments.length === 0 ? (<p className="text-center py-10 text-[11px] font-black uppercase text-gray-400">No payments waiting. All caught up!</p>) : (
                    <div className="divide-y divide-amber-900/10 border-y border-amber-900/10">
                        {pendingPayments.map(m => { const pd = m.paymentDetails || {}; const wait = waitDays(pd.submittedAt); return (
                            <div key={m.memberId} className="py-5 flex flex-col md:flex-row md:items-center gap-4">
                                <div className="flex-1 min-w-0">
                                    <p className="font-black uppercase text-sm">{m.name} <span className="text-[10px] font-mono text-gray-400 ml-1">{m.memberId}</span></p>
                                    <p className="text-[10px] font-bold text-gray-500 uppercase">{m.program || ''}{m.studentId ? ' · ' + m.studentId : ''} · {pd.purpose === 'renewal' ? 'Renewal' : 'New member'}</p>
                                    <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-[11px]">
                                        <p><span className="text-gray-400 font-bold uppercase text-[9px]">Reference</span><br/><span className="font-mono font-black">{pd.refNo || '-'}</span></p>
                                        <p><span className="text-gray-400 font-bold uppercase text-[9px]">Amount</span><br/><span className="font-black">PHP {pd.amount || '-'}</span></p>
                                        <p><span className="text-gray-400 font-bold uppercase text-[9px]">GCash sender</span><br/><span className="font-black">{pd.payerName || '-'}</span></p>
                                        <p><span className="text-gray-400 font-bold uppercase text-[9px]">Date paid</span><br/><span className="font-black">{pd.paidDate || '-'}</span></p>
                                    </div>
                                    <p className={`text-[9px] font-bold uppercase mt-2 ${wait >= 7 ? 'text-red-600' : 'text-gray-400'}`}>Submitted {fmt(pd.submittedAt)} · waiting {wait} day{wait === 1 ? '' : 's'}{wait >= 7 ? ' · overdue, please verify or reject' : ''}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleConfirmPayment(m)} className="px-5 py-3 rounded-xl text-[10px] font-black uppercase bg-green-600 text-white hover:bg-green-700">Confirm</button>
                                    <button onClick={() => handleRejectPayment(m)} className="px-5 py-3 rounded-xl text-[10px] font-black uppercase text-red-600 border border-red-200 hover:bg-red-50">Reject</button>
                                </div>
                            </div>); })}
                    </div>)}
                    {confirmed.length > 0 && (<div><h4 className="font-black uppercase text-sm mb-3">Recently confirmed</h4><div className="divide-y divide-amber-900/10 border-y border-amber-900/10">{confirmed.map(m => (<div key={m.memberId} className="py-3 flex justify-between gap-3 text-xs"><div><span className="font-black uppercase">{m.name}</span><span className="text-gray-400 font-mono ml-2">{m.paymentDetails.refNo}</span></div><span className="text-[10px] text-gray-500 font-bold text-right">Confirmed by {m.paymentDetails.verifiedBy || '-'}<br/>{fmt(m.paymentDetails.verifiedAt)}</span></div>))}</div></div>)}
                </div>);
            })()}

            {view === 'videos' && (() => {
                const vs = videoSettings || {}; const hasAny = (vs.intro && vs.intro.url) || (vs.orientation && vs.orientation.url);
                const ackOf = (kind) => profile.videoAck && profile.videoAck[kind] && profile.videoAck[kind].version >= videoVersion ? profile.videoAck[kind] : null;
                const eligible = (members || []).filter(m => m && m.positionCategory !== 'Blacklisted' && m.status === 'active' && !isFacultyProg(m));
                const lacking = (kind) => eligible.filter(m => !(m.videoAck && m.videoAck[kind] && m.videoAck[kind].version >= videoVersion));
                const sections = [['intro', 'Welcome to the Kaperata Hub', 'About LBA, this app and what members can do.'], ['orientation', 'Membership Orientation', 'Roles, responsibilities, infractions and misconduct, and opportunities.']];
                const vf = (kind, field, val) => setVideoForm({ ...videoForm, [kind]: { ...videoForm[kind], [field]: val } });
                return (
                <div className="space-y-8 animate-fadeIn text-[#3E2723] max-w-3xl">
                    <div className="pb-6 border-b border-amber-900/10"><h3 className="font-serif text-4xl font-black uppercase">Orientation Videos</h3><p className="text-amber-500 font-black uppercase text-[10px]">Watch any time</p></div>
                    {!hasAny && <p className="text-xs font-bold text-gray-500">No videos have been added yet.{isSuperAdmin ? ' Add the links below.' : ' Please check back soon.'}</p>}
                    {sections.map(([kind, title, desc]) => { const v = vs[kind]; if (!v || !v.url) return null; const a = ackOf(kind); return (
                        <div key={kind} className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2"><div><h4 className="font-serif text-2xl font-black uppercase">{v.title || title}</h4><p className="text-[11px] font-bold text-gray-500">{desc}</p></div>{a ? <span className="text-[10px] font-black uppercase text-green-700 bg-green-50 border border-green-200 px-3 py-1 rounded-full">Acknowledged {formatDate(a.at)}</span> : <span className="text-[10px] font-black uppercase text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">Not yet acknowledged</span>}</div>
                            <VideoPlayer url={v.url} />
                        </div>); })}
                    {isOfficer && vs.required && (
                        <div className="border-t border-amber-900/10 pt-6"><h4 className="font-black uppercase text-sm mb-1">Who has confirmed</h4><p className="text-[11px] font-bold text-gray-500 mb-3">Active members still to confirm.</p>
                            {sections.map(([kind, title]) => vs[kind] && vs[kind].url ? (<details key={kind} className="py-2 border-b border-amber-900/10"><summary className="cursor-pointer text-xs font-black uppercase">{vs[kind].title || title}: {eligible.length - lacking(kind).length} of {eligible.length} confirmed</summary><p className="mt-2 text-[11px] text-gray-600 font-medium leading-relaxed">{lacking(kind).length === 0 ? 'Everyone has confirmed.' : lacking(kind).map(m => m.name).join(' · ')}</p></details>) : null)}
                        </div>)}
                    {isSuperAdmin && (
                        <div className="border-t border-amber-900/10 pt-6 space-y-5">
                            <h4 className="font-black uppercase text-sm">Manage videos (System Admin)</h4>
                            <p className="text-[11px] font-bold text-gray-500 leading-relaxed">Upload each video to YouTube as Unlisted (best, because the Hub can check that it was really watched), or use a Google Drive, Facebook or direct .mp4 link, then paste the link. For links other than YouTube or .mp4, members can continue after the minimum seconds you set.</p>
                            {sections.map(([kind, title]) => (<div key={kind} className="space-y-2"><p className="text-[10px] font-black uppercase text-amber-700">{title}</p>
                                <input className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" placeholder="Title (optional)" value={videoForm[kind].title} onChange={e => vf(kind, 'title', e.target.value)} />
                                <input className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" placeholder="Video link (https://...)" value={videoForm[kind].url} onChange={e => vf(kind, 'url', e.target.value)} />
                                <div className="flex items-center gap-2"><label className="text-[10px] font-bold text-gray-400 uppercase">Minimum seconds (non-YouTube links)</label><input type="number" min="10" className="w-24 p-2 border border-amber-200 rounded-lg text-xs font-bold" value={videoForm[kind].minSeconds} onChange={e => vf(kind, 'minSeconds', e.target.value)} /></div></div>))}
                            <label className="flex items-start gap-3 text-xs font-bold cursor-pointer"><input type="checkbox" className="mt-0.5 w-4 h-4" checked={!!videoForm.required} onChange={e => setVideoForm({ ...videoForm, required: e.target.checked })} /><span>Require members to watch and confirm before entering the Hub. Test the links first, then turn this on.</span></label>
                            <div className="flex flex-wrap gap-2"><button onClick={() => handleSaveVideoSettings(false)} className="px-6 py-3 rounded-xl text-[10px] font-black uppercase bg-[#3E2723] text-[#FDB813]">Save</button><button onClick={() => handleSaveVideoSettings(true)} className="px-6 py-3 rounded-xl text-[10px] font-black uppercase text-amber-700 border border-amber-700/30 hover:bg-amber-50">Save and require everyone to watch again</button></div>
                        </div>)}
                </div>);
            })()}


            {view === 'close_semester' && isOfficer && <CloseSemesterView sem={sem} attendanceData={attendanceData} standingMap={standingMap} sanctions={sanctions} excuses={excuses} members={members} profile={profile} logAction={logAction} hubSettings={hubSettings} onBackup={handleBackupJSON} isSuperAdmin={isSuperAdmin} />}
            {view === 'elections' && !isExecomm && <ElectionsView profile={profile} members={members} isOfficer={isOfficer} standingBlocked={myStanding.blocked} logAction={logAction} />}
            {view === 'report_center' && isCommitteePlus && (() => {
                const avail = REPORTS.filter(canRunReport); const groups = [...new Set(avail.map(r => r.group))];
                return (
                <div className="space-y-6 animate-fadeIn text-[#3E2723] max-w-4xl mx-auto">
                    <div><h3 className="font-serif text-4xl font-black uppercase">Reports Center</h3><p className="text-amber-600 font-bold text-xs uppercase">Download any report you are allowed to see. Files open in Excel or Google Sheets.</p></div>
                    <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-[11px] font-bold text-amber-900">Reports hold personal information. Keep downloaded files in the LBA Drive only, share them with officers who need them, and delete personal copies when the task is done.</div>
                    {isSuperAdmin && (<div className="bg-white rounded-2xl border-2 border-amber-300 p-4 shadow-md shadow-amber-900/10 flex flex-wrap items-center gap-3"><div className="flex-1 min-w-[200px]"><p className="font-black text-sm uppercase">Full backup (all records)</p><p className="text-[11px] text-gray-500 font-medium">One file with members, events, excuses, sanctions, announcements, plans, pledges, alumni, handover notes and feedback. Do this once a month and keep it in the LBA Drive.{hubSettings && hubSettings.lastBackupAt ? ' Last backup: ' + String(hubSettings.lastBackupAt).slice(0, 10) + '.' : ' No backup has been recorded yet.'}</p></div><button onClick={handleBackupJSON} className="flex items-center gap-2 bg-[#3E2723] text-[#FDB813] px-4 py-2 rounded-full text-[10px] font-black uppercase"><Download size={14}/> Backup</button></div>)}
                    {groups.map(g => (<div key={g} className="space-y-2"><p className="text-[10px] font-black uppercase text-gray-400 ml-1">{g}</p>
                        {avail.filter(r => r.group === g).map(r => (<div key={r.id} className="bg-white rounded-2xl border border-amber-100 p-4 shadow-md shadow-amber-900/10 flex flex-wrap items-center gap-3"><div className="flex-1 min-w-[200px]"><p className="font-black text-sm uppercase">{r.title}</p><p className="text-[11px] text-gray-500 font-medium">{r.desc}</p></div><button onClick={() => runReport(r.id)} className="flex items-center gap-2 bg-[#3E2723] text-[#FDB813] px-4 py-2 rounded-full text-[10px] font-black uppercase"><Download size={14}/> CSV</button></div>))}</div>))}
                </div>); })()}

            {view === 'sanctions' && (isOfficer || isCare) && (() => {
                const q = sanSearch.trim().toLowerCase(); const today = ymd(new Date());
                const cases = [...sanctions].sort((a, b) => String(b.incidentDate).localeCompare(String(a.incidentDate)));
                const matchQ = (x) => !q || [x.memberName, x.memberId, x.offense, x.incidentNo, x.caseNo, x.nteNo, x.minutesRef].some(v => String(v || '').toLowerCase().includes(q));
                const shownCases = cases.filter(x => matchQ(x) && (sanFilter === 'all' || (sanFilter === 'open' && ['recorded', 'investigating'].includes(x.status)) || (sanFilter === 'counted' && x.status === 'counted') || (sanFilter === 'appealed' && x.status === 'appealed') || (sanFilter === 'overdue' && sanOverdue.some(z => z.id === x.id)) || (sanFilter === 'closed' && ['dismissed', 'lifted'].includes(x.status))));
                const board = Object.keys(standingMap).map(id => ({ id, info: standingMap[id], m: (members || []).find(mm => mm && mm.memberId === id), name: (sanctions.find(z => z.memberId === id) || {}).memberName })).filter(r => r.info.standing !== 'Good Standing' && (!q || String(r.name || '').toLowerCase().includes(q) || r.id.toLowerCase().includes(q)));
                const order = { Blacklisted: 0, 'Under investigation': 1, Probation: 2, Warning: 3 }; board.sort((a, b) => (order[a.info.standing] ?? 9) - (order[b.info.standing] ?? 9));
                const cnt = (k) => Object.values(standingMap).filter(i => i.standing === k).length;
                const inp = "w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold outline-none focus:border-amber-400";
                const lab = "text-[9px] font-black uppercase text-gray-400 ml-1";
                return (
                <div className="space-y-6 animate-fadeIn text-[#3E2723] max-w-5xl mx-auto">
                    <div><h3 className="font-serif text-4xl font-black uppercase">Standing &amp; Sanctions</h3><p className="text-amber-600 font-bold text-xs uppercase">Record cases, follow the process, and see who is on warning, probation or blacklist</p></div>
                    <div className="flex justify-end"><button onClick={() => runReport('sanctions')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>
                    <div className="bg-white rounded-3xl border border-amber-100 p-4 shadow-md shadow-amber-900/10 flex flex-wrap items-end gap-3"><div><p className={lab}>Semester starts</p><input type="date" disabled={!isOfficer} className={inp} value={cfgForm.semStart || sem.semStart} onChange={e => setCfgForm({ ...cfgForm, semStart: e.target.value })} /></div><div><p className={lab}>Semester ends</p><input type="date" disabled={!isOfficer} className={inp} value={cfgForm.semEnd || sem.semEnd} onChange={e => setCfgForm({ ...cfgForm, semEnd: e.target.value })} /></div>{isOfficer && <button onClick={handleSaveSemester} className="px-5 py-3 rounded-xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Save dates</button>}<p className="text-[10px] font-bold text-gray-500 flex-1 min-w-[200px]">Attendance is measured per semester. Tier 1 cases stop counting when the semester ends.</p>
                      <div className="w-full border-t border-amber-100 pt-3"><p className="text-[10px] font-black uppercase text-amber-800 mb-2">Case deadlines (days). Match these to your By-Laws.</p><div className="flex flex-wrap gap-3">{[['nteIssueDays', 'Issue the Notice to Explain within'], ['decideDays', 'Decide within (after the Notice)'], ['appealDays', 'Appeal window after decision'], ['adviserDays', 'Adviser rules on appeal within']].map(([k, l]) => (<div key={k}><p className={lab}>{l}</p><input type="number" min="1" max="60" disabled={!isOfficer} className={inp + ' w-28'} value={cfgForm[k] !== undefined ? cfgForm[k] : sanCfg(standingCfg)[k]} onChange={e => setCfgForm({ ...cfgForm, [k]: e.target.value })} /></div>))}</div></div></div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">{[['Warning', 'Warning'], ['Probation', 'Probation'], ['Under investigation', 'Investigation'], ['Blacklisted', 'Blacklist threshold']].map(([k, l]) => (<div key={k} className="bg-white rounded-2xl border border-amber-100 p-4 text-center shadow-md shadow-amber-900/10"><p className="text-2xl font-black">{cnt(k)}</p><p className="text-[9px] font-black uppercase text-gray-500">{l}</p></div>))}<button onClick={() => { setSanTab('cases'); setSanFilter('overdue'); }} className={`rounded-2xl border p-4 text-center shadow-md shadow-amber-900/10 ${sanOverdue.length ? 'bg-red-50 border-red-200' : 'bg-white border-amber-100'}`}><p className={`text-2xl font-black ${sanOverdue.length ? 'text-red-700' : ''}`}>{sanOverdue.length}</p><p className="text-[9px] font-black uppercase text-gray-500">Past deadline</p></button></div>
                    <div className="flex flex-wrap gap-2">{[['board', 'Standing board'], ['cases', 'All cases (' + sanctions.length + ')'], ['new', 'Record a case']].map(([k, l]) => (<button key={k} onClick={() => setSanTab(k)} className={`px-5 py-2 rounded-full text-[10px] font-black uppercase ${sanTab === k ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-amber-50 text-amber-900'}`}>{l}</button>))}</div>
                    {sanTab !== 'new' && (<div className="flex items-center gap-2 bg-white border border-amber-100 px-4 py-2 rounded-2xl"><Search size={16}/><input type="text" placeholder="Search name, ID, offense or any reference number..." className="bg-transparent outline-none text-[11px] font-black uppercase w-full" value={sanSearch} onChange={e => setSanSearch(e.target.value)} /></div>)}

                    {sanTab === 'board' && (<div className="space-y-2">{board.length === 0 && <div className="bg-white p-8 rounded-[28px] border border-amber-100 text-center text-xs font-bold text-gray-500 uppercase shadow-md shadow-amber-900/10">Everyone is in good standing.</div>}{board.map(r => (<div key={r.id} className="bg-white rounded-2xl border border-amber-100 p-4 flex flex-wrap items-center gap-3 shadow-md shadow-amber-900/10"><div className="flex-1 min-w-[180px]"><p className="font-black text-xs uppercase">{r.name || r.id}</p><p className="text-[9px] font-bold text-gray-400 uppercase">{r.id}{r.m ? ' · ' + r.m.positionCategory : ''}</p></div><StandingBadge s={r.info.standing} /><p className="text-[10px] font-bold text-gray-500">{r.info.active.length} active case(s)</p>{r.info.standing === 'Blacklisted' && r.m && r.m.positionCategory !== 'Blacklisted' && (<p className="w-full text-[10px] font-bold text-red-700">Blacklist threshold reached. Set the position to Blacklisted in the Registry after the Executive Board confirms.</p>)}<button onClick={() => { setSanSearch(r.id); setSanTab('cases'); setSanFilter('all'); }} className="text-[9px] font-black uppercase text-amber-700 underline">View cases</button></div>))}</div>)}

                    {sanTab === 'new' && (<form onSubmit={handleSaveSanction} className="bg-white rounded-3xl border border-amber-100 p-6 shadow-md shadow-amber-900/10 space-y-4">
                        <p className="text-[11px] font-bold text-gray-600">Step 1 of the process: record the case. The member is not counted against until the Notice to Explain is out and an officer or the Executive Board decides (Decide step on the case).</p>
                        <datalist id="san-members">{(members || []).filter(mm => mm && mm.memberId).map(mm => (<option key={mm.memberId} value={`${mm.name} (${mm.memberId})`} />))}</datalist>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2"><p className={lab}>Member</p><input list="san-members" required className={inp} placeholder="Type a name or Member ID, then choose from the list" value={sanForm.member} onChange={e => { const v = e.target.value; const hit = (members || []).find(mm => mm && `${mm.name} (${mm.memberId})` === v); setSanForm({ ...sanForm, member: v, memberId: hit ? hit.memberId : '' }); }} />{sanForm.member && !sanForm.memberId && <p className="text-[10px] font-bold text-red-600 ml-1 mt-1">Choose the member from the list.</p>}</div>
                          <div><p className={lab}>Category</p><select className={inp} value={sanForm.category} onChange={e => setSanForm({ ...sanForm, category: e.target.value })}>{['Misconduct', 'Attendance', 'Meeting attendance'].map(c => <option key={c}>{c}</option>)}</select></div>
                          <div><p className={lab}>Tier</p><select className={inp} value={sanForm.tier} onChange={e => setSanForm({ ...sanForm, tier: e.target.value, offense: '' })}><option value="1">Tier 1: Minor (verbal warning)</option><option value="2">Tier 2: Major (probation)</option><option value="3">Tier 3: Grave (investigation, blacklisting)</option></select></div>
                          <div className="md:col-span-2"><p className={lab}>Offense</p><select required className={inp} value={sanForm.offense} onChange={e => setSanForm({ ...sanForm, offense: e.target.value })}><option value="">Choose the offense</option>{TIER_OFFENSES[sanForm.tier].map(o => <option key={o}>{o}</option>)}</select></div>
                          <div><p className={lab}>Date of incident</p><input type="date" required className={inp} value={sanForm.incidentDate} onChange={e => setSanForm({ ...sanForm, incidentDate: e.target.value })} /></div>
                          <div><p className={lab}>Event or meeting (optional)</p><select className={inp} value={sanForm.eventId} onChange={e => setSanForm({ ...sanForm, eventId: e.target.value })}><option value="">None</option>{[...(events || [])].sort((a, b) => String(b.startDate).localeCompare(String(a.startDate))).map(ev => <option key={ev.id} value={ev.id}>{ev.name} ({ev.startDate})</option>)}</select></div>
                          <div className="md:col-span-2"><p className={lab}>What happened</p><textarea required rows={3} className={inp} value={sanForm.description} onChange={e => setSanForm({ ...sanForm, description: e.target.value })} /></div>
                        </div>
                        <div className="bg-amber-50 rounded-2xl p-4"><p className="text-[10px] font-black uppercase text-amber-800 mb-3">Reference numbers from your documents (fill what you have now, add the rest at the Decide step)</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div><p className={lab}>Incident report no.</p><input className={inp} value={sanForm.incidentNo} onChange={e => setSanForm({ ...sanForm, incidentNo: e.target.value })} placeholder="e.g. IR-2026-014" /></div>
                            <div><p className={lab}>Misconduct case no.</p><input className={inp} value={sanForm.caseNo} onChange={e => setSanForm({ ...sanForm, caseNo: e.target.value })} placeholder="e.g. MC-2026-007" /></div>
                            <div><p className={lab}>Notice to Explain ref.</p><input className={inp} value={sanForm.nteNo} onChange={e => setSanForm({ ...sanForm, nteNo: e.target.value })} placeholder="e.g. NTE-2026-011" /></div>
                            <div><p className={lab}>Notice to Explain date issued</p><input type="date" className={inp} value={sanForm.nteDate} onChange={e => setSanForm({ ...sanForm, nteDate: e.target.value })} /></div>
                            <div className="md:col-span-2"><p className={lab}>Meeting minutes ref. (where it was deliberated)</p><input className={inp} value={sanForm.minutesRef} onChange={e => setSanForm({ ...sanForm, minutesRef: e.target.value })} placeholder="e.g. Minutes, Exec Council meeting, 12 Nov 2026" /></div>
                          </div></div>
                        {sanForm.tier === '3' && (<p className="text-[11px] font-bold text-purple-700 bg-purple-50 rounded-xl p-3">Tier 3: the member is shown as Under investigation (suspended from volunteering and applications) until the Executive Board decides. The Vice President and Member's Care lead the investigation under the Faculty Adviser.</p>)}
                        <button disabled={sanBusy} className="w-full py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] font-black uppercase text-xs shadow-lg disabled:opacity-50">{sanBusy ? 'Saving...' : 'Record case'}</button>
                    </form>)}

                    {sanTab === 'cases' && (<div className="space-y-3">
                        <div className="flex flex-wrap gap-2">{[['open', 'Awaiting decision'], ['counted', 'Counted'], ['overdue', 'Past deadline (' + sanOverdue.length + ')'], ['appealed', 'Appealed'], ['closed', 'Closed'], ['all', 'All']].map(([k, l]) => (<button key={k} onClick={() => setSanFilter(k)} className={`px-4 py-2 rounded-full text-[10px] font-black uppercase ${sanFilter === k ? 'bg-amber-500 text-white' : 'bg-white border border-amber-100 text-amber-900'}`}>{l}</button>))}</div>
                        {shownCases.length === 0 && <div className="bg-white p-8 rounded-[28px] border border-amber-100 text-center text-xs font-bold text-gray-500 uppercase shadow-md shadow-amber-900/10">No cases here.</div>}
                        {shownCases.map(x => { const f = decF[x.id] || {}; const isOpenCase = ['recorded', 'investigating'].includes(x.status); return (
                          <div key={x.id} className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-3">
                            <div className="flex flex-wrap items-center gap-2"><span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${TIER_STYLE[x.tier] || ''}`}>Tier {x.tier}</span><p className="font-black text-sm uppercase flex-1 min-w-[160px]">{x.memberName} <span className="text-[10px] text-gray-400 font-bold">{x.memberId}</span></p><span className="text-[9px] font-black uppercase bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{SAN_STATUS[x.status] || x.status}</span></div>
                            <p className="text-xs font-black uppercase">{x.offense} <span className="text-[10px] text-gray-400 font-bold normal-case">· {x.category} · incident {x.incidentDate}{x.eventName ? ' · ' + x.eventName : ''}</span></p>
                            {(() => { const du = sanDue(x, standingCfg); return du ? (<p className={`text-[10px] font-black uppercase rounded-xl px-3 py-2 ${du.info ? 'bg-blue-50 text-blue-700' : du.overdue ? 'bg-red-100 text-red-700' : du.soon ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>{du.stage}: {du.info ? 'until ' + du.due : du.overdue ? 'overdue by ' + Math.abs(du.days) + ' day(s) (was due ' + du.due + ')' : du.days === 0 ? 'due today' : 'due ' + du.due + ' (in ' + du.days + ' day(s))'}</p>) : null; })()}
                            <p className="text-xs text-gray-700 font-medium">{x.description}</p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px]">{[['Incident report', x.incidentNo], ['Case no.', x.caseNo], ['Notice to Explain', x.nteNo ? x.nteNo + (x.nteDate ? ' (' + x.nteDate + ')' : '') : ''], ['Minutes', x.minutesRef]].map(([l, v]) => (<div key={l} className="bg-amber-50 rounded-xl p-2"><p className="font-black uppercase text-gray-400 text-[8px]">{l}</p><p className="font-bold break-words">{v || 'Not yet'}</p></div>))}</div>
                            {x.decidedAt && (<p className="text-[10px] font-bold text-gray-600">Decided {x.decidedAt} by {x.decisionBody}{x.decisionNote ? '. ' + x.decisionNote : ''}{x.status === 'counted' && x.appealUntil ? ' · Appeal window until ' + x.appealUntil : ''}{x.clearsOn ? ' · Stops counting ' + x.clearsOn : (x.status === 'counted' ? ' · Does not clear on its own' : '')}</p>)}
                            {Array.isArray(x.history) && x.history.length > 0 && (<details><summary className="text-[9px] font-black uppercase text-gray-400 cursor-pointer">History</summary><ul className="text-[10px] font-bold text-gray-600 mt-1 space-y-0.5">{x.history.map((h, i) => (<li key={i}>{String(h.at).slice(0, 10)} · {h.by} · {h.action}{h.note ? ': ' + h.note : ''}</li>))}</ul></details>)}
                            {isOfficer && (<div className="flex flex-wrap gap-2 pt-1">
                              {isOpenCase && <button onClick={() => { setDecOpen(decOpen === x.id ? null : x.id); setDec(x.id, { body: TIER_BODY[x.tier], nteNo: x.nteNo || '', nteDate: x.nteDate || '', minutesRef: x.minutesRef || '', outcome: 'count', date: ymd(new Date()) }); }} className="px-4 py-2 rounded-full bg-[#3E2723] text-[#FDB813] text-[9px] font-black uppercase">Decide</button>}
                              {x.status === 'counted' && <button onClick={() => setDecOpen(decOpen === x.id + 'a' ? null : x.id + 'a')} className="px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-[9px] font-black uppercase">Appeal filed</button>}
                              {x.status === 'appealed' && (<><button onClick={() => setDecOpen(decOpen === x.id + 'u' ? null : x.id + 'u')} className="px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-[9px] font-black uppercase">Adviser upheld</button><button onClick={() => setDecOpen(decOpen === x.id + 'o' ? null : x.id + 'o')} className="px-4 py-2 rounded-full bg-green-100 text-green-700 text-[9px] font-black uppercase">Adviser overturned</button></>)}
                              {x.status === 'counted' && Number(x.tier) === 3 && <button onClick={() => setDecOpen(decOpen === x.id + 'l' ? null : x.id + 'l')} className="px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-[9px] font-black uppercase">Lift blacklist</button>}
                              <button onClick={() => handleDeleteSanction(x)} className="px-4 py-2 rounded-full text-red-600 text-[9px] font-black uppercase hover:bg-red-50 ml-auto">Delete (mistake)</button>
                            </div>)}
                            {isOfficer && decOpen === x.id && (<div className="bg-amber-50 rounded-2xl p-4 space-y-3">
                              <p className="text-[10px] font-black uppercase text-amber-800">Decide this case</p>
                              <div className="flex gap-2">{[['count', 'Count it'], ['dismiss', 'Dismiss']].map(([k, l]) => (<button key={k} type="button" onClick={() => setDec(x.id, { outcome: k })} className={`px-4 py-2 rounded-full text-[10px] font-black uppercase ${(f.outcome || 'count') === k ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-white border border-amber-200'}`}>{l}</button>))}</div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="md:col-span-2"><p className={lab}>Decided by</p><select className={inp} value={f.body || TIER_BODY[x.tier]} onChange={e => setDec(x.id, { body: e.target.value })}>{Object.values(TIER_BODY).map(b => <option key={b}>{b}</option>)}</select></div>
                                <div><p className={lab}>Decision date</p><input type="date" className={inp} value={f.date || ''} onChange={e => setDec(x.id, { date: e.target.value })} /></div>
                                <div><p className={lab}>Meeting minutes ref. {Number(x.tier) >= 2 ? '(required)' : ''}</p><input className={inp} value={f.minutesRef || ''} onChange={e => setDec(x.id, { minutesRef: e.target.value })} /></div>
                                {(f.outcome || 'count') === 'count' && (<><div><p className={lab}>Notice to Explain ref. (required)</p><input className={inp} value={f.nteNo || ''} onChange={e => setDec(x.id, { nteNo: e.target.value })} /></div><div><p className={lab}>Notice to Explain date issued (required)</p><input type="date" className={inp} value={f.nteDate || ''} onChange={e => setDec(x.id, { nteDate: e.target.value })} /></div></>)}
                                <div className="md:col-span-2"><p className={lab}>{(f.outcome || 'count') === 'dismiss' ? 'Reason for dismissing (required)' : "Member's explanation and notes"}</p><textarea rows={2} className={inp} value={f.note || ''} onChange={e => setDec(x.id, { note: e.target.value })} /></div>
                              </div>
                              <button onClick={() => handleDecide(x)} className="px-6 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Save decision</button>
                            </div>)}
                            {isOfficer && [['a', 'appeal', 'Appeal filed', 'Date filed and any note'], ['u', 'upheld', 'Adviser upheld the decision', 'Adviser ruling reference'], ['o', 'overturned', 'Adviser overturned the decision', 'Adviser ruling reference'], ['l', 'lift', 'Lift the blacklist', 'Reason and Executive Board and adviser approval reference (required)']].map(([k, step, title, ph]) => decOpen === x.id + k && (<div key={k} className="bg-amber-50 rounded-2xl p-4 space-y-3"><p className="text-[10px] font-black uppercase text-amber-800">{title}</p><input className={inp} placeholder={ph} value={f.note || ''} onChange={e => setDec(x.id, { note: e.target.value })} /><button onClick={() => handleSanctionStep(x, step)} className="px-6 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Save</button></div>))}
                          </div>); })}
                    </div>)}
                </div>); })()}

            {view === 'excuses' && (isOfficer || isCare) && (() => {
                const tabs = [['pending', 'Waiting for Care review', exForCare], ['care_approved', 'Waiting for officer co-sign', exForCosign], ['decided', 'Decided', 0]];
                const list = (excuses || []).filter(r => exTab === 'decided' ? ['approved', 'rejected'].includes(r.status) : r.status === exTab).sort((a, b) => String(b.filedAt).localeCompare(String(a.filedAt)));
                return (
                <div className="space-y-6 animate-fadeIn text-[#3E2723] max-w-4xl mx-auto">
                    <div><h3 className="font-serif text-4xl font-black uppercase">Excuse Requests</h3><p className="text-amber-600 font-bold text-xs uppercase">Member's Care reviews, then a different officer co-signs. Only approved excuses are left out of the 60% count.</p></div>
                    <div className="flex justify-end"><button onClick={() => runReport('excuses')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>
                    <div className="flex flex-wrap gap-2">{tabs.map(([k, l, n]) => (<button key={k} onClick={() => setExTab(k)} className={`px-5 py-2 rounded-full text-[10px] font-black uppercase ${exTab === k ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-amber-50 text-amber-900'}`}>{l}{n > 0 ? ' (' + n + ')' : ''}</button>))}</div>
                    {list.length === 0 && <div className="bg-white p-8 rounded-[28px] border border-amber-100 text-center text-xs font-bold text-gray-500 uppercase shadow-md shadow-amber-900/10">Nothing here.</div>}
                    {list.map(r => (<div key={r.id} className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-2">
                        <div className="flex flex-wrap items-center gap-2"><p className="font-black text-sm uppercase flex-1 min-w-[160px]">{r.memberName} <span className="text-[10px] text-gray-400 font-bold">{r.memberId}</span></p><span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${r.status === 'approved' ? 'bg-green-100 text-green-700' : r.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{r.status === 'care_approved' ? 'Care approved' : r.status}</span></div>
                        <p className="text-xs font-black uppercase">{r.eventName} <span className="text-[10px] text-gray-400 font-bold">{r.eventDate}</span></p>
                        <p className="text-xs text-gray-700 font-medium">{r.reason}</p>
                        {r.proof && <p className="text-[10px] font-bold">Proof: <a href={r.proof} target="_blank" rel="noreferrer" className="text-blue-700 underline break-all">{r.proof}</a></p>}
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Filed {String(r.filedAt).slice(0, 10)}{r.careBy ? ' · Care: ' + r.careBy : ''}{r.cosignBy ? ' · Co-signed: ' + r.cosignBy : ''}{r.rejectedBy ? ' · Rejected by ' + r.rejectedBy + (r.rejectedNote ? ' (' + r.rejectedNote + ')' : '') : ''}</p>
                        {(r.status === 'pending' || (r.status === 'care_approved' && isOfficer)) && (<div className="flex flex-wrap items-center gap-2 pt-2"><input className="flex-1 min-w-[160px] p-2 bg-gray-50 rounded-xl border border-gray-200 text-xs" placeholder="Note (optional, shown on rejection)" value={exNotes[r.id] || ''} onChange={e => setExNotes({ ...exNotes, [r.id]: e.target.value })} />
                          {r.status === 'pending' ? (<><button onClick={() => handleExcuseCare(r, true)} className="px-4 py-2 rounded-full bg-green-600 text-white text-[10px] font-black uppercase">Approve (send to officer)</button><button onClick={() => handleExcuseCare(r, false)} className="px-4 py-2 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase">Reject</button></>) : (<><button onClick={() => handleExcuseCosign(r, true)} className="px-4 py-2 rounded-full bg-green-600 text-white text-[10px] font-black uppercase">Co-sign and excuse</button><button onClick={() => handleExcuseCosign(r, false)} className="px-4 py-2 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase">Reject</button></>)}</div>)}
                    </div>))}
                </div>); })()}

            {view === 'excuse' && !isExecomm && (() => {
                const mine = (excuses || []).filter(r => r.memberId === profile.memberId).sort((a, b) => String(b.filedAt).localeCompare(String(a.filedAt)));
                const inp = "w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold outline-none focus:border-amber-400";
                return (
                <div className="space-y-6 animate-fadeIn text-[#3E2723] max-w-3xl mx-auto">
                    <div><h3 className="font-serif text-4xl font-black uppercase">Excuse Request</h3><p className="text-amber-600 font-bold text-xs uppercase">Cannot make it? File before the event or within 3 days after it</p></div>
                    <div className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 text-xs font-bold text-gray-600 leading-relaxed">Attendance is checked every semester and you need at least {ATT_MIN}%. An absence counts against you unless Member's Care approves an excuse and an officer co-signs it. Officers and committee members file excuses for internal meetings here too.</div>
                    <StandingCard info={myStanding} entries={mySanctions} />
                    <form onSubmit={handleFileExcuse} className="bg-white rounded-3xl border border-amber-100 p-5 shadow-md shadow-amber-900/10 space-y-3">
                        <select required className={inp} value={exForm.eventId} onChange={e => setExForm({ ...exForm, eventId: e.target.value })}><option value="">Choose the event or meeting</option>{excuseEvents.map(ev => <option key={ev.id} value={ev.id}>{ev.name} ({ev.startDate}){ev.internalMeeting ? ' · meeting' : ''}</option>)}</select>
                        {excuseEvents.length === 0 && <p className="text-[10px] font-bold text-gray-400 uppercase">No event is open for an excuse right now.</p>}
                        <textarea required rows={3} className={inp} placeholder="Why can't you attend (or why could you not)?" value={exForm.reason} onChange={e => setExForm({ ...exForm, reason: e.target.value })} />
                        <input className={inp} placeholder="Link to proof, such as a medical certificate or school memo (optional)" value={exForm.proof} onChange={e => setExForm({ ...exForm, proof: e.target.value })} />
                        <button disabled={exBusy} className="w-full py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] font-black uppercase text-xs shadow-lg disabled:opacity-50">{exBusy ? 'Sending...' : 'Send request'}</button>
                    </form>
                    <div className="space-y-2">{mine.map(r => (<div key={r.id} className="bg-white rounded-2xl border border-amber-100 p-4 shadow-md shadow-amber-900/10 text-xs"><div className="flex flex-wrap items-center gap-2"><p className="font-black uppercase flex-1 min-w-0">{r.eventName} <span className="text-[10px] text-gray-400 font-bold">{r.eventDate}</span></p><span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${r.status === 'approved' ? 'bg-green-100 text-green-700' : r.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{r.status === 'approved' ? 'Excused' : r.status === 'rejected' ? 'Not approved' : r.status === 'care_approved' ? 'Waiting for officer co-sign' : 'Waiting for Care review'}</span></div><p className="text-gray-600 font-medium mt-1">{r.reason}</p>{r.status === 'rejected' && r.rejectedNote && <p className="text-[10px] font-bold text-red-700 mt-1">{r.rejectedNote}</p>}{r.status === 'pending' && <button onClick={() => handleWithdrawExcuse(r)} className="text-[10px] font-black uppercase text-red-600 underline mt-2">Withdraw</button>}</div>))}</div>
                </div>); })()}

            {view === 'attendance' && (isOfficer || isCare) && (() => {
                const { rows, events: attEvents } = attendanceData; const q = attSearch.trim().toLowerCase();
                const shown = rows.filter(r => (!q || String(r.m.name).toLowerCase().includes(q) || String(r.m.memberId).toLowerCase().includes(q)) && (attFilter === 'all' || (attFilter === 'risk' && r.pct !== null && r.pct < ATT_MIN) || (attFilter === 'watch' && r.pct !== null && r.pct >= ATT_MIN && r.pct < ATT_WATCH) || (attFilter === 'good' && r.pct !== null && r.pct >= ATT_WATCH)));
                const withData = rows.filter(r => r.pct !== null); const avg = withData.length ? Math.round(withData.reduce((a, r) => a + r.pct, 0) / withData.length) : 0; const risk = withData.filter(r => r.pct < ATT_MIN).length;
                return (
                <div className="space-y-6 animate-fadeIn text-[#3E2723]">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3"><div><h3 className="font-serif text-4xl font-black uppercase">Attendance</h3><p className="text-amber-600 font-bold text-xs uppercase">Member's Care Desk &middot; per semester ({sem.semStart} to {sem.semEnd}) &middot; everyone, officers and committee included, needs at least {ATT_MIN}%</p></div><button onClick={handleDownloadAttSummary} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50 self-start"><Download size={14}/> Download summary</button><button onClick={() => runReport('attendance_detail')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50 self-start"><Download size={14}/> Download by event</button></div>
                    <div className="grid grid-cols-3 gap-3">{[['Events tracked', attEvents.length], ['Average attendance', avg + '%'], ['Below ' + ATT_MIN + '%', risk]].map(([l, v]) => (<div key={l} className={`p-5 rounded-[24px] border text-center ${l.startsWith('Below') && risk > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-amber-100'}`}><p className="text-2xl md:text-3xl font-black">{v}</p><p className="text-[9px] font-black uppercase text-gray-500 mt-1">{l}</p></div>))}</div>
                    <div className="flex gap-2"><button onClick={() => setAttTab('member')} className={`px-5 py-2 rounded-full text-[10px] font-black uppercase ${attTab === 'member' ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-amber-50 text-amber-900'}`}>By member</button><button onClick={() => setAttTab('event')} className={`px-5 py-2 rounded-full text-[10px] font-black uppercase ${attTab === 'event' ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-amber-50 text-amber-900'}`}>By event</button></div>
                    {attTab === 'member' ? (<>
                        <div className="flex flex-col md:flex-row gap-3"><div className="flex items-center gap-2 bg-white border border-amber-100 px-4 py-2 rounded-2xl flex-1"><Search size={16}/><input type="text" placeholder="Search name or ID..." className="bg-transparent outline-none text-[11px] font-black uppercase w-full" value={attSearch} onChange={e => setAttSearch(e.target.value)} /></div><div className="flex gap-2">{[['all', 'All'], ['risk', 'Below ' + ATT_MIN + '%'], ['watch', 'At risk ' + ATT_MIN + '-' + (ATT_WATCH - 1) + '%'], ['good', 'On track']].map(([k, l]) => (<button key={k} onClick={() => setAttFilter(k)} className={`px-4 py-2 rounded-full text-[10px] font-black uppercase ${attFilter === k ? 'bg-amber-500 text-white' : 'bg-white border border-amber-100 text-amber-900'}`}>{l}</button>))}</div></div>
                        {attEvents.length === 0 && <div className="bg-white p-8 rounded-[28px] border border-amber-100 text-center text-xs font-bold text-gray-500 uppercase shadow-md shadow-amber-900/10">No past events with required attendance yet. Mark "attendance required" when creating an event, then take attendance on the event.</div>}
                        <div className="space-y-2">{shown.map(r => { const open = attOpen === r.m.memberId; const low = r.pct !== null && r.pct < ATT_MIN; return (
                            <div key={r.m.memberId} className={`bg-white rounded-2xl border ${low ? 'border-red-200' : 'border-amber-100'}`}>
                                <button onClick={() => setAttOpen(open ? null : r.m.memberId)} className="w-full flex items-center gap-4 p-4 text-left"><div className="flex-1 min-w-0"><p className="font-black text-xs uppercase truncate">{r.m.name}</p><p className="text-[9px] font-bold text-gray-400 uppercase">{r.m.memberId} &middot; {r.m.program || ''}</p></div><div className="hidden sm:block w-32"><div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full ${low ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: (r.pct || 0) + '%' }}></div></div></div><div className="text-right"><p className={`font-black text-sm ${low ? 'text-red-600' : ''}`}>{r.pct === null ? '—' : r.pct + '%'}{r.pct !== null && r.pct >= ATT_MIN && r.pct < ATT_WATCH && <span className="ml-1 text-[8px] font-black uppercase bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded-full">At risk</span>}{low && <span className="ml-1 text-[8px] font-black uppercase bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full">Below</span>}</p><p className="text-[9px] font-bold text-gray-400 uppercase">{r.present} present &middot; {r.absent} absent{r.excused ? ' · ' + r.excused + ' excused' : ''}</p></div><ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`}/></button>
                                {open && (<div className="border-t border-amber-50 p-4 space-y-2">{(r.absent > 0 || low) && (<button onClick={() => startSanctionFor(r.m, r)} className="px-4 py-2 rounded-full bg-[#3E2723] text-[#FDB813] text-[9px] font-black uppercase shadow">Record a sanction for this member</button>)}{r.mine.length === 0 && <p className="text-[10px] font-bold text-gray-400 uppercase">No tracked events yet.</p>}{r.mine.map(x => (<div key={x.ev.id} className="flex items-center gap-3 text-[11px]"><span className={`w-20 text-center px-2 py-1 rounded-full text-[8px] font-black uppercase ${x.present ? 'bg-green-100 text-green-700' : x.excused ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>{x.present ? 'Present' : x.excused ? 'Excused' : 'Unexcused'}</span><span className="flex-1 font-bold uppercase truncate">{x.ev.name}{x.ev.internalMeeting ? ' (meeting)' : ''}</span>{x.excused && excuseReasonFor(x.ev.id, r.m.memberId) && (<span className="text-[9px] font-bold text-blue-700 normal-case truncate max-w-[35%]" title={excuseReasonFor(x.ev.id, r.m.memberId)}>{excuseReasonFor(x.ev.id, r.m.memberId)}</span>)}<span className="text-gray-400 font-bold">{x.ev.startDate}</span>{!x.present && isOfficer && <button onClick={() => handleToggleExcuse(x.ev, r.m.memberId)} className="text-[9px] font-black uppercase text-amber-700 hover:underline">{x.excused ? 'Undo excuse' : 'Mark excused'}</button>}</div>))}</div>)}
                            </div>); })}{shown.length === 0 && attEvents.length > 0 && <p className="text-center text-[11px] font-bold text-gray-400 uppercase py-6">No members match.</p>}</div>
                    </>) : (
                        <div className="space-y-2">{attEvents.length === 0 && <div className="bg-white p-8 rounded-[28px] border border-amber-100 text-center text-xs font-bold text-gray-500 uppercase shadow-md shadow-amber-900/10">No past events with required attendance yet.</div>}{attEvents.map(ev => (<div key={ev.id} className="bg-white p-4 rounded-2xl border border-amber-100 flex items-center gap-4 shadow-md shadow-amber-900/10"><div className="flex-1 min-w-0"><p className="font-black text-xs uppercase truncate">{ev.name}</p><p className="text-[9px] font-bold text-gray-400 uppercase">{ev.startDate}{ev.venue ? ' · ' + ev.venue : ''}</p></div><p className="text-[10px] font-black uppercase text-amber-700">{(ev.attendees || []).length} present</p><button onClick={() => setAttendanceEvent(ev)} className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-[9px] font-black uppercase hover:bg-indigo-200">Open attendance</button></div>))}</div>
                    )}
                </div>); })()}

            {view === 'badgetrack' && (isOfficer || isCare) && (() => {
                const { rows, byBadge } = badgeTrackData; const q = bdgSearch.trim().toLowerCase();
                const shown = rows.filter(r => !q || String(r.m.name).toLowerCase().includes(q) || String(r.m.memberId).toLowerCase().includes(q));
                const specials = (badgeDefs || []).filter(b => b.kind !== 'always'); const totalAwards = rows.reduce((a, r) => a + r.earned.filter(x => x.b.kind !== 'always').length, 0); const withBadge = rows.filter(r => r.earned.some(x => x.b.kind !== 'always')).length;
                return (
                <div className="space-y-6 animate-fadeIn text-[#3E2723]">
                    <div><h3 className="font-serif text-4xl font-black uppercase">Badges Tracker</h3><p className="text-amber-600 font-bold text-xs uppercase">Member's Care Desk &middot; see who is earning what</p></div>
                    <div className="flex justify-end"><button onClick={() => runReport('badges')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>
                    <div className="grid grid-cols-3 gap-3">{[['Badges', specials.length], ['Awards earned', totalAwards], ['Members with badges', withBadge + ' / ' + rows.length]].map(([l, v]) => (<div key={l} className="bg-white p-5 rounded-[24px] border border-amber-100 text-center shadow-md shadow-amber-900/10"><p className="text-2xl md:text-3xl font-black">{v}</p><p className="text-[9px] font-black uppercase text-gray-500 mt-1">{l}</p></div>))}</div>
                    <div className="flex gap-2"><button onClick={() => setBdgTab('member')} className={`px-5 py-2 rounded-full text-[10px] font-black uppercase ${bdgTab === 'member' ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-amber-50 text-amber-900'}`}>By member</button><button onClick={() => setBdgTab('badge')} className={`px-5 py-2 rounded-full text-[10px] font-black uppercase ${bdgTab === 'badge' ? 'bg-[#3E2723] text-[#FDB813]' : 'bg-amber-50 text-amber-900'}`}>By badge</button></div>
                    {bdgTab === 'member' ? (<>
                        <div className="flex items-center gap-2 bg-white border border-amber-100 px-4 py-2 rounded-2xl"><Search size={16}/><input type="text" placeholder="Search name or ID..." className="bg-transparent outline-none text-[11px] font-black uppercase w-full" value={bdgSearch} onChange={e => setBdgSearch(e.target.value)} /></div>
                        <div className="space-y-2">{shown.map(r => { const open = bdgOpen === r.m.memberId; const got = r.earned.filter(x => x.b.kind !== 'always'); return (
                            <div key={r.m.memberId} className="bg-white rounded-2xl border border-amber-100">
                                <button onClick={() => setBdgOpen(open ? null : r.m.memberId)} className="w-full flex items-center gap-3 p-4 text-left"><div className="flex-1 min-w-0"><p className="font-black text-xs uppercase truncate">{r.m.name}</p><p className="text-[9px] font-bold text-gray-400 uppercase">{r.m.memberId}</p></div><div className="flex gap-1 flex-wrap justify-end max-w-[45%]">{got.slice(0, 8).map(x => <span key={x.b.id} title={x.b.name} className="text-lg">{x.b.icon}</span>)}{got.length === 0 && <span className="text-[9px] font-black uppercase text-gray-300">None yet</span>}</div><span className="text-[10px] font-black uppercase bg-amber-100 text-amber-800 px-2 py-1 rounded-full">{got.length}</span><ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`}/></button>
                                {open && (<div className="border-t border-amber-50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">{r.st.filter(x => x.b.kind !== 'always').map(x => (<div key={x.b.id} className={`flex items-center gap-3 p-3 rounded-xl border ${x.earned ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-100'}`}><span className={`text-2xl ${x.earned ? '' : 'grayscale opacity-40'}`}>{x.b.icon}</span><div className="flex-1 min-w-0"><p className="text-[11px] font-black uppercase truncate">{x.b.name}</p><p className="text-[9px] font-bold text-gray-400 uppercase">{x.earned ? 'Earned' : (x.note || 'Not yet')}</p></div>{isOfficer && (x.b.kind === 'manual' || (x.b.kind === 'category' && String(r.m.positionCategory || '').toLowerCase() !== String(x.b.value || '').toLowerCase())) && (<button onClick={() => handleToggleBadgeAward(r.m, x.b, !x.earned)} className="text-[9px] font-black uppercase text-amber-700 hover:underline">{x.earned ? 'Remove' : 'Award'}</button>)}</div>))}</div>)}
                            </div>); })}{shown.length === 0 && <p className="text-center text-[11px] font-bold text-gray-400 uppercase py-6">No members found.</p>}</div>
                    </>) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{byBadge.filter(x => x.b.kind !== 'always').map(({ b, holders }) => (<details key={b.id} className="bg-white rounded-2xl border border-amber-100 p-4 shadow-md shadow-amber-900/10"><summary className="cursor-pointer flex items-center gap-3 list-none"><span className="text-3xl">{b.icon}</span><div className="flex-1 min-w-0"><p className="font-black text-xs uppercase">{b.name}</p><p className="text-[10px] font-bold text-gray-500">{b.desc}</p></div><span className="text-[10px] font-black uppercase bg-amber-100 text-amber-800 px-3 py-1 rounded-full">{holders.length} earned</span></summary><p className="mt-3 text-[11px] font-bold text-gray-600">{holders.length ? holders.map(h => h.name).join(', ') : 'Nobody has earned this yet.'}</p></details>))}</div>
                    )}
                </div>); })()}

            {view === 'birthdays' && (isOfficer || isCare) && (() => {
                const { y, m } = bdayCursor; const today = new Date(); const dim = new Date(y, m + 1, 0).getDate(); const first = new Date(y, m, 1).getDay();
                const people = (members || []).filter(mm => mm && mm.birthMonth && mm.birthDay && mm.positionCategory !== 'Blacklisted');
                const byDay = {}; people.filter(mm => Number(mm.birthMonth) - 1 === m).forEach(mm => { const d = Math.min(Number(mm.birthDay), dim); if (!byDay[d]) byDay[d] = []; byDay[d].push(mm); });
                const monthName = new Date(y, m, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
                const shortName = (mm) => String(mm.nickname || (mm.firstName || mm.name || '')).split(' ')[0];
                const upcoming = people.map(mm => { let dt = new Date(today.getFullYear(), Number(mm.birthMonth) - 1, Number(mm.birthDay)); const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate()); if (dt < t0) dt = new Date(today.getFullYear() + 1, Number(mm.birthMonth) - 1, Number(mm.birthDay)); return { mm, dt, days: Math.round((dt - t0) / 86400000) }; }).filter(x => x.days <= 30).sort((a, b) => a.days - b.days);
                const cells = []; for (let i = 0; i < first; i++) cells.push(null); for (let d = 1; d <= dim; d++) cells.push(d);
                const isToday = (d) => d && y === today.getFullYear() && m === today.getMonth() && d === today.getDate();
                const sel = bdaySel && byDay[bdaySel] ? byDay[bdaySel] : [];
                return (
                <div className="space-y-8 animate-fadeIn text-[#3E2723] max-w-4xl">
                    <div className="pb-6 border-b border-amber-900/10"><h3 className="font-serif text-4xl font-black uppercase">Birthdays</h3><p className="text-amber-500 font-black uppercase text-[10px]">For officers and the Member's Care Committee</p></div>
                    <div className="flex justify-end"><button onClick={() => runReport('birthdays')} className="flex items-center gap-2 bg-white border border-amber-200 px-4 py-2 rounded-full text-[10px] font-black uppercase hover:bg-amber-50"><Download size={14}/> Download CSV</button></div>
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <button onClick={() => { setBdaySel(null); setBdayCursor(m === 0 ? { y: y - 1, m: 11 } : { y, m: m - 1 }); }} className="p-2 rounded-lg border border-amber-900/20 hover:bg-amber-50" aria-label="Previous month"><ChevronLeft size={16}/></button>
                            <div className="text-center"><p className="font-serif text-2xl font-black uppercase">{monthName}</p><button onClick={() => { setBdaySel(null); setBdayCursor({ y: today.getFullYear(), m: today.getMonth() }); }} className="text-[10px] font-black uppercase text-amber-600">Today</button></div>
                            <button onClick={() => { setBdaySel(null); setBdayCursor(m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }); }} className="p-2 rounded-lg border border-amber-900/20 hover:bg-amber-50" aria-label="Next month"><ChevronRight size={16}/></button>
                        </div>
                        <div className="grid grid-cols-7 text-center text-[9px] font-black uppercase text-gray-400 pb-1">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d}>{d}</div>)}</div>
                        <div className="grid grid-cols-7 border-t border-l border-amber-900/10">
                            {cells.map((d, i) => { const list = d ? (byDay[d] || []) : []; return (
                                <button key={i} disabled={!d} onClick={() => setBdaySel(d === bdaySel ? null : d)} className={`min-h-[64px] md:min-h-[88px] p-1 text-left border-r border-b border-amber-900/10 align-top ${d ? 'hover:bg-amber-50' : 'bg-transparent'} ${bdaySel === d ? 'bg-amber-100' : ''}`}>
                                    {d && <span className={`inline-flex items-center justify-center text-[10px] font-black w-5 h-5 rounded-full ${isToday(d) ? 'bg-[#3E2723] text-[#FDB813]' : 'text-gray-500'}`}>{d}</span>}
                                    <span className="hidden md:block">{list.slice(0, 2).map(mm => <span key={mm.memberId} className="block truncate text-[9px] font-bold text-amber-800 leading-tight">🎂 {shortName(mm)}</span>)}{list.length > 2 && <span className="block text-[9px] font-black text-gray-400">+{list.length - 2} more</span>}</span>
                                    {list.length > 0 && <span className="md:hidden block text-[9px] font-black text-amber-700">🎂 {list.length}</span>}
                                </button>); })}
                        </div>
                        {bdaySel && (<div className="mt-4 border-l-2 border-amber-500 pl-4"><p className="text-[10px] font-black uppercase text-gray-400">{new Date(y, m, bdaySel).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</p>{sel.length === 0 ? <p className="text-xs font-bold text-gray-500">No birthdays.</p> : sel.map(mm => <p key={mm.memberId} className="text-sm font-black uppercase">{mm.name} <span className="text-[10px] font-bold text-gray-400 normal-case">{mm.program || ''}</span></p>)}</div>)}
                    </div>
                    <div>
                        <h4 className="font-black uppercase text-sm mb-3">Coming up (next 30 days)</h4>
                        {upcoming.length === 0 ? <p className="text-xs font-bold text-gray-500">No birthdays in the next 30 days.</p> : (
                        <div className="divide-y divide-amber-900/10 border-y border-amber-900/10">{upcoming.map(({ mm, dt, days }) => (<div key={mm.memberId} className="py-3 flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-xs font-black uppercase truncate">{mm.name}</p><p className="text-[10px] font-bold text-gray-400 uppercase">{mm.positionCategory === 'Member' ? 'Member' : (mm.specificTitle || mm.positionCategory)}{mm.program ? ' · ' + mm.program : ''}</p></div><div className="text-right shrink-0"><p className={`text-xs font-black uppercase ${days === 0 ? 'text-red-600' : ''}`}>{days === 0 ? 'Today! 🎉' : days === 1 ? 'Tomorrow' : `In ${days} days`}</p><p className="text-[10px] font-bold text-gray-400">{dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p></div></div>))}</div>)}
                    </div>
                    {people.length === 0 && <p className="text-xs font-bold text-gray-500">No birthdays recorded yet. Members enter their birthday when they sign up.</p>}
                </div>);
            })()}

            {view === 'inventory' && (isOfficer || isCare) && (() => {
                const q = (invSearch || '').trim().toLowerCase();
                const items = (inventory || []).filter(i => i != null);
                const list = items.filter(i => !q || String(i.name || '').toLowerCase().includes(q) || String(i.category || '').toLowerCase().includes(q)).sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
                const isLow = (i) => Number(i.quantity || 0) <= Number(i.reorderLevel || 0);
                const lowCount = items.filter(isLow).length; const totalUnits = items.reduce((n, i) => n + Number(i.quantity || 0), 0);
                const hasLace = items.some(i => /id\s*lace/i.test(String(i.name || '')));
                const openAdd = (preset) => { setEditingInv(null); setInvForm({ ...EMPTY_ITEM, ...(preset || {}) }); setShowInvForm(true); };
                const openEdit = (i) => { setEditingInv(i); setInvForm({ name: i.name || '', category: i.category || '', quantity: String(i.quantity ?? 0), unit: i.unit || 'pcs', reorderLevel: String(i.reorderLevel ?? 0), notes: i.notes || '' }); setShowInvForm(true); };
                const adjust = (i) => { const v = window.prompt(`Adjust "${i.name}" (current ${i.quantity} ${i.unit || ''}).\nEnter a number: positive to add, negative to remove.`, '1'); if (v == null) return; const n = parseInt(v, 10); if (!n) return alert("Please enter a whole number such as 5 or -2."); const why = window.prompt('Reason (optional):', n > 0 ? 'Restocked' : 'Used') || ''; handleAdjustStock(i, n, why); };
                return (
                <div className="space-y-6 animate-fadeIn text-[#3E2723]">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b-4 border-[#3E2723] pb-6">
                        <div className="flex items-center gap-4"><StatIcon icon={Package} variant="amber" /><div><h3 className="font-serif text-4xl font-black uppercase">Inventory</h3><p className="text-amber-500 font-black uppercase text-[10px]">Stock on hand</p></div></div>
                        <div className="flex gap-2 flex-wrap">
                            {!hasLace && <button onClick={() => openAdd({ name: 'ID Lace', category: 'Membership', unit: 'pcs', reorderLevel: '10' })} className="bg-amber-100 text-amber-800 px-4 py-2.5 rounded-2xl font-black text-[10px] uppercase">+ Track ID Lace</button>}
                            <button onClick={() => { const rows = list.map(i => [i.name, i.category, i.quantity, i.unit, i.reorderLevel, isLow(i) ? 'LOW' : 'OK', i.notes || '', i.updatedAt ? getSafeDateString(i.updatedAt) : '']); generateCSV(["Item", "Category", "Quantity", "Unit", "Reorder Level", "Stock", "Notes", "Last Updated"], rows, `LBA_Inventory_${new Date().toISOString().split('T')[0]}.csv`); }} className="bg-green-600 text-white px-4 py-2.5 rounded-2xl font-black text-[10px] uppercase flex items-center gap-1"><FileBarChart size={12}/> CSV</button>
                            <button onClick={() => openAdd()} className="bg-[#3E2723] text-[#FDB813] px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase flex items-center gap-1"><Plus size={14}/> Add Item</button>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3 md:gap-6">
                        <div className="bg-white p-5 rounded-[28px] border border-amber-100 text-center shadow-md shadow-amber-900/10"><p className="text-[9px] font-black uppercase text-gray-400">Items</p><p className="text-2xl font-black">{items.length}</p></div>
                        <div className="bg-white p-5 rounded-[28px] border border-amber-100 text-center shadow-md shadow-amber-900/10"><p className="text-[9px] font-black uppercase text-gray-400">Total Units</p><p className="text-2xl font-black text-amber-600">{totalUnits}</p></div>
                        <div className={`p-5 rounded-[28px] border text-center ${lowCount ? 'bg-red-50 border-red-200' : 'bg-white border-amber-100'}`}><p className="text-[9px] font-black uppercase text-gray-400">Low Stock</p><p className={`text-2xl font-black ${lowCount ? 'text-red-600' : 'text-green-600'}`}>{lowCount}</p></div>
                    </div>
                    {showInvForm && (
                        <form onSubmit={handleSaveInventoryItem} className="bg-white p-6 rounded-[32px] border-4 border-[#3E2723] space-y-4 shadow-md shadow-amber-900/10">
                            <h4 className="font-black uppercase text-sm">{editingInv ? 'Edit Item' : 'Add Item'}</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input required placeholder="Item name (e.g. ID Lace)" className="p-3 border border-amber-200 rounded-xl text-xs font-bold" value={invForm.name} onChange={e => setInvForm({ ...invForm, name: e.target.value })} />
                                <input placeholder="Category (e.g. Membership, Supplies)" className="p-3 border border-amber-200 rounded-xl text-xs font-bold" value={invForm.category} onChange={e => setInvForm({ ...invForm, category: e.target.value })} />
                                <div><label className="text-[9px] font-bold text-gray-400 uppercase ml-1">Quantity on hand</label><input type="number" min="0" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={invForm.quantity} onChange={e => setInvForm({ ...invForm, quantity: e.target.value })} /></div>
                                <div><label className="text-[9px] font-bold text-gray-400 uppercase ml-1">Unit</label><input placeholder="pcs, packs, boxes" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={invForm.unit} onChange={e => setInvForm({ ...invForm, unit: e.target.value })} /></div>
                                <div><label className="text-[9px] font-bold text-gray-400 uppercase ml-1">Reorder level (flag as low at or below)</label><input type="number" min="0" className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={invForm.reorderLevel} onChange={e => setInvForm({ ...invForm, reorderLevel: e.target.value })} /></div>
                                <div><label className="text-[9px] font-bold text-gray-400 uppercase ml-1">Notes</label><input placeholder="Supplier, storage location..." className="w-full p-3 border border-amber-200 rounded-xl text-xs font-bold" value={invForm.notes} onChange={e => setInvForm({ ...invForm, notes: e.target.value })} /></div>
                            </div>
                            <div className="flex gap-2 justify-end"><button type="button" onClick={() => { setShowInvForm(false); setEditingInv(null); }} className="px-5 py-3 rounded-xl text-[10px] font-black uppercase bg-gray-100 text-gray-500">Cancel</button><button type="submit" className="px-6 py-3 rounded-xl text-[10px] font-black uppercase bg-[#3E2723] text-[#FDB813]">Save Item</button></div>
                        </form>
                    )}
                    <div className="flex items-center gap-2 bg-white border border-amber-100 px-4 py-3 rounded-2xl"><Search size={16}/><input type="text" placeholder="Search items..." className="bg-transparent outline-none text-[11px] font-black uppercase w-full" value={invSearch} onChange={e => setInvSearch(e.target.value)} /></div>
                    <div className="space-y-3">
                        {list.length === 0 ? (<p className="text-center py-12 text-[11px] font-black uppercase text-gray-400">{items.length === 0 ? 'No items yet. Tap Add Item to start tracking stock.' : 'No items match your search.'}</p>) : list.map(i => {
                            const last = (i.history || [])[(i.history || []).length - 1];
                            return (
                            <div key={i.id} className={`bg-white p-5 rounded-[28px] border-2 flex flex-col md:flex-row md:items-center gap-4 ${isLow(i) ? 'border-red-200' : 'border-amber-100'}`}>
                                <div className="flex-1 min-w-0">
                                    <p className="font-black uppercase text-sm truncate">{i.name}</p>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase">{i.category || 'General'} · reorder at {i.reorderLevel ?? 0}</p>
                                    {i.notes && <p className="text-[10px] text-gray-500 mt-1">{i.notes}</p>}
                                    {last && <p className="text-[9px] text-gray-400 mt-1">Last: {last.change > 0 ? '+' : ''}{last.change} · {last.reason} · {last.by} · {formatDate(last.at)}</p>}
                                </div>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => handleAdjustStock(i, -1, 'Quick adjust')} className="w-9 h-9 rounded-full bg-gray-100 font-black text-lg hover:bg-gray-200" aria-label="Remove one">−</button>
                                    <div className="text-center min-w-[64px]"><p className={`text-2xl font-black leading-none ${isLow(i) ? 'text-red-600' : ''}`}>{i.quantity ?? 0}</p><p className="text-[9px] font-bold text-gray-400 uppercase">{i.unit || 'pcs'}</p></div>
                                    <button onClick={() => handleAdjustStock(i, 1, 'Quick adjust')} className="w-9 h-9 rounded-full bg-gray-100 font-black text-lg hover:bg-gray-200" aria-label="Add one">+</button>
                                </div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    {isLow(i) && <span className="bg-red-100 text-red-700 text-[8px] font-black uppercase px-3 py-1 rounded-full">Low Stock</span>}
                                    <button onClick={() => adjust(i)} className="bg-amber-50 text-amber-700 px-3 py-2 rounded-xl text-[9px] font-black uppercase">Adjust</button>
                                    <button onClick={() => openEdit(i)} className="bg-amber-50 text-amber-600 p-2 rounded-lg" title="Edit"><Pen size={14}/></button>
                                    {isSuperAdmin && <button onClick={() => handleDeleteInventoryItem(i)} className="bg-red-50 text-red-500 p-2 rounded-lg" title="Delete"><Trash2 size={14}/></button>}
                                </div>
                            </div>);
                        })}
                    </div>
                </div>);
            })()}

            {view === 'members' && isOfficer && (
                <div className="space-y-6 animate-fadeIn text-[#3E2723]">
                    {isSuperAdmin && (<div className="bg-red-50 border-2 border-red-200 rounded-[32px] p-6 flex flex-col md:flex-row md:items-center gap-4 justify-between"><div><p className="font-black uppercase text-xs text-red-700 flex items-center gap-2"><Lock size={14}/> Login security</p><p className="text-[11px] text-red-900/80 mt-1">{(members || []).filter(m => m && m.password).length} member(s) still have a readable password stored. Run this once to move everyone to secure login and erase stored passwords.</p>{migMsg && <p className="text-[11px] font-bold mt-2 text-red-900">{migMsg}</p>}{(members || []).filter(m => m && m.password).length > 0 && (<div className="mt-3 space-y-1">{(members || []).filter(m => m && m.password).map(m => (<div key={m.id || m.memberId} className="flex items-center gap-2 text-[10px] font-bold text-red-900 bg-white/70 rounded-lg px-3 py-1"><span className="flex-1 min-w-0 truncate">{m.name} &middot; {m.id || m.memberId}{migFails[m.id || m.memberId] ? ' · ' + migFails[m.id || m.memberId] : ''}</span><button onClick={() => handleResetPassword(m.id || m.memberId, m.email, m.name)} className="shrink-0 text-[9px] font-black uppercase underline">Reset instead</button><button onClick={() => handleFixMemberId(m)} className="shrink-0 text-[9px] font-black uppercase underline text-blue-700">Fix ID</button><button onClick={() => setConfirmDelete({ mid: m.id || m.memberId, name: m.name })} className="shrink-0 text-[9px] font-black uppercase underline text-red-600">Delete</button></div>))}</div>)}</div><button disabled={migBusy} onClick={handleMigratePasswords} className="bg-red-600 text-white px-6 py-3 rounded-2xl font-black uppercase text-[10px] hover:bg-red-700 disabled:opacity-50">{migBusy ? 'Working...' : 'Secure all passwords'}</button></div>)}
                    <div className="bg-white p-6 rounded-[40px] border border-amber-100 flex justify-between items-center flex-col md:flex-row gap-4 shadow-md shadow-amber-900/10">
                        <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl w-full md:w-auto"><Search size={16}/><input type="text" placeholder="Search..." className="bg-transparent outline-none text-[10px] font-black uppercase w-full" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)}/></div>
                        <div className="flex gap-2 w-full md:w-auto justify-end">
                            <select className="bg-white border border-amber-100 text-[9px] font-black uppercase px-2 rounded-xl outline-none" value={exportFilter} onChange={e => setExportFilter(e.target.value)}><option value="all">All</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="officers">Officers</option><option value="committee">Committee</option><option value="lace_issued">ID Lace Issued</option><option value="lace_pending">ID Lace Pending</option></select>
                            <button onClick={handleExportCSV} className="bg-green-600 text-white px-5 py-2.5 rounded-2xl font-black text-[9px] uppercase flex items-center gap-1"><FileBarChart size={12}/> CSV</button>
                            <button onClick={handleBulkEmail} className="bg-blue-500 text-white px-5 py-2.5 rounded-2xl font-black text-[9px] uppercase">Email</button>
                            {isSuperAdmin && (
                                <>
                                    <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleBulkImportCSV} />
                                    <button onClick={()=>fileInputRef.current.click()} className="bg-indigo-500 text-white px-5 py-2.5 rounded-2xl font-black text-[9px] uppercase">Import</button>
                                </>
                            )}
                        </div>
                    </div>
                    
                    <div className="md:hidden space-y-4">
                        {paginatedRegistry && paginatedRegistry.map(m => (
                            <div key={m?.memberId || Math.random()} className={`bg-white p-6 rounded-[32px] border border-amber-100 shadow-md shadow-amber-900/10 ${m?.status !== 'active' ? 'opacity-70 grayscale' : ''}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3"><img src={avatarSrc(m)} className="w-10 h-10 rounded-full object-cover border-2 border-[#3E2723]" alt="avatar"/><div><p className="font-black text-xs uppercase">{m?.name || 'Unknown'} {m?.role === 'superadmin' && <ShieldCheck size={12} className="inline text-purple-600"/>}</p><p className="text-[10px] font-mono text-gray-500">{m?.memberId || 'No ID'}</p></div></div>
                                    <button onClick={()=>toggleSelectBarista(m?.memberId)}>{selectedBaristas.includes(m?.memberId) ? <CheckCircle2 size={20} className="text-[#FDB813]"/> : <div className="w-5 h-5 border-2 border-amber-100 rounded-full"></div>}</button>
                                </div>
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div><label className="text-[8px] font-bold text-gray-400 uppercase">Category</label><select className="w-full bg-amber-50 text-[10px] font-black p-2 rounded-lg outline-none uppercase disabled:opacity-50" value={m?.positionCategory || "Member"} onChange={e=>handleUpdatePosition(m.memberId, e.target.value, m.specificTitle, m.committee)} disabled={!isSuperAdmin}>{POSITION_CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
                                        <div><label className="text-[8px] font-bold text-gray-400 uppercase">Title</label><select className="w-full bg-white border border-amber-100 text-[10px] font-black p-2 rounded-lg outline-none uppercase disabled:opacity-50" value={m?.specificTitle || "Member"} onChange={e=>handleUpdatePosition(m.memberId, m.positionCategory, e.target.value, m.committee)} disabled={!isSuperAdmin}><option value="Member">Member</option><option value="Faculty Adviser">Faculty Adviser</option><option value="Org Adviser">Org Adviser</option>{OFFICER_TITLES.map(t=><option key={t} value={t}>{t}</option>)}{COMMITTEE_TITLES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                                    </div>
                                    {m?.positionCategory === 'Committee' && (<div><label className="text-[8px] font-bold text-indigo-400 uppercase">Committee Dept</label><select className="w-full bg-indigo-50 text-indigo-900 text-[10px] font-black p-2 rounded-lg outline-none uppercase disabled:opacity-50" value={m?.committee || ""} onChange={e=>handleUpdatePosition(m.memberId, m.positionCategory, m.specificTitle, e.target.value)} disabled={!isSuperAdmin}><option value="">Select Dept...</option>{COMMITTEES_INFO.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>)}
                                </div>
                                {m?.phone && <p className="mb-2 text-[10px] font-bold text-gray-500">&#9742; {m.phone}</p>}
                                <div className="flex items-center justify-between mb-3 text-[9px] font-black uppercase"><span className="text-gray-400">ID Lace{m?.studentId ? ' · ' + m.studentId : ''}</span><button onClick={() => handleToggleIdLace(m)} title={m?.idLaceIssued ? ('Issued ' + formatDate(m.idLaceIssuedAt) + (m.idLaceIssuedBy ? ' by ' + m.idLaceIssuedBy : '')) : 'Mark ID lace as issued'} className={'px-2 py-1 rounded-full text-[8px] font-black uppercase ' + (m?.idLaceIssued ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400 hover:bg-amber-100 hover:text-amber-700')}>{m?.idLaceIssued ? 'Issued ✓' : 'Pending'}</button></div>
                                <div className="mt-4 pt-4 border-t border-amber-50 flex justify-between items-center">
                                    <button onClick={() => isSuperAdmin && handleToggleStatus(m.memberId, m.status)} className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase ${m?.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'}`} disabled={!isSuperAdmin}>{m?.status === 'active' ? (m?.membershipType || 'ACTIVE') : 'EXPIRED'}</button>
                                    <div className="flex gap-2">
                                        <button onClick={() => { setAccoladeText(""); setShowAccoladeModal({ id: m.id, memberId: m.memberId, currentAccolades: m?.accolades || [] }); }} className="bg-yellow-50 text-yellow-600 p-2 rounded-lg"><Trophy size={16}/></button>
                                        <button onClick={() => handleResetPassword(m.memberId, m.email, m.name)} className="text-blue-500 p-2 hover:bg-blue-50 rounded-lg" title="Reset Password"><RefreshCcw size={16}/></button>
                                        {isSuperAdmin && (
                                            <>
                                                <button onClick={() => handleToggleSuperAdmin(m.memberId, m.role, m.name)} className={`p-2 rounded-lg ${m.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-400 hover:bg-purple-50 hover:text-purple-600'}`} title={m.role === 'superadmin' ? 'Revoke Admin' : 'Make Admin'}><ShieldCheck size={16}/></button>
                                                <button onClick={() => { setEditingMember(m); setEditMemberForm({ joinedDate: getSafeDateString(m.joinedDate), guideFor: m.guideFor || '', guideStart: m.guideStart || '', guideEnd: m.guideEnd || '' }); }} className="bg-amber-50 text-amber-600 p-2 rounded-lg"><Pen size={16}/></button>
                                                <button onClick={()=>initiateRemoveMember(m.memberId, m.name)} className="bg-red-50 text-red-500 p-2 rounded-lg"><Trash2 size={16}/></button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="hidden md:block bg-white rounded-[40px] border border-amber-100 shadow-xl overflow-hidden">
                        <table className="w-full text-left uppercase table-fixed">
                            <thead className="bg-[#3E2723] text-white font-serif tracking-widest">
                                <tr className="text-[10px]">
                                    <th className="p-4 w-12 text-center"><button onClick={toggleSelectAll}>{selectedBaristas.length === (paginatedRegistry?.length || 0) && selectedBaristas.length > 0 ? <CheckCircle2 size={16} className="text-[#FDB813]"/> : <Plus size={16}/>}</button></th>
                                    <th className="p-4 w-1/4">Barista</th>
                                    <th className="p-4 w-32 text-center">ID</th>
                                    <th className="p-4 w-24 text-center">ID Lace</th>
                                    <th className="p-4 w-24 text-center">Status</th>
                                    <th className="p-4 w-40 text-center">Designation</th>
                                    <th className="p-4 w-40 text-right">Manage</th>
                                </tr>
                            </thead>
                            <tbody className="text-[#3E2723] divide-y divide-amber-50">
                                {paginatedRegistry && paginatedRegistry.map(m => (
                                <tr key={m?.memberId || Math.random()} className={`hover:bg-amber-50/50 ${m?.status !== 'active' ? 'opacity-50 grayscale' : ''}`}>
                                    <td className="p-4 text-center"><button onClick={()=>toggleSelectBarista(m?.memberId)}>{selectedBaristas.includes(m?.memberId) ? <CheckCircle2 size={18} className="text-[#FDB813]"/> : <div className="w-4 h-4 border-2 border-amber-100 rounded-md mx-auto"></div>}</button></td>
                                    <td className="py-4 px-4"><div className="flex items-center gap-4"><img src={avatarSrc(m)} className="w-8 h-8 rounded-full object-cover border-2 border-[#3E2723]" alt="avatar" /><div className="min-w-0"><p className="font-black text-xs truncate">{m?.name || 'Unknown'} {m?.role === 'superadmin' && <ShieldCheck size={12} className="inline text-purple-600"/>}</p><p className="text-[8px] opacity-60 truncate">"{m?.nickname || m?.program || ''}"</p><div className="flex flex-wrap gap-1 mt-1">{Array.isArray(m?.accolades) && m.accolades.map((acc, i) => (<span key={i} title={acc} className="text-[8px] bg-yellow-100 text-yellow-700 px-1 rounded cursor-help">🏆</span>))}</div></div></div></td>
                                    <td className="text-center font-mono font-black text-xs">{m?.memberId || 'N/A'}{m?.studentId && <span className="block text-[8px] font-bold text-gray-400 normal-case">{m.studentId}</span>}</td>
                                    <td className="text-center"><button onClick={() => handleToggleIdLace(m)} title={m?.idLaceIssued ? ('Issued ' + formatDate(m.idLaceIssuedAt) + (m.idLaceIssuedBy ? ' by ' + m.idLaceIssuedBy : '')) : 'Mark ID lace as issued'} className={'px-2 py-1 rounded-full text-[8px] font-black uppercase ' + (m?.idLaceIssued ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400 hover:bg-amber-100 hover:text-amber-700')}>{m?.idLaceIssued ? 'Issued ✓' : 'Pending'}</button></td>
                                    <td className="text-center font-black text-[10px] uppercase">
                                        <button onClick={() => isSuperAdmin && handleToggleStatus(m.memberId, m.status)} className={`px-2 py-1 rounded-full cursor-pointer hover:opacity-80 transition-opacity disabled:cursor-default ${m?.status === 'active' ? (m?.membershipType === 'new' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700') : 'bg-gray-200 text-gray-500'}`} disabled={!isSuperAdmin}>{m?.status === 'active' ? (m?.membershipType || 'ACTIVE') : 'EXPIRED'}</button>
                                    </td>
                                    <td className="text-center py-2">
                                        <div className="flex flex-col gap-1 items-center">
                                            <select className="bg-amber-50 text-[8px] font-black p-1 rounded outline-none w-32 disabled:opacity-50" value={m?.positionCategory || "Member"} onChange={e=>handleUpdatePosition(m.memberId, e.target.value, m.specificTitle, m.committee)} disabled={!isSuperAdmin}>{POSITION_CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}</select>
                                            <select className="bg-white border border-amber-100 text-[8px] font-black p-1 rounded outline-none w-32 disabled:opacity-50" value={m?.specificTitle || "Member"} onChange={e=>handleUpdatePosition(m.memberId, m.positionCategory, e.target.value, m.committee)} disabled={!isSuperAdmin}><option value="Member">Member</option><option value="Faculty Adviser">Faculty Adviser</option><option value="Org Adviser">Org Adviser</option>{OFFICER_TITLES.map(t=><option key={t} value={t}>{t}</option>)}{COMMITTEE_TITLES.map(t=><option key={t} value={t}>{t}</option>)}</select>
                                            {m?.positionCategory === 'Committee' && (
                                                <select className="bg-indigo-50 border border-indigo-200 text-indigo-800 text-[8px] font-black p-1 rounded outline-none w-32 focus:ring-1 focus:ring-indigo-400 disabled:opacity-50" value={m?.committee || ""} onChange={e=>handleUpdatePosition(m.memberId, m.positionCategory, m.specificTitle, e.target.value)} disabled={!isSuperAdmin}><option value="">Select Dept...</option>{COMMITTEES_INFO.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
                                            )}
                                        </div>
                                    </td>
                                    <td className="text-right p-4">
                                        <div className="flex items-center justify-end gap-1">
                                            <button onClick={() => { setAccoladeText(""); setShowAccoladeModal({ id: m.id, memberId: m.memberId, currentAccolades: m?.accolades || [] }); }} className="text-yellow-500 p-2 hover:bg-yellow-50 rounded-lg" title="Award Accolade"><Trophy size={14}/></button>
                                            <button onClick={() => handleResetPassword(m.memberId, m.email, m.name)} className="text-blue-500 p-2 hover:bg-blue-50 rounded-lg" title="Reset Password"><RefreshCcw size={14}/></button>
                                            {isSuperAdmin && (
                                                <>
                                                    <button onClick={() => handleToggleSuperAdmin(m.memberId, m.role, m.name)} className={`p-2 rounded-lg ${m.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'text-gray-400 hover:bg-purple-50 hover:text-purple-600'}`} title={m.role === 'superadmin' ? 'Revoke Admin' : 'Make Admin'}><ShieldCheck size={14}/></button>
                                                    <button onClick={() => { setEditingMember(m); setEditMemberForm({ joinedDate: getSafeDateString(m.joinedDate), guideFor: m.guideFor || '', guideStart: m.guideStart || '', guideEnd: m.guideEnd || '' }); }} className="text-amber-500 p-2 hover:bg-amber-50 rounded-lg" title="Edit Member Details"><Pen size={14}/></button>
                                                    <button onClick={()=>initiateRemoveMember(m.memberId, m.name)} className="text-red-500 p-2 hover:bg-red-50 rounded-lg"><Trash2 size={14}/></button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-between items-center bg-white p-4 rounded-[24px] border border-amber-100 shadow-md shadow-amber-900/10 mt-4">
                        <button onClick={prevPage} disabled={currentPage === 1} className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-black uppercase text-[10px] disabled:opacity-50 hover:bg-gray-200 transition-colors">Previous</button>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Page <span className="text-[#3E2723] text-xs">{currentPage}</span> of {totalPages || 1}</span>
                        <button onClick={nextPage} disabled={currentPage === totalPages || !totalPages} className="px-6 py-3 bg-[#3E2723] text-[#FDB813] rounded-xl font-black uppercase text-[10px] disabled:opacity-50 hover:bg-black transition-colors">Next</button>
                    </div>
                </div>
            )}

         {view === 'reports' && isSuperAdmin && (
        !financialStats || !hubSettings || !secureKeys ? (
          /* LOADING STATE */
          <div className="flex flex-col items-center justify-center p-20 space-y-4">
            <div className="w-12 h-12 border-4 border-[#3E2723] border-t-amber-500 rounded-full animate-spin"></div>
            <p className="font-black uppercase text-[10px] text-amber-800 animate-pulse">
              Heating up the roaster... (Loading Data)
            </p>
          </div>
        ) : (
          /* ACTUAL TERMINAL */
          <div className="divide-y divide-amber-900/10 animate-fadeIn text-[#3E2723] max-w-5xl">
            <div className="flex items-center gap-4 pb-8">
              <div>
                <h3 className="font-serif text-4xl font-black uppercase">Terminal</h3>
                <p className="text-amber-500 font-black uppercase text-[10px]">The Control Roaster</p>
              </div>
            </div>

            <div className="py-4 flex gap-2 overflow-x-auto custom-scrollbar">{[['overview', 'Overview'], ['badges', 'Badges'], ['finance', 'Finance'], ['security', 'Security'], ['applications', 'Applications'], ['log', 'Activity Log'], ['system', 'System']].map(([k, l]) => (<button key={k} onClick={() => setTermTab(k)} className={`shrink-0 px-5 py-2 rounded-full text-[10px] font-black uppercase transition-all ${termTab === k ? 'bg-[#3E2723] text-[#FDB813] shadow' : 'bg-amber-50 text-amber-900 hover:bg-amber-100'}`}>{l}{k === 'applications' && pendingAppCount > 0 && <span className="ml-2 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[9px] font-black animate-pulse">{pendingAppCount}</span>}</button>))}</div>
            {termTab === 'badges' && (<>
            <div className="py-8 space-y-6">
              <div><h4 className="font-black uppercase text-sm flex items-center gap-2"><Trophy size={16} className="text-amber-500"/> Badge Manager</h4><p className="text-[10px] font-bold text-gray-500 uppercase mt-1">Create badges and set the rule for earning them. Members see these on their profile.</p></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(badgeDefs || []).map(b => (<div key={b.id} className="flex items-start gap-3 p-4 bg-white rounded-2xl border border-amber-100 shadow-md shadow-amber-900/10"><div className="text-2xl">{b.icon}</div><div className="flex-1 min-w-0"><p className="font-black text-xs uppercase">{b.name}</p><p className="text-[10px] text-gray-500 font-bold mt-0.5">{b.desc}</p><p className="text-[9px] font-black uppercase text-amber-700 mt-1">{(BADGE_KINDS.find(k => k.id === b.kind) || {}).label}{b.value !== '' && b.value != null && b.kind !== 'manual' ? ` · ${b.value}` : ''}</p></div><div className="flex flex-col gap-1"><button onClick={() => { setBadgeForm({ id: b.id, name: b.name, icon: b.icon, desc: b.desc, kind: b.kind, value: b.value }); }} className="text-[9px] font-black uppercase text-amber-700 hover:underline">Edit</button><button onClick={() => handleDeleteBadge(b)} className="text-[9px] font-black uppercase text-red-500 hover:underline">Delete</button></div></div>))}
              </div>
              <form onSubmit={handleSaveBadge} className="bg-amber-50 p-5 rounded-2xl border border-amber-100 space-y-3">
                <p className="text-[10px] font-black uppercase text-amber-800">{badgeForm.id ? 'Edit badge' : 'Add a new badge'}</p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <input type="text" placeholder="Badge name" className="p-3 border rounded-xl text-xs font-bold md:col-span-2" value={badgeForm.name} onChange={e => setBadgeForm({ ...badgeForm, name: e.target.value })} />
                  <input type="text" placeholder="Icon (an emoji, e.g. 🏅)" className="p-3 border rounded-xl text-xs font-bold" value={badgeForm.icon} onChange={e => setBadgeForm({ ...badgeForm, icon: e.target.value })} />
                  <select className="p-3 border rounded-xl text-xs font-bold" value={badgeForm.kind} onChange={e => setBadgeForm({ ...badgeForm, kind: e.target.value, value: '' })}>{BADGE_KINDS.map(k => <option key={k.id} value={k.id}>{k.label}</option>)}</select>
                </div>
                <input type="text" placeholder="How to earn it (shown to members), e.g. Join 20 volunteer shifts." className="w-full p-3 border rounded-xl text-xs font-bold" value={badgeForm.desc} onChange={e => setBadgeForm({ ...badgeForm, desc: e.target.value })} />
                {['years', 'volunteer', 'modules'].includes(badgeForm.kind) && (<input type="number" min="1" placeholder={(BADGE_KINDS.find(k => k.id === badgeForm.kind) || {}).hint} className="w-full p-3 border rounded-xl text-xs font-bold" value={badgeForm.value} onChange={e => setBadgeForm({ ...badgeForm, value: e.target.value })} />)}
                {badgeForm.kind === 'category' && (<select className="w-full p-3 border rounded-xl text-xs font-bold" value={badgeForm.value} onChange={e => setBadgeForm({ ...badgeForm, value: e.target.value })}><option value="">Choose position category</option>{['Member', 'Officer', 'Committee', 'Execomm', 'Alumni'].map(c => <option key={c} value={c}>{c}</option>)}</select>)}
                {badgeForm.kind === 'manual' && (<p className="text-[10px] font-bold text-amber-800">Manual badge: an officer awards it with "Give Accolade" in the Registry, typing exactly "{badgeForm.name || 'the badge name'}".</p>)}
                <div className="flex gap-2 flex-wrap"><button type="submit" disabled={badgeBusy} className="bg-[#3E2723] text-[#FDB813] px-6 py-3 rounded-xl font-black uppercase text-[10px] disabled:opacity-50">{badgeBusy ? 'Saving...' : (badgeForm.id ? 'Update badge' : 'Add badge')}</button>{badgeForm.id && <button type="button" onClick={() => setBadgeForm({ id: '', name: '', icon: '', desc: '', kind: 'manual', value: '' })} className="bg-white border px-6 py-3 rounded-xl font-black uppercase text-[10px]">Cancel</button>}<button type="button" onClick={handleResetBadges} className="ml-auto text-[10px] font-black uppercase text-red-500 hover:underline">Reset to original badges</button></div>
              </form>
            </div>

            </>)}
{termTab === 'overview' && (<>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 md:divide-x divide-amber-900/10 py-8">
              <div className="px-4 py-2 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Total</p>
                <p className="text-2xl font-black text-[#3E2723]">{(financialStats?.totalPaid || 0) + (financialStats?.exemptCount || 0)}</p>
              </div>
              <div className="px-4 py-2 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Paid</p>
                <p className="text-2xl font-black text-green-600">{financialStats?.totalPaid || 0}</p>
              </div>
              <div className="px-4 py-2 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Exempt</p>
                <p className="text-2xl font-black text-blue-600">{financialStats?.exemptCount || 0}</p>
              </div>
              <div className="px-4 py-2 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Apps</p>
                <p className="text-2xl font-black text-purple-600">{(committeeApps || []).filter(a => !['accepted','denied'].includes(a.status)).length}</p>
              </div>
            </div>

        {/* MEMBERS CARE SNAPSHOT */}
        {(() => {
            const all = (members || []).filter(m => m != null && m.positionCategory !== 'Blacklisted');
            const active = all.filter(m => m.status === 'active').length; const issued = all.filter(m => m.idLaceIssued).length;
            const lowStock = (inventory || []).filter(i => i && Number(i.quantity || 0) <= Number(i.reorderLevel || 0)).length;
            const cell = (label, val, tone) => (<div className="text-center px-2"><p className="text-[9px] font-black uppercase text-gray-400">{label}</p><p className={`text-2xl font-black ${tone || ''}`}>{val}</p></div>);
            return (
            <div className="py-8">
                <div className="flex items-center justify-between mb-6"><h4 className="font-black uppercase text-sm flex items-center gap-2"><Users size={18}/> Member’s Care Snapshot</h4><span className="text-amber-600 text-[10px] font-black">LIVE</span></div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-y-6 md:divide-x divide-amber-900/10">
                    {cell('Members', all.length)}{cell('Active', active, 'text-green-600')}{cell('Expired', all.length - active, 'text-gray-500')}{cell('ID Lace Issued', `${issued}/${all.length}`, 'text-amber-600')}{cell('Low Stock Items', lowStock, lowStock ? 'text-red-600' : 'text-green-600')}
                </div>
            </div>);
        })()}

        </>)}
{termTab === 'finance' && (<>
        <div className="py-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-6"><Banknote size={32}/><div className="leading-tight"><h4 className="font-serif text-2xl font-black uppercase">Daily Cash Key</h4><p className="text-[10px] font-black uppercase opacity-60">Verification Code</p></div></div>
                <div className="flex items-center gap-3"><div className="font-mono text-4xl font-black tracking-widest">{currentDailyKey || "----"}</div><button onClick={handleRotateDailyKey} title="Generate a new cash key" className="p-3 rounded-lg border border-amber-900/20 hover:bg-amber-50"><RefreshCcw size={18}/></button></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                        <p className="text-[10px] font-black uppercase text-amber-800">GCash Number: <span className="font-mono">{hubSettings?.gcashNumber}</span></p>
                        <input type="text" placeholder="Update GCash..." className="w-full mt-2 p-2 bg-transparent border-b border-amber-900/20 text-xs font-bold outline-none" value={newGcashNumber} onChange={(e) => setNewGcashNumber(e.target.value)} />
                    </div>
                    <button onClick={async () => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'ops'), { gcashNumber: newGcashNumber }); setNewGcashNumber(''); }} className="p-3 rounded-lg border border-amber-900/20 hover:bg-amber-50 font-black uppercase text-[10px]"><RefreshCcw size={16}/></button>
                </div>

                <button onClick={() => {
                    const headers = ["Name", "ID", "Type", "Status", "Ref No", "Date"];
                    const rows = members.filter(m => m.paymentStatus === 'paid').map(m => [m.name, m.memberId, m.membershipType, m.paymentStatus, m.paymentDetails?.refNo || 'N/A', formatDate(m.joinedDate)]);
                    generateCSV(headers, rows, `LBA_Finance_${new Date().toLocaleDateString()}.csv`);
                }} className="text-green-700 border border-green-700/30 px-6 py-3 rounded-lg font-black uppercase text-xs flex items-center justify-center gap-3 hover:bg-green-50">
                    <Download size={20}/> Export Financial Report
                </button>
            </div>
        </div>
        
        </>)}
{termTab === 'security' && (<>
        <div className="py-8">
            <div className="flex justify-between items-center mb-6"><h4 className="font-serif text-2xl font-black uppercase">Security Vault</h4><Lock size={20} className="text-amber-600"/></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className=""><span className="text-[10px] font-black uppercase text-gray-400 block mb-1">Officer Key</span><span className="font-mono text-xl font-black text-[#3E2723] tracking-wider">{secureKeys?.officerKey || "N/A"}</span></div>
                <div className=""><span className="text-[10px] font-black uppercase text-gray-400 block mb-1">Head Key</span><span className="font-mono text-xl font-black text-[#3E2723] tracking-wider">{secureKeys?.headKey || "N/A"}</span></div>
                <div className=""><span className="text-[10px] font-black uppercase text-gray-400 block mb-1">Comm Key</span><span className="font-mono text-xl font-black text-[#3E2723] tracking-wider">{secureKeys?.commKey || "N/A"}</span></div>
                <div className=" relative overflow-hidden"><div className="absolute top-0 right-0 text-amber-600 text-[8px] font-black">PAYMENT BYPASS</div><span className="text-[10px] font-black uppercase text-gray-400 block mb-1">Bypass Key</span><span className="font-mono text-xl font-black text-[#3E2723] tracking-wider">{secureKeys?.bypassKey || "N/A"}</span></div>
            </div>
            <button onClick={handleRotateSecurityKeys} className="mt-6 text-red-600 border border-red-600/30 px-5 py-3 rounded-lg font-black uppercase text-[10px] hover:bg-red-50 transition-colors flex items-center justify-center gap-2"><RefreshCcw size={14}/> Rotate Security Keys</button>
        </div>

        </>)}
{termTab === 'applications' && (<>
        <div className="py-8">
            <h4 className="font-black uppercase text-sm mb-4 flex items-center gap-2 text-purple-700"><Users size={16}/> Join the Team Applications</h4>
            <div className="max-h-64 overflow-y-auto space-y-2">
                {committeeApps.length > 0 ? [...committeeApps].sort((a, b) => postTime(b) - postTime(a)).map(app => (
                    <div key={app.id} className="flex justify-between items-center py-3 border-b border-amber-900/10 last:border-0">
                        <div>
                            <span className="font-black text-xs uppercase block">{app.name}</span>
                            <span className="text-[10px] font-bold text-purple-400 uppercase">{committeeTitle(app.committee)} · {app.role} · {app.status}</span><span className="block text-[10px] font-bold text-gray-400 uppercase mt-0.5">Submitted {(() => { const ts = app.createdAt || app.statusUpdatedAt; const d = ts && ts.toDate ? ts.toDate() : (ts ? new Date(ts) : null); return d && !isNaN(d.getTime()) ? d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'date not recorded'; })()}</span>{app.appType === 'officer' && (<details className="mt-2 normal-case"><summary className="cursor-pointer text-[10px] font-black text-purple-600 uppercase">View application</summary><div className="mt-2 space-y-2 text-[11px] text-gray-700 font-medium border-l-2 border-amber-900/10 pl-3">{app.resumeLink && /^https?:\/\//i.test(app.resumeLink) && <p><a href={app.resumeLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-black underline">Open resume</a></p>}{app.studentId && <p><b>Student ID:</b> {app.studentId} · {app.program}</p>}{app.intro && <p><b>Introduction:</b> {app.intro}</p>}{app.whyFit && <p><b>Why fit:</b> {app.whyFit}</p>}{(app.answers || []).map((x, k) => <p key={k}><b>{x.q}</b><br/>{x.a}</p>)}{app.plan && <p><b>First 30 days:</b> {app.plan}</p>}</div></details>)}
                        </div>
                        <div className="flex gap-2">
                            {['pending'].includes(app.status) && (<button onClick={() => initiateAppAction(app, 'for_interview')} title="Invite for interview" className="text-blue-600 p-2 rounded-lg hover:bg-blue-50"><Mail size={14}/></button>)}
                            {app.status !== 'accepted' && (<button onClick={() => initiateAppAction(app, 'accepted')} title="Accept" className="text-purple-700 p-2 rounded-lg hover:bg-purple-50"><CheckCircle2 size={14}/></button>)}
                            {!['accepted', 'denied'].includes(app.status) && (<button onClick={() => initiateAppAction(app, 'denied')} title="Decline" className="text-gray-500 p-2 rounded-lg hover:bg-gray-100"><X size={14}/></button>)}
                            <button onClick={() => { if (confirm('Delete this application?')) deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'applications', app.id)); }} title="Delete" className="text-red-500 p-2 rounded-lg hover:bg-red-50"><Trash2 size={14}/></button>
                        </div>
                    </div>
                )) : <p className="text-center py-6 text-[10px] font-bold text-gray-400 uppercase">No active applications</p>}
            </div>
        </div>

        </>)}
{termTab === 'log' && (<>
        <div className="py-8 max-h-96 overflow-y-auto custom-scrollbar">
            <h4 className="font-black uppercase text-sm mb-4 flex items-center gap-2"><ClipboardList size={16}/> Operations Log</h4>
            <div className="space-y-2">
                {logs && logs.length > 0 ? ( logs.map(log => ( <div key={log.id} className="flex justify-between items-center py-2 border-b border-amber-900/5 text-xs"><div><span className="font-bold text-[#3E2723] block">{log.action}</span><span className="text-gray-500">{log.details}</span></div><div className="text-right"><span className="block font-bold text-amber-700">{log.actor}</span><span className="text-[9px] text-gray-400">{log.timestamp?.toDate ? formatDate(log.timestamp.toDate()) : 'Just now'}</span></div></div> )) ) : ( <p className="text-center text-gray-400 text-xs py-4">No recent activity recorded.</p> )}
            </div>
        </div>

        </>)}
{termTab === 'system' && (<>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 py-8">
            <div className="">
                <h4 className="font-black uppercase text-sm mb-4 flex items-center gap-2"><Settings2 size={16}/> System Controls</h4>
                <div className="space-y-4">
                    <div className="flex justify-between items-center py-3 border-b border-amber-900/10"><span className="text-xs font-bold text-gray-600">Maintenance Mode</span><button onClick={handleToggleMaintenance} className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase text-white transition-colors ${hubSettings.maintenanceMode ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-400 hover:bg-gray-500'}`}>{hubSettings.maintenanceMode ? "ACTIVE" : "OFF"}</button></div>
                    <div className="flex justify-between items-center py-3 border-b border-amber-900/10"><span className="text-xs font-bold text-gray-600">Registration</span><button onClick={handleToggleRegistration} className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase text-white transition-colors ${hubSettings.registrationOpen ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'}`}>{hubSettings.registrationOpen ? "OPEN" : "CLOSED"}</button></div>
                    <div className="flex justify-between items-center py-3 border-b border-amber-900/10"><span className="text-xs font-bold text-gray-600">Renewal Season</span><button onClick={handleToggleRenewalMode} className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase text-white transition-colors ${hubSettings.renewalMode ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-400 hover:bg-gray-500'}`}>{hubSettings.renewalMode ? "ACTIVE" : "OFF"}</button></div>
                    <div className="flex justify-between items-center py-3 border-b border-amber-900/10"><span className="text-xs font-bold text-gray-600">Payment Methods</span><button onClick={handleToggleAllowedPayment} className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-[10px] font-bold uppercase hover:bg-blue-200">{hubSettings.allowedPayment === 'gcash_only' ? 'GCash Only' : 'Cash & GCash'}</button></div>
                </div>
            </div>
           <div className="">
                <h4 className="font-black uppercase text-sm mb-4 flex items-center gap-2 text-red-700"><AlertOctagon size={16}/> Danger Zone</h4>
                <div className="space-y-3">
                    
                    <button onClick={handleMigrateToRenewal} className="w-full text-orange-600 border border-orange-200 py-3 rounded-lg font-black uppercase text-[10px] flex items-center justify-center gap-2 hover:bg-orange-50"><RefreshCcw size={14}/> Migrate: Set All to Renewal</button>
                   </div>
              </div>
            </div>
</>)}
          </div>
        ) 
      )} 

            {view === 'settings' && (
                  <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
                      <div className="flex items-center gap-4 mb-8"><div className="p-4 bg-amber-100 text-amber-700 rounded-2xl"><Settings2 size={32} /></div><div><h3 className="font-serif text-4xl font-black uppercase text-[#3E2723]">Settings</h3><p className="text-gray-500 font-bold text-xs uppercase">Manage your barista profile</p></div></div>
                      <PhoneAlertsCard profile={profile} isOfficer={isOfficer} isSuperAdmin={isSuperAdmin} isStaff={isCommitteePlus} />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="bg-white p-8 rounded-[40px] border-2 border-amber-100 shadow-md shadow-amber-900/10">
                              <h4 className="font-black text-lg uppercase text-[#3E2723] mb-6 flex items-center gap-2"><User size={20} className="text-amber-500"/> Personal Details</h4>
                              <form onSubmit={handleUpdateProfile} className="space-y-4">
                                  <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Full Name</label><input type="text" className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm uppercase" value={settingsForm.name || ''} onChange={e => setSettingsForm({...settingsForm, name: e.target.value.toUpperCase()})} placeholder="LAST, FIRST MI." /></div>
                                  <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Nickname / Display Name</label><input type="text" className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={settingsForm.nickname || ''} onChange={e => setSettingsForm({...settingsForm, nickname: e.target.value})} placeholder="How should we call you?" /></div>
                                  <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Email Address (LPU network email or Gmail)</label><input type="email" className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={settingsForm.email || ''} onChange={e => setSettingsForm({...settingsForm, email: e.target.value})} placeholder="email@example.com" /></div>
                                  <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Mobile Number</label><input type="tel" className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={settingsForm.phone || ''} onChange={e => setSettingsForm({...settingsForm, phone: e.target.value})} placeholder="09171234567" /></div>
                                  <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">LPU Student ID No.</label><input type="text" className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm uppercase" value={settingsForm.studentId || ''} onChange={e => setSettingsForm({...settingsForm, studentId: e.target.value})} placeholder="Student ID number" /></div>
                                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"><span className="text-[10px] font-bold text-gray-400 uppercase">ID Lace</span><span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${profile.idLaceIssued ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{profile.idLaceIssued ? `Issued${profile.idLaceIssuedAt ? ' · ' + formatDate(profile.idLaceIssuedAt) : ''}` : 'Not yet issued'}</span></div>
                                  <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Profile Photo URL</label><input type="text" className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={settingsForm.photoUrl || ''} onChange={e => setSettingsForm({...settingsForm, photoUrl: e.target.value})} placeholder="https://..." /><p className="text-[9px] text-gray-400 mt-1 ml-1">Paste a direct link to an image (Google Drive/Photos links supported).</p></div>
                                  <div className="grid grid-cols-2 gap-4">
                                      <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Birth Month</label><select className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={settingsForm.birthMonth || ''} onChange={e => setSettingsForm({...settingsForm, birthMonth: e.target.value})}><option value="">Month</option>{MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select></div>
                                      <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Birth Day</label><input type="number" min="1" max="31" className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={settingsForm.birthDay || ''} onChange={e => setSettingsForm({...settingsForm, birthDay: e.target.value})} /></div>
                                  </div>
                                  <div className="pt-4"><button type="submit" disabled={savingSettings} className="w-full py-4 bg-[#3E2723] text-[#FDB813] rounded-2xl font-black uppercase text-xs hover:bg-black transition-colors disabled:opacity-50">{savingSettings ? "Saving..." : "Update Profile"}</button></div>
                              </form>
                          </div>
                          <div className="bg-white p-8 rounded-[40px] border-2 border-amber-100 shadow-md shadow-amber-900/10">
                              <h4 className="font-black text-lg uppercase text-[#3E2723] mb-6 flex items-center gap-2"><Lock size={20} className="text-red-500"/> Security</h4>
                              <form onSubmit={handleChangePassword} className="space-y-4">
                                  <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Current Password</label><input type="password" required className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={passwordForm.current} onChange={e => setPasswordForm({...passwordForm, current: e.target.value})} /></div>
                                  <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">New Password</label><input type="password" required className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={passwordForm.new} onChange={e => setPasswordForm({...passwordForm, new: e.target.value})} /></div>
                                  <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Confirm New Password</label><input type="password" required className="w-full p-4 bg-gray-50 rounded-xl border border-transparent focus:border-amber-300 outline-none font-bold text-sm" value={passwordForm.confirm} onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})} /></div>
                                  <div className="pt-4"><button type="submit" className="w-full py-4 bg-red-500 text-white rounded-2xl font-black uppercase text-xs hover:bg-red-600 transition-colors">Change Password</button></div>
                              </form>
                          </div>
                      </div>
                      {isAlumniPortal && (() => {
                        const up = (patch) => setAcForm(f => ({ ...f, ...patch })); const inp = "w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold"; const lab = "text-[10px] font-bold text-gray-400 uppercase ml-1";
                        const rows = (key, keys, ph, blank) => (<div className="space-y-2">{acForm[key].map((r, i) => (<div key={i} className="grid grid-cols-7 gap-2">{keys.map((k, j) => (<input key={k} className={inp + (j === 0 ? ' col-span-3' : ' col-span-2')} placeholder={ph[j]} value={r[k] || ''} onChange={(e) => up({ [key]: acForm[key].map((x, n) => n === i ? { ...x, [k]: e.target.value } : x) })} />))}<button type="button" onClick={() => up({ [key]: acForm[key].filter((_, n) => n !== i) })} className="text-red-500 text-[10px] font-black uppercase">Remove</button></div>))}<button type="button" onClick={() => up({ [key]: [...acForm[key], blank] })} className="text-[10px] font-black uppercase text-amber-700 underline">+ Add</button></div>);
                        const prev = { ...cardFromForm(), name: profile.name, gradYear: profile.gradYear, program: profile.program, email: acForm.shareContact ? profile.email : '', phone: acForm.shareContact ? acForm.phone : '' };
                        return (
                        <div className="bg-white p-8 rounded-[40px] border-2 border-amber-100 shadow-md shadow-amber-900/10 space-y-5">
                          <h4 className="font-black text-lg uppercase text-[#3E2723] flex items-center gap-2"><Briefcase size={20} className="text-amber-500"/> Alumni Career &amp; Business Card</h4>
                          <p className="text-xs text-gray-500 font-bold">This fills your digital business card, which other alumni and officers can open from the Alumni Directory.</p>
                          <div><label className={lab}>Headline (one line about you)</label><input className={inp} placeholder="e.g. Head Barista · Latte art champion" value={acForm.headline} onChange={(e) => up({ headline: e.target.value })} /></div>
                          <div className="grid grid-cols-2 gap-3"><div><label className={lab}>Current role</label><input className={inp} value={acForm.currentRole} onChange={(e) => up({ currentRole: e.target.value })} /></div><div><label className={lab}>Company</label><input className={inp} value={acForm.currentCompany} onChange={(e) => up({ currentCompany: e.target.value })} /></div></div>
                          <div><label className={lab}>Work history (role · company · years)</label>{rows('workHistory', ['role', 'company', 'years'], ['Role', 'Company', 'Years'], { role: '', company: '', years: '' })}</div>
                          <div className="border border-amber-100 rounded-2xl p-4 space-y-2"><p className="text-[10px] font-black uppercase text-amber-700">My business (optional)</p><input className={inp} placeholder="Business name" value={acForm.business.name} onChange={(e) => up({ business: { ...acForm.business, name: e.target.value } })} /><input className={inp} placeholder="What you offer" value={acForm.business.what} onChange={(e) => up({ business: { ...acForm.business, what: e.target.value } })} /><input className={inp} placeholder="Website or page link" value={acForm.business.link} onChange={(e) => up({ business: { ...acForm.business, link: e.target.value } })} /></div>
                          <div><label className={lab}>Competitions (name · year · result)</label>{rows('competitions', ['name', 'year', 'result'], ['Competition', 'Year', 'Result'], { name: '', year: '', result: '' })}</div>
                          <div className="grid grid-cols-2 gap-3">{['linkedin', 'facebook', 'instagram', 'website'].map(k => (<div key={k}><label className={lab}>{k}</label><input className={inp} placeholder="link or @handle" value={acForm.links[k] || ''} onChange={(e) => up({ links: { ...acForm.links, [k]: e.target.value } })} /></div>))}</div>
                          <div className="space-y-2"><label className="flex items-center gap-2 text-xs font-bold text-gray-700"><input type="checkbox" checked={acForm.shareContact} onChange={(e) => up({ shareContact: e.target.checked })} /> Show my email and phone on my card (only alumni, committees and officers can see it)</label>{acForm.shareContact && <input className={inp} placeholder="Phone number" value={acForm.phone} onChange={(e) => up({ phone: e.target.value })} />}</div>
                          <div className="flex flex-wrap gap-3"><button type="button" disabled={acBusy} onClick={handleSaveAlumniCard} className="px-6 py-3 bg-[#3E2723] text-[#FDB813] rounded-2xl font-black uppercase text-xs disabled:opacity-40">{acBusy ? 'Saving...' : 'Save my card'}</button><button type="button" onClick={() => setCardOpen(prev)} className="px-6 py-3 bg-amber-100 text-[#3E2723] rounded-2xl font-black uppercase text-xs">Preview card</button></div>
                        </div>); })()}
                      <div className="bg-[#3E2723] p-8 rounded-[40px] text-white/50 text-center text-xs"><p>Member ID: <span className="font-mono text-white font-bold">{profile.memberId}</span></p><p className="mt-2">Need help with your account? Contact the PR Committee.</p></div>
                  </div>
                )}
            </ErrorBoundary>
             {cardOpen && (() => { const c = cardOpen; const l = c.links || {}; return (
               <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setCardOpen(null)}>
                 <div className="bg-white rounded-[32px] max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border-b-[8px] border-[#3E2723]" onClick={(e) => e.stopPropagation()}>
                   <div className="bg-[#3E2723] text-[#FDB813] p-6 rounded-t-[32px] relative"><button onClick={() => setCardOpen(null)} className="absolute top-4 right-4 text-amber-200/70"><X size={20}/></button><p className="text-[9px] font-black uppercase tracking-widest text-amber-200/70">LPU Baristas' Association · Alumni</p><h3 className="font-serif text-2xl font-black uppercase mt-1">{c.name}</h3>{c.headline && <p className="text-xs font-bold text-amber-100 mt-1">{c.headline}</p>}<p className="text-[10px] font-black uppercase mt-2 text-amber-200">{c.tier || c.kind || 'Alumni'}{c.gradYear ? ' · Class of ' + c.gradYear : ''}{c.program ? ' · ' + c.program : ''}</p></div>
                   <div className="p-6 space-y-4 text-sm">
                     {(c.currentRole || c.currentCompany) && <div><p className="text-[9px] font-black uppercase text-amber-700">Now</p><p className="font-bold text-[#3E2723]">{[c.currentRole, c.currentCompany].filter(Boolean).join(' @ ')}</p></div>}
                     {c.business && c.business.name && <div><p className="text-[9px] font-black uppercase text-amber-700">Business</p><p className="font-bold text-[#3E2723]">{c.business.name}</p>{c.business.what && <p className="text-xs text-gray-600">{c.business.what}</p>}{c.business.link && <a className="text-xs text-blue-600 underline break-all" href={linkHref(c.business.link)} target="_blank" rel="noreferrer">{c.business.link}</a>}</div>}
                     {(c.workHistory || []).length > 0 && <div><p className="text-[9px] font-black uppercase text-amber-700">Work history</p><ul className="space-y-1">{c.workHistory.map((w, i) => <li key={i} className="text-xs text-gray-700"><b>{w.role}</b>{w.company ? ' · ' + w.company : ''}{w.years ? ' · ' + w.years : ''}</li>)}</ul></div>}
                     {(c.competitions || []).length > 0 && <div><p className="text-[9px] font-black uppercase text-amber-700">Competitions</p><ul className="space-y-1">{c.competitions.map((w, i) => <li key={i} className="text-xs text-gray-700"><b>{w.name}</b>{w.year ? ' · ' + w.year : ''}{w.result ? ' · ' + w.result : ''}</li>)}</ul></div>}
                     {(c.phone || c.email) && <div><p className="text-[9px] font-black uppercase text-amber-700">Contact</p>{c.phone && <p className="text-xs font-bold">{c.phone}</p>}{c.email && <p className="text-xs font-bold break-all">{c.email}</p>}</div>}
                     {['linkedin', 'facebook', 'instagram', 'website'].some(k => l[k]) && <div className="flex flex-wrap gap-2">{['linkedin', 'facebook', 'instagram', 'website'].filter(k => l[k]).map(k => <a key={k} href={linkHref(/^@/.test(l[k]) ? (k === 'instagram' ? 'instagram.com/' + l[k].slice(1) : l[k]) : l[k])} target="_blank" rel="noreferrer" className="px-3 py-1 rounded-full bg-amber-100 text-[10px] font-black uppercase text-[#3E2723]">{k}</a>)}</div>}
                     <div className="flex gap-2 pt-2"><button onClick={() => saveVcf(c)} className="flex-1 py-3 rounded-xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase">Save contact</button><button onClick={() => copyCard(c)} className="flex-1 py-3 rounded-xl bg-amber-100 text-[#3E2723] text-[10px] font-black uppercase">Copy details</button></div>
                   </div>
                 </div>
               </div>); })()}
             {arFor && (
               <div className="fixed inset-0 z-[125] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setArFor(null)}>
                 <form onSubmit={handleIssueReceipt} onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-3 border-b-[8px] border-[#3E2723] shadow-md shadow-amber-900/10">
                   <div><p className="text-[10px] font-black uppercase text-amber-700">Acknowledgement receipt</p><h3 className="font-black uppercase text-[#3E2723]">{arFor.name}: {arFor.way === 'funds' ? 'cash / fund' : 'equipment or product'}</h3><p className="text-[11px] text-gray-500 font-bold">For {arFor.planName}. Confirm what was actually received before issuing.</p></div>
                   <div className="grid grid-cols-2 gap-2"><div><label className="text-[10px] font-bold text-gray-400 uppercase">Receipt no.</label><input className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.no || ''} onChange={(e) => setArForm({ ...arForm, no: e.target.value })} /></div><div><label className="text-[10px] font-bold text-gray-400 uppercase">Date received</label><input type="date" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.date || ''} onChange={(e) => setArForm({ ...arForm, date: e.target.value })} /></div></div>
                   {arFor.way === 'funds' ? (<div className="grid grid-cols-2 gap-2"><div><label className="text-[10px] font-bold text-gray-400 uppercase">Amount received (PHP)</label><input type="number" min="1" step="0.01" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.amount} onChange={(e) => setArForm({ ...arForm, amount: e.target.value })} /></div><div><label className="text-[10px] font-bold text-gray-400 uppercase">Mode</label><select className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.mode} onChange={(e) => setArForm({ ...arForm, mode: e.target.value })}>{['Cash', 'GCash', 'Bank transfer', 'Check'].map(m => <option key={m}>{m}</option>)}</select></div><div className="col-span-2"><label className="text-[10px] font-bold text-gray-400 uppercase">Reference no. (GCash, bank or check)</label><input className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.ref || ''} onChange={(e) => setArForm({ ...arForm, ref: e.target.value })} /></div></div>) : (<div className="space-y-2"><div><label className="text-[10px] font-bold text-gray-400 uppercase">Item received</label><input className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.item || ''} onChange={(e) => setArForm({ ...arForm, item: e.target.value })} /></div><div className="grid grid-cols-3 gap-2"><div><label className="text-[10px] font-bold text-gray-400 uppercase">Qty</label><input className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.qty || ''} onChange={(e) => setArForm({ ...arForm, qty: e.target.value })} /></div><div><label className="text-[10px] font-bold text-gray-400 uppercase">Est. value</label><input type="number" min="0" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.value || ''} onChange={(e) => setArForm({ ...arForm, value: e.target.value })} /></div><div><label className="text-[10px] font-bold text-gray-400 uppercase">Condition</label><select className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.condition} onChange={(e) => setArForm({ ...arForm, condition: e.target.value })}>{['New', 'Good', 'Fair', 'Needs repair'].map(m => <option key={m}>{m}</option>)}</select></div></div></div>)}
                   <div><label className="text-[10px] font-bold text-gray-400 uppercase">Remarks (optional)</label><input className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold" value={arForm.remarks || ''} onChange={(e) => setArForm({ ...arForm, remarks: e.target.value })} /></div>
                   <p className="text-[10px] font-bold text-gray-500">{arFor.way === 'inkind' ? 'Tip: also add the item to Inventory so it is tracked.' : 'Hand the cash to the Treasurer and keep the reference number.'}</p>
                   <div className="flex gap-2"><button disabled={arBusy} className="flex-1 py-3 rounded-2xl bg-[#3E2723] text-[#FDB813] text-[10px] font-black uppercase disabled:opacity-40">{arBusy ? 'Issuing...' : 'Mark received and issue receipt'}</button><button type="button" onClick={() => setArFor(null)} className="px-4 py-3 rounded-2xl bg-gray-100 text-gray-600 text-[10px] font-black uppercase">Cancel</button></div>
                 </form>
               </div>)}
             {arView && <ReceiptDoc r={arView} onClose={() => setArView(null)} />}
             <BrewBuddy messages={brewyMsgs} onGo={(id) => { setView(id); updateLastVisited(id); }} />
             <DataPrivacyFooter />
          </main>
        </div>
      </div>
       );
      };

export default function App() {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(() => { try { return JSON.parse(localStorage.getItem('lba_profile')); } catch { return null; } });
    useEffect(() => { const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => { setUser(firebaseUser); if (!firebaseUser) { setProfile(null); localStorage.removeItem('lba_profile'); } }); return () => unsubscribe(); }, []);
    const logout = async () => { await signOut(auth); setProfile(null); localStorage.removeItem('lba_profile'); };
    useEffect(() => { if (profile && user && auth.currentUser && auth.currentUser.isAnonymous) { logout(); } }, [profile, user]);
    if (!profile) { return <Login user={user} onLoginSuccess={setProfile} />; }
    return <Dashboard user={user} profile={profile} setProfile={setProfile} logout={logout} />;
}
