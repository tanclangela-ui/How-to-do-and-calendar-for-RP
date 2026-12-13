'use strict';

// How-to guide: recurring procedures with tick-off steps, stored in this browser.
const STORE_KEY = 'howto.procedures.v1';

// Demo mode (index.html?demo, used by mockup-s24fe.html): shows the starting content and never
// reads or writes saved data. &theme=light|dark, &open=<procedure name>, &ticks=<n> pick the screen.
const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');
if (DEMO) document.documentElement.classList.add('demo'); // hides scrollbars, like a phone
if (DEMO && ['light', 'dark'].includes(params.get('theme'))) document.documentElement.dataset.theme = params.get('theme');
const FREQUENCIES = ['Monthly', 'Quarterly', 'Half-yearly / yearly', 'As needed', 'Reference'];

// Starting content, taken from the Library Manager handover notes in data/tasks.json.
const SEED = [
  {
    title: 'Monthly revenue report',
    frequency: 'Monthly',
    when: '1st working day of each month',
    goTo: 'Rosyati (prepares it).',
    steps: [
      'Rosyati sends the revenue report on the 1st working day',
      'Verify the figures',
      'Approve and reply to Rosyati',
      'Rosyati sends it to the Office of Finance (OFN)'
    ],
    chase: 'Rosyati, if it has not reached you on the 1st working day.',
    notes: ''
  },
  {
    title: 'Manpower invoice and GRN',
    frequency: 'Monthly',
    when: 'Check by the 2nd working day; process on the 3rd working day; chase the GRN 3 working days later',
    goTo: 'Priya (invoice). Lee Kong Sing, SM/OSE (approval and GRN).',
    steps: [
      'Get the staff listing from Rosyati',
      'Check the STES automated email with the tax invoice for last month\'s manpower charges has arrived',
      'If it has not arrived by the 2nd working day, email Priya',
      'Fill in the GRN template',
      'Attach the month\'s staff list, the tax invoice, and the HOD approval, PO and price schedule for the financial year',
      'Sign and send to Lee Kong Sing',
      'Lee Kong Sing sends it to D/OSE (Alex Fun) for approval, cc the Goods Receiving Officer (GRO)',
      'GRO creates the GRN so Finance can pay on time',
      'If the GRN is not done 3 working days after you sent the approval, chase Lee Kong Sing'
    ],
    chase: 'Priya for a missing invoice. Lee Kong Sing if no approval or GRN.',
    notes: 'Finance contact for PO and payment to STES: Joey Goh, joey_goh@rp.edu.sg'
  },
  {
    title: 'Staff claims in TimeSoft',
    frequency: 'Monthly',
    when: 'By the 12th, before 6.30pm (if the 12th is a weekend or holiday: the 13th by 11.30am)',
    goTo: 'TimeSoft. Tricor approves first, on the 10th.',
    steps: [
      'After the 10th, check Tricor has approved the claims',
      'Review the claims in TimeSoft',
      'Approve all claims by the deadline'
    ],
    chase: 'Tricor, if claims have not reached you after the 10th.',
    notes: 'Claims submitted after the 10th go to the next month.\nIf both the 12th and 13th are non-working days, confirm the deadline with Hui Pheng.'
  },
  {
    title: 'ESG platform: monthly staff numbers',
    frequency: 'Monthly',
    when: '5th working day of each month',
    goTo: 'Not covered in the handover document; ask whoever grants ESG platform access.',
    steps: [
      'Log in to the ESG platform',
      'Enter the monthly staff numbers',
      'Submit'
    ],
    chase: '',
    notes: 'Starts once access is provided.'
  },
  {
    title: 'Monthly report (HQ slides)',
    frequency: 'Monthly',
    when: 'The week before each monthly HQ meeting',
    goTo: 'Alice (HQ). Cover: Huda.',
    steps: [
      'Nearing the end of the month, send the slides to staff for their inputs',
      'Open SharePoint: Library records > All documents > Monthly Reports & KPI tracking > RP Lib KPIs Tracking',
      '# Slide 1',
      'Visitorship (tab All KPIs): Target for FY2026 total to date, and FY25 total to date',
      'Loans (prints): total to date',
      'Loans (ebooks): total to date',
      'Databases (total usage: no. of searches and downloads): total to date',
      'No. of programmes: total to date',
      '# Slide 2',
      'Screenshot of the tab All KPIs',
      '# Slide 3: RTOB statistics',
      'Open the Lib workload indicator FY 2016 onwards (Excel file), tab RTOB data for HQ',
      'Total NLB materials returned at RP library (books and AVs)',
      'Total RP materials returned at NLB (books and AVs)',
      '# Send',
      'Send the slides to Alice the week before the meeting'
    ],
    chase: 'The Librarians, if their figures or slides are not updated.',
    notes: 'Order of figures on slide 1: visitorship, loans (prints), loans (ebooks), databases, programmes.\nVisitorship example when these steps were written (December 2026): FY2026 total to date 151,907; FY25 total to date 328,665.\nYou do not need to attend the HQ meeting.'
  },
  {
    title: 'OSE quarterly meeting report',
    frequency: 'Quarterly',
    when: 'Start 2 weeks before each quarterly OSE meeting',
    goTo: 'The library team for input. OSE: Lee Kong Sing (SM/OSE), Alex Fun (D/OSE), Elsie Lock (AM/OSE).',
    steps: [
      '2 weeks before: create the new PPT on SharePoint',
      'Send the team the link and a deadline',
      'Chase anyone who has not filled in their section',
      'Check and amend each section',
      'Add operations, admin and project matters under Other Updates, and matters arising',
      'Finalise the slides and send to OSE before the meeting',
      'Meeting (about 1.5 hours): matters arising, print collection, e-resources, outreach, other updates',
      'Ask the Outreach LO to take the minutes',
      'Check the next two quarterly meetings are booked',
      'About a week later: vet the draft minutes from Hadri (Outreach LO)',
      'Send the confirmed minutes to OSE and file on SharePoint'
    ],
    chase: 'Team members with missing sections. Hadri, if no draft minutes.',
    notes: ''
  },
  {
    title: 'Book the OSE quarterly meetings',
    frequency: 'Quarterly',
    when: 'Keep the next two quarterly meetings booked in advance',
    goTo: 'D/OSE (Alex Fun), AM/OSE (Elsie Lock), SM/OSE (Lee Kong Sing).',
    steps: [
      'Check their schedules',
      'Offer 2 dates (1 as backup); Wednesdays preferred',
      'Send the invite'
    ],
    chase: 'Lee Kong Sing, if no date is confirmed.',
    notes: ''
  },
  {
    title: 'Update open purchase orders',
    frequency: 'Quarterly',
    when: 'When OSE emails the list of open POs',
    goTo: 'The OSE representative; the Librarians.',
    steps: [
      'OSE emails the list of open POs',
      'Check status with the Librarians',
      'Check the RFID and manpower POs',
      'Update the list and close completed POs'
    ],
    chase: 'Librarians for their PO status; OSE if the list has not arrived.',
    notes: ''
  },
  {
    title: 'SirsiDynix quarterly call',
    frequency: 'Quarterly',
    when: 'Once a quarter, with the System LO',
    goTo: 'Kayla Wallace, kayla.wallace@sirsidynix.com; Fakhitah (System LO).',
    steps: [
      'Confirm the date with Fakhitah',
      'Review subscription services and credits'
    ],
    chase: 'Fakhitah to confirm the date.',
    notes: ''
  },
  {
    title: 'Half-yearly and annual report',
    frequency: 'Half-yearly / yearly',
    when: 'Annual report: start early May, due end June. Half-yearly: start early October, due end November.',
    goTo: 'Lee Kong Sing (SM/OSE).',
    steps: [
      'Put the template on SharePoint',
      'Send it to the team with a deadline',
      'Chase missing team sections',
      'Vet and analyse the input',
      'Add LMS/RFID, projects and operations',
      'Send to Lee Kong Sing for clearance',
      'Alex Fun (D/OSE) approves',
      'File on SharePoint'
    ],
    chase: 'Team members before your deadline; then Lee Kong Sing for approval.',
    notes: ''
  },
  {
    title: 'SSL certificate renewal',
    frequency: 'Half-yearly / yearly',
    when: 'Half-yearly',
    goTo: 'Fakhitah (System LO).\nRP OIS: Wong Sze How, wong_sze_how@rp.edu.sg; Christopher Lee, christopher_lee@rp.edu.sg.\nSirsiDynix: Rama Surla, Rama.Surla@sirsidynix.com.',
    steps: [
      'SirsiDynix generates the CSR file',
      'RP OIS issues the certificate',
      'Upload the certificate to a SirsiDynix support case',
      'SirsiDynix updates and confirms'
    ],
    chase: 'Fakhitah, then OIS or SirsiDynix, until SirsiDynix confirms the update.',
    notes: ''
  },
  {
    title: 'FY budget and manpower PO',
    frequency: 'Half-yearly / yearly',
    when: 'Budget planning from November; manpower and RFID PO by 31 March',
    goTo: 'Lee Kong Sing and Elsie Lock. Finance budget matters: Chua Ee Lynn, chua_ee_lynn@rp.edu.sg.',
    steps: [
      'November: collect the Librarians\' planned spending (print, electronic, publicity)',
      'Plan the contract, print/AV and e-resource budgets with OSE',
      'March: Elsie seeks manpower and RFID approval for the new financial year',
      'PO issued to STES by 31 March',
      'Get the HOD approval, PO and price schedule from Elsie (attach to every monthly GRN)'
    ],
    chase: 'Librarians for their inputs. Elsie for the approval and PO.',
    notes: ''
  },
  {
    title: 'SILAS membership subscription',
    frequency: 'Half-yearly / yearly',
    when: 'Yearly, January to May. Dates below are for FY2027 (1 April 2027 to 31 March 2028)',
    goTo: 'Approver: confirm (last year Girija, D/CED; may now be Alex Fun, D/OSE). NLB: Kim Nguk Wong. PO: Elsie Lock. OCLC quote: Adeline (Collection Librarian).',
    steps: [
      'By 15 Jan: Collection Librarian (Adeline) asks OCLC Asia Pacific for a direct 1-year quote, giving print and e-title counts',
      'By 29 Jan: get the FY2027 fee advice and schedule of charges from NLB (Kim Nguk Wong)',
      'By 29 Jan: receive the OCLC quote',
      'By 12 Feb: send the approval request (SVP) to the approver, attaching the OCLC quote request email with the quote, and the NLB FY2027 fee advice email with the schedule of charges',
      'By 19 Feb: approval received',
      'By 26 Feb: email Kim Nguk Wong to confirm, copy Eik Sin Low, with the invoicing details',
      'By 26 Feb: forward the approval to Elsie Lock for the PO',
      'By 16 Apr: raise the PO and email it to Kim Nguk Wong',
      'From May: NLB invoices; Finance pays'
    ],
    chase: 'NLB if no fee advice by 29 January. OCLC if no quote (last year it needed a reminder). The approver if no reply by 19 February.',
    notes: 'NLB asks for email confirmation by early March and the PO in April. Subscription starts 1 April.\nLast year (FY2026): fee $489 ($533.01 with GST); OCLC direct quote US$14,510; approved the same day.\nThe approval form asks for a price comparison above $500; the OCLC quote covers it.\nBudget: Print Publication Materials (213301SC).'
  },
  {
    title: 'Annual library asset stocktake',
    frequency: 'Half-yearly / yearly',
    when: 'Yearly (date to be confirmed)',
    goTo: 'System LO (Asset Liaison Officer); OSE officer. Assets and write-offs: Wong Siew Wai, wong_siew_wai@rp.edu.sg.',
    steps: [
      'Check and tag assets',
      'Report gaps or faults to OFN',
      'OSE updates Workday and gets HOD certification',
      'OSE submits to OFN'
    ],
    chase: 'System LO, then the OSE officer.',
    notes: ''
  },
  {
    title: 'Leave approvals',
    frequency: 'As needed',
    when: 'When a leave application comes in',
    goTo: 'TimeSoft. No Pay Leave: GM LAAS.',
    steps: [
      'Check counter duty, meetings and deadlines for the dates',
      'Approve in TimeSoft',
      'No Pay Leave: you approve, then GM LAAS; attach the GM approval',
      'No Pay Leave must be applied at least 10 working days ahead'
    ],
    chase: '',
    notes: ''
  },
  {
    title: 'Resignations',
    frequency: 'As needed',
    when: 'As soon as a resignation comes in',
    goTo: 'LAAS GM and HR; Alex Fun and Lee Kong Sing.',
    steps: [
      'Tell the LAAS GM and HR at once',
      'Agree the last day',
      'Tell Alex Fun and Lee Kong Sing',
      'Update VPMS',
      'Arrange the handover'
    ],
    chase: '',
    notes: 'VPMS: https://lcs.rp.edu.sg/VPMS/'
  },
  {
    title: 'New hires',
    frequency: 'As needed',
    when: 'When a new staff member is confirmed',
    goTo: 'GM, OSE, HR. Operations LO (Rosyati) follows up on items.',
    steps: [
      'GM sends profiles to OSE',
      'HR sets the start date',
      'Tell the team and submit the VPMS application',
      'Request OIS (login), OES (keys) and OSE (staff pass)',
      'Rosyati follows up on the items',
      'Arrange the handover'
    ],
    chase: '',
    notes: 'VPMS: https://lcs.rp.edu.sg/VPMS/'
  },
  {
    title: 'Library space bookings',
    frequency: 'As needed',
    when: 'When a booking request comes in',
    goTo: 'The requesting staff. Estates matters: Wong Wei Ming (OES), wong_wei_ming@rp.edu.sg.',
    steps: [
      'The request is received in the RP help library inbox',
      'Manager replies to the requester',
      'Update the shared folder: Library records > Admin & Operations > Operations > Facilities > booking of library spaces',
      'Alert the rest of the staff'
    ],
    chase: '',
    notes: 'Requests usually come to the help library inbox, but some staff email you directly.\nBefore approving, check the calendar bookings and the table.\nRecord: the date, who requested it, what it is for, and whether it was approved.\nWhen you reply, cc the All Lead Partner email group (or forward the email) so all library staff know.\nProgram areas: after you approve, the requester also books on the calendar. The reading room has no booking calendar, so the table is the only record.\nClash: tell the second department the space is taken; they negotiate between themselves.\nYou can approve yourself. For unusual requests, such as a stage performance, check with Lee Kong Sing first.\nOutsiders and alumni (filming, wedding shoots): they apply to RP (OCC), not the library; OCC tells us if approved.\n\nIf you see students filming, ask:\n1. Are you RP students or outsiders?\n2. What is the filming for (e.g. a school project)?\n3. Did your lecturer tell the library in advance?\nIf not told in advance, ask them to write in to help library with the area and the time.'
  },
  {
    title: 'Who approves what',
    frequency: 'Reference',
    when: '',
    goTo: '',
    steps: [],
    chase: '',
    notes: 'Library reports to Lee Kong Sing; all approvals go to him. HOD approvals: he reviews, then Alex Fun.\nEDMs: Outreach Librarian -> you -> Lee Kong Sing.\nOpening hours: Lee Kong Sing and Alex Fun, before any announcement.\nPET student fines transfer: D/OSE.\nOut-of-scope procurement or e-resource work: raise with Hui Pheng or Amarjeet.'
  },
  {
    title: 'RP department contacts',
    frequency: 'Reference',
    when: '',
    goTo: '',
    steps: [],
    chase: '',
    notes: 'Finance (PO, payment to STES): Joey Goh, joey_goh@rp.edu.sg\nBudget: Chua Ee Lynn, chua_ee_lynn@rp.edu.sg\nFinance issues: Koh Wei Ling, koh_wei_ling@rp.edu.sg\nProcurement (main liaison): Jayne Lai, jayne_lai@rp.edu.sg\nContracts: Julianna, julianna_salaudeen@rp.edu.sg; Jayaletchimii, jayaletchimii@rp.edu.sg\nWebsite, logo: Wong Kheng Leong, wong_kheng_leong@rp.edu.sg\nSocial media: Eddie Toh, eddie_toh@rp.edu.sg\nUrgent IT: Lau Yong Ghee, lau_yong_ghee@rp.edu.sg\nIT: Koh Kian Siong, koh_kian_siong@rp.edu.sg\nExternal provider agreements: Karen Wong, karen_wong_wy@rp.edu.sg\nEstates: Wong Wei Ming, wong_wei_ming@rp.edu.sg'
  }
];

