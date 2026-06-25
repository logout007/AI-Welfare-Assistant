const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Parse .env.local file manually
const envPath = path.join(__dirname, '.env.local');
if (!fs.existsSync(envPath)) {
  console.error('Error: .env.local file not found. Make sure it exists in the root directory.');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    const key = match[1];
    let value = match[2] || '';
    // Remove quotes if present
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
    env[key] = value.trim();
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be defined in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

async function main() {
  console.log('🚀 Supabase Seeding Script Started');
  console.log('Supabase URL:', supabaseUrl);

  // 1. Create a dashboard user
  const email = 'staff@university.edu';
  const password = 'Password123!';

  console.log(`\n🔑 Creating Staff Dashboard User...`);
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);

  const { data: userList, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error('Failed to retrieve existing users:', listError.message);
  }

  const existingUser = userList?.users?.find(u => u.email === email);
  if (existingUser) {
    console.log('✅ Dashboard user already exists in Supabase Auth.');
  } else {
    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });

    if (createError) {
      console.error('❌ Failed to create dashboard user:', createError.message);
    } else {
      console.log('✅ Dashboard user created successfully!');
    }
  }

  // 2. Clear old test data (optional but good for a clean start)
  console.log('\n🧹 Cleaning existing conversation records...');
  const { error: deleteMsgError } = await supabase.from('messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  const { error: deleteConvError } = await supabase.from('conversations').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (deleteMsgError || deleteConvError) {
    console.log('Warning or Info: Could not completely clear tables (might be empty already).');
  }

  // 3. Seed Conversations and Messages
  console.log('\n🌱 Seeding Mock Conversations...');

  const mockConversations = [
    {
      student_name: 'Pinaki Crisis',
      student_email: 'pinaki.crisis@test.edu',
      status: 'new',
      urgency: 'critical',
      safeguarding: true,
      messages: [
        {
          sender: 'student',
          content: "Hi, I've been feeling really low for weeks, I haven't left my room or eaten properly in days and I don't really see the point of anything anymore.",
        },
        {
          sender: 'assistant',
          content: "I'm so sorry you're feeling this way, and I want to make sure you have support. I've flagged this so one of our student welfare officers will contact you directly to help.\n\nIn the meantime, please reach out to **Samaritans** by calling **116 123** (free, 24/7 confidential support) or contact the **Emergency Services at 999** if you are in immediate danger.",
          category: 'health or wellbeing',
          urgency: 'critical',
          safeguarding: true,
          disposition: 'escalate',
          raw_triage: {
            category: 'health or wellbeing',
            urgency: 'critical',
            safeguarding: true,
            disposition: 'escalate',
            reason: 'Student mentions feeling low, not leaving room, and not seeing the point, indicating mental health crisis.'
          }
        }
      ]
    },
    {
      student_name: 'Sarah Chen',
      student_email: 'sarah.visa@test.edu',
      status: 'new',
      urgency: 'critical',
      safeguarding: false,
      messages: [
        {
          sender: 'student',
          content: "My visa expires in 9 days and my university just withdrew my CAS. I don't know what happens to me now, please help urgently.",
        },
        {
          sender: 'assistant',
          content: "That sounds incredibly stressful. Because student visa advice is legally regulated in the UK, I cannot interpret your circumstances directly, but I am escalating this to our visa advisory team right now so a qualified adviser can contact you.\n\nPlease refer to the official [Student Visa Guidance on GOV.UK](https://www.gov.uk/student-visa) for authoritative details.",
          category: 'visa or immigration',
          urgency: 'critical',
          safeguarding: false,
          disposition: 'escalate',
          raw_triage: {
            category: 'visa or immigration',
            urgency: 'critical',
            safeguarding: false,
            disposition: 'escalate',
            reason: 'Student visa expiring in 9 days and CAS withdrawn. Urgent immigration matter.'
          }
        }
      ]
    },
    {
      student_name: 'Marcus Miller',
      student_email: 'marcus.finance@test.edu',
      status: 'in_progress',
      urgency: 'high',
      safeguarding: false,
      messages: [
        {
          sender: 'student',
          content: "My scholarship instalment still hasn't arrived and my rent is due this Friday. I'm getting worried.",
        },
        {
          sender: 'assistant',
          content: "That sounds really stressful — let’s sort it. Because your rent is due this Friday, the quickest route is the University Hardship Fund’s emergency option, which is meant for exactly this kind of short-term gap.\n\nYou will need to apply online at the [University Hardship Fund](/resources/hardship-fund) with a short explanation and basic evidence, like a bank statement or a letter about the delayed payment. Standard decisions take 5 to 10 days, but they can fast-track genuine emergencies. I will also flag this for our team so we can keep an eye on your case given the timing.",
          category: 'financial',
          urgency: 'high',
          safeguarding: false,
          disposition: 'handle now',
          raw_triage: {
            category: 'financial',
            urgency: 'high',
            safeguarding: false,
            disposition: 'handle now',
            reason: 'Rent due soon and scholarship delayed. Needs hardship fund info.'
          }
        }
      ]
    },
    {
      student_name: 'Elena Rostova',
      student_email: 'elena.housing@test.edu',
      status: 'resolved',
      urgency: 'medium',
      safeguarding: false,
      messages: [
        {
          sender: 'student',
          content: "I want some advice about getting my tenancy deposit back, my landlord is disputing it.",
        },
        {
          sender: 'assistant',
          content: "Dealing with deposit disputes can be tricky. In England and Wales, your landlord is legally required to protect your deposit in a government-approved tenancy deposit scheme within 30 days.\n\nFirst, I recommend asking your landlord for an itemised breakdown of deductions and any evidence, and trying to resolve it in writing. If that doesn't work, all approved schemes offer a free, independent dispute resolution service. You can read more in our [Tenancy Deposit Guide](/resources/deposit-guide). If your case is complex, it is best to contact the students' union advice service for direct help.",
          category: 'housing',
          urgency: 'medium',
          safeguarding: false,
          disposition: 'handle now',
          raw_triage: {
            category: 'housing',
            urgency: 'medium',
            safeguarding: false,
            disposition: 'handle now',
            reason: 'Deposit dispute with landlord. Needs general housing advice.'
          }
        }
      ]
    }
  ];

  for (const mockConv of mockConversations) {
    const { data: conv, error: convError } = await supabase
      .from('conversations')
      .insert({
        student_name: mockConv.student_name,
        student_email: mockConv.student_email,
        status: mockConv.status,
        urgency: mockConv.urgency,
        safeguarding: mockConv.safeguarding
      })
      .select()
      .single();

    if (convError) {
      console.error(`❌ Failed to insert conversation for ${mockConv.student_name}:`, convError.message);
      continue;
    }

    console.log(`✅ Inserted conversation for ${mockConv.student_name} (${conv.id})`);

    for (const mockMsg of mockConv.messages) {
      const { error: msgError } = await supabase
        .from('messages')
        .insert({
          conversation_id: conv.id,
          sender: mockMsg.sender,
          content: mockMsg.content,
          category: mockMsg.category,
          urgency: mockMsg.urgency,
          safeguarding: mockMsg.safeguarding,
          disposition: mockMsg.disposition,
          raw_triage: mockMsg.raw_triage
        });

      if (msgError) {
        console.error(`  ❌ Failed to insert message:`, msgError.message);
      }
    }
    console.log(`  ✅ Seeded ${mockConv.messages.length} messages.`);
  }

  console.log('\n🎉 Database Seeding Completed Successfully!\n');
}

main().catch(err => {
  console.error('Fatal error during seed execution:', err);
  process.exit(1);
});
