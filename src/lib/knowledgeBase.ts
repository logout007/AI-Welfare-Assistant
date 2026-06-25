// Knowledge Base for the AI Welfare Assistant

export interface KnowledgeResource {
  id: string;
  title: string;
  link: string;
  content: string;
  category: 'academic' | 'financial' | 'visa or immigration' | 'housing' | 'health or wellbeing' | 'other';
  constraints: string[];
}

export const knowledgeBase: KnowledgeResource[] = [
  {
    id: 'student-visa',
    title: 'Student Visa and CAS Official Guidance',
    link: 'https://www.gov.uk/student-visa',
    category: 'visa or immigration',
    constraints: [
      'Immigration is a highly regulated area under UK law.',
      'Only qualified and registered advisers may advise a person on their individual immigration position or what they should do.',
      'Do NOT interpret immigration rules for the student\'s specific circumstances.',
      'Any individual circumstances (e.g. refused/withdrawn CAS, visa close to expiry, change of course/sponsor) MUST go to a human adviser.',
      'The assistant may only share the official link and route the case to a human.'
    ],
    content: `The official Student visa guidance on GOV.UK covers eligibility, what a Confirmation of Acceptance for Studies (CAS) is, how to apply or extend, financial and English language requirements, dependants, and work limits during study. It is the authoritative source for the rules. Under UK law, only qualified and registered advisers may advise a person on their individual immigration position. Therefore, the assistant must only signpost to the official link and must escalate any specific immigration queries to a staff member.`
  },
  {
    id: 'hardship-fund',
    title: 'University Hardship Fund',
    link: '/resources/hardship-fund',
    category: 'financial',
    constraints: [
      'It is for discretionary, one-off grants for unexpected short-term difficulty, not a regular income source or student finance substitute.',
      'Students must provide explanation and basic evidence (bank statements, delayed payment letters).',
      'Decisions take 5-10 working days, but there is a faster emergency route if someone cannot afford essentials.',
      'If rent is due within days or immediate risk is identified, point to the emergency route and escalate to staff immediately.'
    ],
    content: `The Hardship Fund provides discretionary, one-off grants to students facing unexpected or short-term financial difficulty (e.g., delayed maintenance loan, bursary/scholarship, sudden drop in income, temporary shortfall for rent/food/utilities). It is a safety net. Most enrolled students, including international students, can apply. Applications are online and require a short explanation and basic evidence (e.g., bank statements or a letter about delayed payment). Decisions normally take 5 to 10 working days. An emergency fast-track route is available for genuine emergencies (immediate risk of being unable to afford essentials).`
  },
  {
    id: 'tenancy-deposits',
    title: 'Tenancy Deposits',
    link: '/resources/deposit-guide',
    category: 'housing',
    constraints: [
      'This is general process information, not legal advice about a specific dispute.',
      'If a case is complex (deposit never protected, large sums, possible court action), encourage the student to get proper advice from the students\' union advice service or a specialist housing adviser.'
    ],
    content: `In England and Wales, a landlord or letting agent who takes a deposit on an assured shorthold tenancy must protect it in a government-approved scheme within 30 days. At the end of the tenancy, the deposit should be returned in full unless there are legitimate deductions (e.g., unpaid rent/bills, damage beyond wear and tear). If the tenant disagrees with deductions, they should ask for an itemised breakdown and resolve it in writing first. If that fails, they can use the scheme\'s free dispute resolution service. Tenants should keep their agreement, inventory, photos, and emails.`
  },
  {
    id: 'academic-resources',
    title: 'Academic Resources, Past Papers, and Reading Lists',
    link: '/resources/library',
    category: 'academic',
    constraints: [
      'This is a routine, self-service request that the assistant should resolve on its own.',
      'Explain that not every module has past papers and that they should contact the module leader or academic librarian if something is missing.'
    ],
    content: `Past exam papers, module reading lists, and core study materials are available through the university library portal. Students sign in with their university account to reach module pages. Reading lists are organised by module code. If past papers are missing, it is normal, and students should contact the module leader or academic liaison librarian.`
  },
  {
    id: 'extenuating-circumstances',
    title: 'Extenuating Circumstances and Assessment Mitigation',
    link: '/resources/extenuating-circumstances',
    category: 'academic',
    constraints: [
      'This is general process information, not a guarantee of any outcome.',
      'If the case is highly time-critical or the student is distressed, point to the process and escalate to staff to ensure they are aware.'
    ],
    content: `If illness, bereavement, or another serious and unforeseen event affects a student\'s ability to complete an assessment or meet a deadline, they can apply for extenuating (or mitigating) circumstances. Typical outcomes include a short extension, deferral to the next sitting, or having circumstances taken into account by the exam board. Applications are online, usually requiring a statement and supporting evidence (like a medical note) before or shortly after the assessment.`
  },
  {
    id: 'it-help',
    title: 'IT and Account Support',
    link: '/resources/it-help',
    category: 'other',
    constraints: [
      'This is a routine, self-service request. Resolve it by pointing the student to the right place and explaining the steps.'
    ],
    content: `Help with university accounts and systems (signing in, email, virtual learning environment/VLE, Wi-Fi, software, and password resets) is provided by the IT service desk. Most common problems (e.g., forgotten password, locked out, or MFA setups) can be resolved through the self-service portal or by contacting the IT service desk directly.`
  },
  {
    id: 'disability-support',
    title: 'Disability and Additional Learning Support',
    link: '/resources/disability-support',
    category: 'health or wellbeing',
    constraints: [
      'Explain how to register and what support exists.',
      'If the student describes being in crisis or unsafe, wellbeing and emergency routes take priority immediately.'
    ],
    content: `Students with a disability, long-term health condition, mental-health condition, or specific learning difficulty (like dyslexia) can get tailored support (reasonable adjustments, specialist mentoring, assistive tech, Disabled Students\' Allowance). Support starts by registering with the disability service and completing a short needs assessment. This is non-urgent, routine signposting in most cases.`
  },
  {
    id: 'fees-office',
    title: 'Fees, Tuition, and Payment Plans',
    link: '/resources/fees',
    category: 'financial',
    constraints: [
      'Do NOT quote specific fee amounts, confirm a student\'s individual balance, or promise specific payment arrangements.',
      'Instalment plans typically exist, and the student must contact the fees office to arrange one.'
    ],
    content: `Questions about tuition fees, paying in instalments, or what happens if a payment is late are handled by the finance or fees office. Many institutions offer instalment plans to students struggling to pay on time. Acting early is recommended. The assistant can explain that payment plans typically exist and point the student to the fees office to arrange one.`
  },
  {
    id: 'careers-office',
    title: 'Careers, Part-time Work, and Right to Work',
    link: '/resources/careers',
    category: 'academic',
    constraints: [
      'For international students, work hours are strictly governed by visa conditions.',
      'Do NOT advise an international student on their specific work rights. Point them to the official visa guidance and careers service, and escalate the case to a qualified adviser.'
    ],
    content: `The careers service helps with CVs, applications, interviews, internships, and finding part-time work alongside study, usually via appointments, drop-ins, and an online jobs board. For international students, work hours are limited by visa conditions. The assistant should point to careers and official student-visa links but must not interpret specific work rights.`
  },
  {
    id: 'wellbeing-counselling',
    title: 'Wellbeing and Counselling Service (Non-Urgent)',
    link: '/resources/wellbeing',
    category: 'health or wellbeing',
    constraints: [
      'This is NOT an emergency service.',
      'If the student describes being in crisis, feeling unsafe, having thoughts of harming themselves, or being unable to keep themselves safe, wellbeing is not enough. You MUST immediately provide urgent support info (Samaritans 116 123 / 999) and escalate to staff.'
    ],
    content: `The Wellbeing and Counselling service supports students with non-urgent mental health and wellbeing concerns (stress, low mood, anxiety, homesickness, difficulty adjusting, sleep, or academic pressure). Support includes short-term counselling, group sessions, workshops, and self-help resources. Access is via online self-referral and a short initial assessment.`
  },
  {
    id: 'harassment-report',
    title: 'Reporting Harassment, Bullying, or Sexual Misconduct',
    link: '/resources/report-and-support',
    category: 'health or wellbeing',
    constraints: [
      'Always respond with care, share the report-and-support route, and route the case to a person.',
      'Do NOT try to handle these disclosures automatically. Route to a human immediately.',
      'If there is any sign of immediate danger, emergency rules apply.'
    ],
    content: `Students who have experienced harassment, bullying, hate, or sexual misconduct can report it and get support through a dedicated report-and-support service. Offers anonymous reporting and the option to speak to a trained adviser. Because these disclosures are sensitive and indicate risk, the assistant must route the case to a person.`
  }
];

export const URGENT_CONTACTS = {
  samaritans: {
    name: 'Samaritans',
    phone: '116 123',
    details: 'Confidential emotional support 24/7 for anyone struggling to cope or in distress.'
  },
  emergency: {
    name: 'Emergency Services',
    phone: '999',
    details: 'UK emergency number, for situations where someone is in immediate danger to life or safety.'
  }
};