// A step line starting with # is a heading: it has no tick box and isn't counted.
const isHeading = (s) => s.text.startsWith('#');

// ---------- State ----------
let procs = [];
let filter = 'All';
let query = '';
let editId = null;
let undoFn = null;
let toastTimer = null;

const $ = (id) => document.getElementById(id);
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function makeProc(p) {
  return {
    id: p.id || newId(),
    title: String(p.title || 'Untitled'),
    frequency: FREQUENCIES.includes(p.frequency) ? p.frequency : 'As needed',
    when: String(p.when || ''),
    goTo: String(p.goTo || ''),
    steps: (Array.isArray(p.steps) ? p.steps : []).map((s) =>
      typeof s === 'string' ? { text: s, done: false } : { text: String(s.text || ''), done: !!s.done }
    ).filter((s) => s.text.trim()),
    chase: String(p.chase || ''),
    notes: String(p.notes || ''),
    history: Array.isArray(p.history) ? p.history.filter((d) => typeof d === 'string').slice(0, 24) : [],
    createdAt: p.createdAt || new Date().toISOString()
  };
}

// Saved lists that still hold an earlier version of the monthly report entry get the current steps.
function upgrade(list) {
  const p = list.find((x) =>
    (x.title === 'HQ meeting slides' && x.steps.length === 4 && x.steps[0].text === 'Open the SharePoint Excel file with the figures') ||
    (x.title === 'Monthly report (HQ slides)' && x.steps.length === 11 && x.steps[1].text.startsWith('Slide 1, Visitorship')));
  if (!p) return false;
  const fresh = makeProc(SEED.find((x) => x.title === 'Monthly report (HQ slides)'));
  // The 11-step version has the same steps in the same order, so its ticks carry over.
  if (p.steps.length === 11) fresh.steps.filter((s) => !isHeading(s)).slice(1).forEach((s, i) => { s.done = p.steps[i].done; });
  Object.assign(p, fresh, { id: p.id, history: p.history, createdAt: p.createdAt });
  return true;
}

