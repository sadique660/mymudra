/**
 * seed-contact-leads.mjs
 *
 * Seeds 25 unique contact-form leads + 4 intentional duplicates (repeats of
 * existing leads) through the public POST /leads endpoint so the admin
 * "Contact Leads" page can be tested without manual form submissions.
 *
 * Usage:
 *   node seed-contact-leads.mjs
 *
 * The backend must be running on http://localhost:8000 (default).
 */

const API_URL = 'http://localhost:8000/api/contact-form';
const DELAY_MS = 150; // polite delay between requests

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function buildPayload(lead) {
  return {
    firstName: lead.firstName,
    lastName:  lead.lastName,
    email:     lead.email,
    phone:     lead.mobile,
    address:   lead.address,
    city:      lead.city,
    state:     lead.state,
    pincode:   lead.pincode,
  };
}

// 25 unique realistic Indian contact-form leads
const uniqueLeads = [
  { firstName: 'Aarav',     lastName: 'Sharma',     email: 'aarav.sharma@gmail.com',     mobile: '9876543210', address: '12 MG Road',            city: 'Ranchi',         state: 'Jharkhand', pincode: '834001' },
  { firstName: 'Priya',     lastName: 'Singh',      email: 'priya.singh@yahoo.com',       mobile: '8765432109', address: '34 Station Road',        city: 'Jamshedpur',     state: 'Jharkhand', pincode: '831001' },
  { firstName: 'Rahul',     lastName: 'Verma',      email: 'rahul.verma@hotmail.com',     mobile: '7654321098', address: '56 Civil Lines',         city: 'Dhanbad',        state: 'Jharkhand', pincode: '826001' },
  { firstName: 'Sneha',     lastName: 'Gupta',      email: 'sneha.gupta@gmail.com',       mobile: '9988776655', address: '78 Shyam Nagar',         city: 'Bokaro',         state: 'Jharkhand', pincode: '827001' },
  { firstName: 'Arjun',     lastName: 'Patel',      email: 'arjun.patel@gmail.com',       mobile: '8877665544', address: '90 Gandhi Chowk',        city: 'Hazaribagh',     state: 'Jharkhand', pincode: '825301' },
  { firstName: 'Kavya',     lastName: 'Nair',       email: 'kavya.nair@rediffmail.com',   mobile: '7766554433', address: '21 Lake Road',           city: 'Deoghar',        state: 'Jharkhand', pincode: '814112' },
  { firstName: 'Vikram',    lastName: 'Joshi',      email: 'vikram.joshi@gmail.com',      mobile: '9911223344', address: '43 Nehru Nagar',         city: 'Giridih',        state: 'Jharkhand', pincode: '815301' },
  { firstName: 'Pooja',     lastName: 'Mehta',      email: 'pooja.mehta@gmail.com',       mobile: '8800112233', address: '65 Rajendra Path',       city: 'Ramgarh',        state: 'Jharkhand', pincode: '829122' },
  { firstName: 'Rohit',     lastName: 'Kumar',      email: 'rohit.kumar@outlook.com',     mobile: '7799334455', address: '87 Ambedkar Nagar',      city: 'Lohardaga',      state: 'Jharkhand', pincode: '835302' },
  { firstName: 'Ananya',    lastName: 'Das',        email: 'ananya.das@gmail.com',        mobile: '9955667788', address: '101 Sadar Bazar',        city: 'Chaibasa',       state: 'Jharkhand', pincode: '833201' },
  { firstName: 'Siddharth', lastName: 'Roy',        email: 'sid.roy@gmail.com',           mobile: '8844556677', address: '22 Park Street',         city: 'Pakur',          state: 'Jharkhand', pincode: '816107' },
  { firstName: 'Meera',     lastName: 'Pillai',     email: 'meera.pillai@gmail.com',      mobile: '7733445566', address: '44 Vikas Nagar',         city: 'Dumka',          state: 'Jharkhand', pincode: '814101' },
  { firstName: 'Karthik',   lastName: 'Iyer',       email: 'karthik.iyer@yahoo.com',      mobile: '9922113344', address: '66 Kisan Colony',        city: 'Godda',          state: 'Jharkhand', pincode: '814133' },
  { firstName: 'Divya',     lastName: 'Saxena',     email: 'divya.saxena@gmail.com',      mobile: '8811002233', address: '88 Railway Colony',      city: 'Chatra',         state: 'Jharkhand', pincode: '825401' },
  { firstName: 'Amit',      lastName: 'Mishra',     email: 'amit.mishra@gmail.com',       mobile: '7700991122', address: '100 Cantonment Road',    city: 'Koderma',        state: 'Jharkhand', pincode: '825409' },
  { firstName: 'Sana',      lastName: 'Khan',       email: 'sana.khan@gmail.com',         mobile: '9977448811', address: '11 Urdu Bazar',          city: 'Palamu',         state: 'Jharkhand', pincode: '822101' },
  { firstName: 'Harsh',     lastName: 'Agarwal',    email: 'harsh.agarwal@gmail.com',     mobile: '8866337700', address: '33 Industrial Area',     city: 'Garhwa',         state: 'Jharkhand', pincode: '822114' },
  { firstName: 'Riya',      lastName: 'Chopra',     email: 'riya.chopra@gmail.com',       mobile: '7755226699', address: '55 Model Town',          city: 'Simdega',        state: 'Jharkhand', pincode: '835223' },
  { firstName: 'Varun',     lastName: 'Bose',       email: 'varun.bose@gmail.com',        mobile: '9944115588', address: '77 Officers Colony',     city: 'Gumla',          state: 'Jharkhand', pincode: '835207' },
  { firstName: 'Tanvi',     lastName: 'Reddy',      email: 'tanvi.reddy@gmail.com',       mobile: '8833004477', address: '99 Teachers Colony',     city: 'Khunti',         state: 'Jharkhand', pincode: '835210' },
  { firstName: 'Nikhil',    lastName: 'Tiwari',     email: 'nikhil.tiwari@gmail.com',     mobile: '7722113366', address: '14 Doctors Colony',      city: 'Saraikela',      state: 'Jharkhand', pincode: '832401' },
  { firstName: 'Shruti',    lastName: 'Pandey',     email: 'shruti.pandey@gmail.com',     mobile: '9900224455', address: '28 Professors Row',      city: 'West Singhbhum', state: 'Jharkhand', pincode: '833201' },
  { firstName: 'Manish',    lastName: 'Yadav',      email: 'manish.yadav@outlook.com',    mobile: '8819334466', address: '42 Shastri Nagar',       city: 'Ranchi',         state: 'Jharkhand', pincode: '834002' },
  { firstName: 'Simran',    lastName: 'Kaur',       email: 'simran.kaur@gmail.com',       mobile: '7708443355', address: '56 Sector 4 HB',         city: 'Hazaribagh',     state: 'Jharkhand', pincode: '825302' },
  { firstName: 'Deepak',    lastName: 'Srivastava', email: 'deepak.sri@gmail.com',        mobile: '9897553344', address: '70 Civil Quarters',      city: 'Jamshedpur',     state: 'Jharkhand', pincode: '831002' },
  // 15 additional leads
  { firstName: 'Reena',     lastName: 'Jha',        email: 'reena.jha@gmail.com',         mobile: '9812345670', address: '5 Bapu Nagar',           city: 'Ranchi',         state: 'Jharkhand', pincode: '834003' },
  { firstName: 'Suresh',    lastName: 'Pandita',    email: 'suresh.pandita@gmail.com',    mobile: '8712345671', address: '18 Adarsh Colony',       city: 'Dhanbad',        state: 'Jharkhand', pincode: '826002' },
  { firstName: 'Lata',      lastName: 'Bharti',     email: 'lata.bharti@yahoo.com',       mobile: '7612345672', address: '32 Shanti Path',         city: 'Bokaro',         state: 'Jharkhand', pincode: '827002' },
  { firstName: 'Gaurav',    lastName: 'Tomar',      email: 'gaurav.tomar@gmail.com',      mobile: '9712345673', address: '47 Indira Nagar',        city: 'Jamshedpur',     state: 'Jharkhand', pincode: '831003' },
  { firstName: 'Nisha',     lastName: 'Soni',       email: 'nisha.soni@gmail.com',        mobile: '8612345674', address: '61 Green Park',          city: 'Hazaribagh',     state: 'Jharkhand', pincode: '825303' },
  { firstName: 'Pankaj',    lastName: 'Dubey',      email: 'pankaj.dubey@gmail.com',      mobile: '7512345675', address: '75 Vidhya Nagar',        city: 'Deoghar',        state: 'Jharkhand', pincode: '814113' },
  { firstName: 'Anjali',    lastName: 'Shukla',     email: 'anjali.shukla@gmail.com',     mobile: '9612345676', address: '89 Civil Hospital Road', city: 'Giridih',        state: 'Jharkhand', pincode: '815302' },
  { firstName: 'Vinay',     lastName: 'Tripathi',   email: 'vinay.tripathi@gmail.com',    mobile: '8512345677', address: '3 Mohan Nagar',          city: 'Ramgarh',        state: 'Jharkhand', pincode: '829123' },
  { firstName: 'Sapna',     lastName: 'Rawat',      email: 'sapna.rawat@gmail.com',       mobile: '7412345678', address: '17 Arjun Colony',        city: 'Lohardaga',      state: 'Jharkhand', pincode: '835303' },
  { firstName: 'Mukesh',    lastName: 'Bhatt',      email: 'mukesh.bhatt@gmail.com',      mobile: '9512345679', address: '31 Tagore Road',         city: 'Chaibasa',       state: 'Jharkhand', pincode: '833202' },
  { firstName: 'Preeti',    lastName: 'Gupta',      email: 'preeti.gupta2@gmail.com',     mobile: '8412345680', address: '45 Kamla Nagar',         city: 'Palamu',         state: 'Jharkhand', pincode: '822102' },
  { firstName: 'Sanjay',    lastName: 'Misra',      email: 'sanjay.misra@gmail.com',      mobile: '7312345681', address: '59 Tilak Path',          city: 'Garhwa',         state: 'Jharkhand', pincode: '822115' },
  { firstName: 'Kavita',    lastName: 'Singh',      email: 'kavita.singh2@gmail.com',     mobile: '9412345682', address: '73 Keshav Nagar',        city: 'Koderma',        state: 'Jharkhand', pincode: '825410' },
  { firstName: 'Rajesh',    lastName: 'Verma',      email: 'rajesh.verma2@gmail.com',     mobile: '8312345683', address: '87 Patel Nagar',         city: 'Simdega',        state: 'Jharkhand', pincode: '835224' },
  { firstName: 'Sunita',    lastName: 'Devi',       email: 'sunita.devi@gmail.com',       mobile: '7212345684', address: '91 Main Market Road',    city: 'Gumla',          state: 'Jharkhand', pincode: '835208' },
];