// Adds a newly introduced first step to a saved procedure that doesn't have it yet but is otherwise unchanged.
function addFirstStep(list, title) {
  const fresh = makeProc(SEED.find((x) => x.title === title)).steps;
  const p = list.find((x) => x.title === title && x.steps.length === fresh.length - 1 &&
    x.steps.every((s, i) => s.text === fresh[i + 1].text));
  if (!p) return false;
  p.steps.unshift(fresh[0]);
  return true;
}

// Adds a procedure introduced after the list was first saved. Done once, so deleting it sticks.
function addNewProc(list, title) {
  const flag = `howto.added.${title}`;
  if (localStorage.getItem(flag)) return false;
  localStorage.setItem(flag, '1');
  if (list.some((x) => x.title === title)) return false;
  list.push(makeProc(SEED.find((x) => x.title === title)));
  return true;
}

// A saved space booking entry that still has an earlier set of steps gets the current ones.
function upgradeBookings(list) {
  const p = list.find((x) => x.title === 'Library space bookings');
  if (!p) return false;
  const fresh = makeProc(SEED.find((x) => x.title === p.title));
  // Swap the short handover line for the fuller notes, keeping anything the user typed around it.
  const shortNote = 'From the handover notes: check the calendar bookings, and cc the All Lead Partner group on the reply.';
  let notesChanged = false;
  if (p.notes.includes(shortNote)) {
    p.notes = p.notes.replace(shortNote, fresh.notes);
    notesChanged = true;
  }
  // Notes saved before the filming questions were added get them once, at the end.
  const filming = fresh.notes.slice(fresh.notes.indexOf('If you see students filming'));
  if (p.notes.includes('OCC tells us if approved.') && !p.notes.includes('If you see students filming') &&
      !localStorage.getItem('howto.added.bookings-filming')) {
    p.notes += `\n\n${filming}`;
    notesChanged = true;
  }
  if (p.notes.includes('If you see students filming')) localStorage.setItem('howto.added.bookings-filming', '1');
  const saved = p.steps.map((s) => s.text).join('\n');
  const original = ['Check the calendar bookings', 'Record the approval in the table', 'Reply to the requester, cc the All Lead Partner group'];
  if (saved === original.join('\n')) {
    p.steps = fresh.steps;
    p.notes = [p.notes, fresh.notes].filter(Boolean).join('\n');
    return true;
  }
  // The three-step version only lacks the last step; its ticks stay.
  if (saved === fresh.steps.slice(0, 3).map((s) => s.text).join('\n') && !localStorage.getItem('howto.added.bookings-step4')) {
    localStorage.setItem('howto.added.bookings-step4', '1');
    p.steps.push(fresh.steps[3]);
    return true;
  }
  return notesChanged;
}

// A saved SILAS entry that still has an earlier set of steps gets the current ones; edited ones are left alone.
function upgradeSilas(list) {
  const p = list.find((x) => x.title === 'SILAS membership subscription');
  if (!p) return false;
  const earlier = [
    ['Get the SILAS schedule of charges from NLB', 'Subscribe to SILAS for the new financial year'],
    ['Get the SILAS schedule of charges from NLB', 'Get the OCLC quotation for a 1-year subscription',
      'Attach to the approval email: the request for quotation to OCLC for the 1-year subscription',
      'Attach the whole email from Kim Nguk Wong (NLB), "RP advice of SILAS subscription fee for FY2026", with its attachment: schedule of charges FY2022 to FY2027',
      'Send the email to Girja (D/CED) for approval by March 2027', 'Subscribe to SILAS for the new financial year']
  ];
  const saved = p.steps.map((s) => s.text).join('\n');
  if (!earlier.some((steps) => steps.join('\n') === saved)) return false;
  const fresh = makeProc(SEED.find((x) => x.title === p.title));
  p.steps = fresh.steps;
  // Replace the other fields only where they still hold the earlier starting text.
  if (/^(January, for the next financial year\.|For FY2027 \()/.test(p.when)) p.when = fresh.when;
  if (p.goTo === 'NLB.' || p.goTo === 'Girja, D/CED (approval). NLB: Kim Nguk Wong.') p.goTo = fresh.goTo;
  p.chase = p.chase || fresh.chase;
  p.notes = p.notes || fresh.notes;
  return true;
}

function load() {
  if (DEMO) { procs = SEED.map(makeProc); return; }
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        procs = data.map(makeProc);
        const changed = [upgrade(procs), addFirstStep(procs, 'Monthly report (HQ slides)'), addFirstStep(procs, 'Manpower invoice and GRN'), addNewProc(procs, 'SILAS membership subscription'), upgradeBookings(procs), upgradeSilas(procs)];
        if (changed.includes(true)) save();
        return;
      }
    }
  } catch (e) { /* fall through to seed */ }
  procs = SEED.map(makeProc);
  try { addNewProc(procs, 'SILAS membership subscription'); } catch (e) { /* storage blocked */ }
  save();
}