// 4 intentional duplicates (exact copies of existing leads — server should detect these)
const duplicateLeads = [
  uniqueLeads[0],  // Aarav Sharma — duplicate #1
  uniqueLeads[4],  // Arjun Patel  — duplicate #2
  uniqueLeads[9],  // Ananya Das   — duplicate #3
  uniqueLeads[14], // Amit Mishra  — duplicate #4
];


async function postLead(lead, label) {
  try {
    const resp = await fetch(API_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(buildPayload(lead)),
    });

    const body = await resp.json().catch(() => ({}));

    if (resp.status === 201) {
      console.log(`  ✅  ${label} — created (id: ${body.lead?.id ?? '?'})`);
    } else if (resp.status === 409) {
      console.log(`  🔁  ${label} — DUPLICATE detected by server (expected)`);
    } else {
      console.warn(`  ⚠️  ${label} — HTTP ${resp.status}:`, body.message ?? body.error ?? JSON.stringify(body));
    }
  } catch (err) {
    console.error(`  ❌  ${label} — request failed:`, err.message);
  }
}

async function run() {
  console.log('─'.repeat(60));
  console.log(' Contact Leads Seed Script');
  console.log('─'.repeat(60));
  console.log(`\n📤  Posting ${uniqueLeads.length} unique leads…\n`);

  for (let i = 0; i < uniqueLeads.length; i++) {
    const lead = uniqueLeads[i];
    await postLead(lead, `[${String(i + 1).padStart(2, '0')}] ${lead.firstName} ${lead.lastName}`);
    await sleep(DELAY_MS);
  }

  console.log(`\n🔁  Posting ${duplicateLeads.length} intentional duplicate leads…\n`);
  for (let i = 0; i < duplicateLeads.length; i++) {
    const lead = duplicateLeads[i];
    await postLead(lead, `[DUP-${i + 1}] ${lead.firstName} ${lead.lastName}`);
    await sleep(DELAY_MS);
  }

  console.log('\n─'.repeat(60));
  console.log(' Done! Open the admin panel → Contact Leads to verify.');
  console.log('─'.repeat(60));
}

run();