function save() {
  if (DEMO) return;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(procs)); }
  catch (e) { showMessage('Could not save in this browser.'); }
}

const byId = (id) => procs.find((p) => p.id === id);

// ---------- Helpers ----------
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Escape text, then turn URLs and email addresses into links.
function linkify(s) {
  return esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:)])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g, (m, url, mail) =>
    url ? `<a href="${url}" target="_blank" rel="noopener">${url}</a>` : `<a href="mailto:${mail}">${mail}</a>`
  );
}

function fmtDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function progress(p) {
  const steps = p.steps.filter((s) => !isHeading(s));
  return { done: steps.filter((s) => s.done).length, total: steps.length };
}

function matches(p) {
  if (filter !== 'All' && p.frequency !== filter) return false;
  if (!query) return true;
  const hay = [p.title, p.when, p.goTo, p.chase, p.notes, ...p.steps.map((s) => s.text)].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}

// ---------- List view ----------
function renderChips() {
  const counts = {};
  procs.forEach((p) => { counts[p.frequency] = (counts[p.frequency] || 0) + 1; });
  const opts = ['All', ...FREQUENCIES.filter((f) => counts[f])];
  if (!opts.includes(filter)) filter = 'All';
  $('chips').innerHTML = opts.map((f) =>
    `<button class="chip" aria-pressed="${f === filter}" data-f="${esc(f)}">${esc(f)}${f === 'All' ? '' : ` (${counts[f]})`}</button>`
  ).join('');
}

function renderList() {
  renderChips();
  const shown = procs.filter(matches);
  if (!shown.length) {
    $('list').innerHTML = `<p class="empty">${procs.length ? 'Nothing matches. Try another word.' : 'No procedures yet. Press "+ New" to add one.'}</p>`;
    return;
  }
  let html = '';
  FREQUENCIES.forEach((f) => {
    const group = shown.filter((p) => p.frequency === f);
    if (!group.length) return;
    html += `<h2 class="group-title">${esc(f)}</h2><div class="list">`;
    group.forEach((p) => {
      const { done, total } = progress(p);
      const meta = [];
      if (total) meta.push(done ? `<span class="inprog">In progress: ${done} of ${total} steps</span>` : `${total} steps`);
      if (p.history[0]) meta.push(`Last done ${fmtDate(p.history[0])}`);
      html += `<button class="card" data-id="${p.id}">
        <div class="title">${esc(p.title)}</div>
        ${p.when ? `<div class="when">${esc(p.when)}</div>` : ''}
        ${meta.length ? `<div class="meta">${meta.join('<span aria-hidden="true">·</span>')}</div>` : ''}
        ${done ? `<div class="bar"><span style="width:${Math.round(done / total * 100)}%"></span></div>` : ''}
      </button>`;
    });
    html += '</div>';
  });
  $('list').innerHTML = html;
}

// Step numbers: under a "# Slide 2" style heading they run 2.1, 2.2; other steps in such a
// procedure get no number. Without numbered headings they run 1, 2, 3.
function stepLabels(steps) {
  const sectionOf = (s) => (s.text.match(/^#+\s*\D*?(\d+)/) || [])[1];
  const bySection = steps.some((s) => isHeading(s) && sectionOf(s));
  let section = null;
  let n = 0;
  return steps.map((s) => {
    if (isHeading(s)) {
      if (bySection) { section = sectionOf(s) || null; n = 0; }
      return '';
    }
    n += 1;
    if (!bySection) return `${n}.`;
    return section ? `${section}.${n}` : '';
  });
}

// ---------- Detail view ----------
function renderDetail(p) {
  const { done, total } = progress(p);
  const labels = stepLabels(p.steps);
  const section = (label, text) => text.trim() ? `<h3>${label}</h3><div class="text">${linkify(text)}</div>` : '';
  $('detailView').innerHTML = `
    <div class="actions no-print" style="margin:0 0 12px"><button class="link" id="backBtn">&larr; All procedures</button></div>
    <article class="detail">
      <div class="detail-head">
        <div>
          <h2>${esc(p.title)}</h2>
          <span class="badge">${esc(p.frequency)}</span>
        </div>
      </div>
      ${section('When', p.when)}
      ${section('Who to go to', p.goTo)}
      ${total ? `<h3>Steps ${done ? `<span class="inprog">(${done} of ${total} done)</span>` : ''}</h3>
        <ol class="steps">${p.steps.map((s, i) => isHeading(s) ? `<li class="heading">${esc(s.text.replace(/^#+\s*/, ''))}</li>` : `
          <li class="${s.done ? 'done' : ''}"><label>
            <input type="checkbox" data-step="${i}" ${s.done ? 'checked' : ''}>
            <span class="num">${labels[i]}</span>
            <span class="step-text">${linkify(s.text)}</span>
          </label></li>`).join('')}
        </ol>` : ''}
      ${section('Who to chase', p.chase)}
      ${section('Notes', p.notes)}
      ${p.history.length ? `<h3>Done on</h3><ul class="history">${p.history.slice(0, 6).map((d) => `<li>${fmtDate(d)}</li>`).join('')}</ul>` : ''}
      <div class="actions">
        ${total ? `<button class="primary" id="completeBtn">Finished this round</button>` : ''}
        ${done ? `<button id="clearBtn">Clear ticks</button>` : ''}
        <button id="editBtn">Edit</button>
        <button id="printBtn">Print</button>
        <button class="danger" id="deleteBtn">Delete</button>
      </div>
    </article>`;
}

// ---------- Routing (#p=<id> opens a procedure) ----------
function route() {
  const m = location.hash.match(/^#p=(.+)$/);
  const p = m && byId(decodeURIComponent(m[1]));
  if (p) {
    renderDetail(p);
    $('listView').classList.add('hidden');
    $('detailView').classList.remove('hidden');
  } else {
    renderList();
    $('detailView').classList.add('hidden');
    $('listView').classList.remove('hidden');
  }
}

function open(id) { location.hash = 'p=' + encodeURIComponent(id); window.scrollTo(0, 0); }
function back() { if (location.hash) history.pushState('', '', location.pathname + location.search); route(); }
function currentProc() {
  const m = location.hash.match(/^#p=(.+)$/);
  return m && byId(decodeURIComponent(m[1]));
}

// ---------- Toast ----------
function showMessage(text, action) {
  $('toastText').textContent = text;
  undoFn = action || null;
  $('toastAction').classList.toggle('hidden', !action);
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').classList.remove('show'); undoFn = null; }, action ? 8000 : 3000);
}

// ---------- Editing ----------
function openEditor(p) {
  editId = p ? p.id : null;
  const f = $('editForm');
  $('editTitle').textContent = p ? 'Edit procedure' : 'New procedure';
  f.frequency.innerHTML = FREQUENCIES.map((x) => `<option>${esc(x)}</option>`).join('');
  f.title.value = p ? p.title : '';
  f.frequency.value = p ? p.frequency : (filter !== 'All' ? filter : 'Monthly');
  f.when.value = p ? p.when : '';
  f.goTo.value = p ? p.goTo : '';
  f.steps.value = p ? p.steps.map((s) => s.text).join('\n') : '';
  f.chase.value = p ? p.chase : '';
  f.notes.value = p ? p.notes : '';
  $('editDialog').showModal();
  f.title.focus();
}

function saveEditor() {
  const f = $('editForm');
  const lines = f.steps.value.split('\n').map((s) => s.trim()).filter(Boolean);
  const old = editId && byId(editId);
  // Keep a step's tick if the same step text is still there.
  const steps = lines.map((text) => ({ text, done: !!(old && old.steps.find((s) => s.text === text && s.done)) }));
  const fields = {
    title: f.title.value.trim() || 'Untitled', frequency: f.frequency.value, when: f.when.value.trim(),
    goTo: f.goTo.value.trim(), steps, chase: f.chase.value.trim(), notes: f.notes.value.trim()
  };
  if (old) {
    Object.assign(old, fields);
    save(); route();
    showMessage('Saved.');
  } else {
    const p = makeProc(fields);
    procs.push(p);
    save(); open(p.id);
    showMessage('Added.');
  }
}

// ---------- Backup ----------
function exportBackup() {
  const blob = new Blob([JSON.stringify({ app: 'how-to-guide', version: 1, savedAt: new Date().toISOString(), procedures: procs }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `how-to-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let list;
    try {
      const data = JSON.parse(reader.result);
      list = Array.isArray(data) ? data : data.procedures;
      if (!Array.isArray(list)) throw new Error();
    } catch (e) { showMessage('That file is not a How-to backup.'); return; }
    if (!confirm(`Replace your ${procs.length} procedures with the ${list.length} in this backup?`)) return;
    const before = procs;
    procs = list.map(makeProc);
    save(); back();
    showMessage(`Restored ${procs.length} procedures.`, () => { procs = before; save(); route(); });
  };
  reader.readAsText(file);
}

// ---------- Events ----------
$('search').addEventListener('input', (e) => { query = e.target.value.trim(); renderList(); });
$('chips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-f]');
  if (b) { filter = b.dataset.f; renderList(); }
});
$('list').addEventListener('click', (e) => {
  const c = e.target.closest('.card');
  if (c) open(c.dataset.id);
});
$('addBtn').addEventListener('click', () => openEditor(null));
$('exportBtn').addEventListener('click', exportBackup);
$('importBtn').addEventListener('click', () => $('importFile').click());
$('importFile').addEventListener('change', (e) => { if (e.target.files[0]) importBackup(e.target.files[0]); e.target.value = ''; });

$('detailView').addEventListener('change', (e) => {
  const p = currentProc();
  if (!p || !e.target.matches('[data-step]')) return;
  p.steps[+e.target.dataset.step].done = e.target.checked;
  save(); renderDetail(p);
  const box = $('detailView').querySelector(`[data-step="${e.target.dataset.step}"]`);
  if (box) box.focus();
});

$('detailView').addEventListener('click', (e) => {
  const p = currentProc();
  if (!p) return;
  const id = e.target.id;
  if (id === 'backBtn') back();
  else if (id === 'editBtn') openEditor(p);
  else if (id === 'printBtn') window.print();
  else if (id === 'clearBtn' || id === 'completeBtn') {
    const before = { steps: p.steps.map((s) => ({ ...s })), history: [...p.history] };
    p.steps.forEach((s) => { s.done = false; });
    if (id === 'completeBtn') p.history.unshift(new Date().toISOString());
    p.history = p.history.slice(0, 24);
    save(); renderDetail(p);
    showMessage(id === 'completeBtn' ? 'Done for this round. Ticks cleared for next time.' : 'Ticks cleared.', () => {
      Object.assign(p, before); save(); route();
    });
  } else if (id === 'deleteBtn') {
    const idx = procs.indexOf(p);
    procs.splice(idx, 1);
    save(); back();
    showMessage(`Deleted "${p.title}".`, () => { procs.splice(idx, 0, p); save(); route(); });
  }
});

$('editForm').addEventListener('submit', (e) => {
  if (e.submitter && e.submitter.value === 'save') saveEditor();
});

$('toastAction').addEventListener('click', () => {
  const fn = undoFn;
  $('toast').classList.remove('show');
  undoFn = null;
  if (fn) { fn(); showMessage('Undone.'); }
});

window.addEventListener('hashchange', route);

load();
if (DEMO) {
  const p = procs.find((x) => x.title === params.get('open'));
  if (p) {
    p.steps.filter((s) => !isHeading(s)).slice(0, Number(params.get('ticks')) || 0).forEach((s) => { s.done = true; });
    history.replaceState(null, '', location.search + '#p=' + encodeURIComponent(p.id));
  }
}
route();
