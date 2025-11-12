/**
 * Integration Test Script for Frontend + Backend
 * Run this to test the complete QR login flow
 */

const API_URL = 'http://localhost:8000';

async function testAPI() {
  console.log('🧪 Testing API Integration...\n');

  try {
    // Test 1: Create Patient
    console.log('1️⃣ Creating a test patient...');
    const patientResponse = await fetch(`${API_URL}/api/patients/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Test Patient',
        age: 45,
        room: 'T101'
      }),
    });

    if (!patientResponse.ok) {
      throw new Error(`Failed to create patient: ${patientResponse.statusText}`);
    }

    const patient = await patientResponse.json();
    console.log('✅ Patient created successfully!');
    console.log(`   ID: ${patient.id}`);
    console.log(`   Name: ${patient.name}`);
    console.log(`   Room: ${patient.room}`);
    console.log(`   QR Token: ${patient.qr_token.substring(0, 20)}...`);

    // Test 2: Generate QR Code
    console.log('\n2️⃣ Generating QR code...');
    const qrResponse = await fetch(`${API_URL}/api/patients/${patient.id}/qrcode?base_url=http://localhost:3000`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!qrResponse.ok) {
      throw new Error(`Failed to generate QR: ${qrResponse.statusText}`);
    }

    const qrData = await qrResponse.json();
    console.log('✅ QR code generated successfully!');
    console.log(`   QR URL: ${qrData.qr_url}`);
    console.log(`   Token: ${qrData.qr_token.substring(0, 20)}...`);

    // Test 3: Validate Token
    console.log('\n3️⃣ Validating QR token...');
    const tokenResponse = await fetch(`${API_URL}/patient/by-token/${qrData.qr_token}`);

    if (!tokenResponse.ok) {
      throw new Error(`Failed to validate token: ${tokenResponse.statusText}`);
    }

    const patientByToken = await tokenResponse.json();
    console.log('✅ Token validated successfully!');
    console.log(`   Patient: ${patientByToken.name}`);
    console.log(`   Room: ${patientByToken.room}`);

    // Test 4: Create Entry
    console.log('\n4️⃣ Creating mood and pain entry...');
    const entryResponse = await fetch(`${API_URL}/api/entries/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        patient_id: patient.id,
        mood: 'happy',
        pain_level: 3,
        note: 'Test entry from integration test'
      }),
    });

    if (!entryResponse.ok) {
      throw new Error(`Failed to create entry: ${entryResponse.statusText}`);
    }

    const entry = await entryResponse.json();
    console.log('✅ Entry created successfully!');
    console.log(`   Mood: ${entry.mood}`);
    console.log(`   Pain Level: ${entry.pain_level}`);
    console.log(`   Note: ${entry.note}`);

    // Test 5: Get Patient Entries
    console.log('\n5️⃣ Getting patient entries...');
    const entriesResponse = await fetch(`${API_URL}/api/entries/patient/${patient.id}`);

    if (!entriesResponse.ok) {
      throw new Error(`Failed to get entries: ${entriesResponse.statusText}`);
    }

    const entries = await entriesResponse.json();
    console.log('✅ Patient entries retrieved successfully!');
    console.log(`   Total entries: ${entries.length}`);
    entries.forEach((e, i) => {
      console.log(`   Entry ${i + 1}: ${e.mood} - Pain ${e.pain_level}`);
    });

    console.log('\n🎉 All tests passed! Integration is working correctly.');

    // Return data for manual testing
    return {
      patient,
      qrData,
      patientByToken,
      entry,
      entries
    };

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Make sure the backend is running on http://localhost:8000');
    console.error('2. Check if database is connected');
    console.error('3. Verify CORS settings in backend');
    console.error('4. Check network connectivity');
    process.exit(1);
  }
}

// Test frontend URLs
function showFrontendURLs(qrData) {
  console.log('\n🌐 Frontend URLs for manual testing:');
  console.log(`   Patient Login: ${qrData.qr_url}`);
  console.log(`   Direct Token: http://localhost:3000/patient/${qrData.qr_token}`);
  console.log('\n📱 To test manually:');
  console.log('1. Start frontend: npm run dev');
  console.log('2. Open the URLs above in browser');
  console.log('3. Try scanning QR code with mobile device');
}

// Run tests
async function runTests() {
  const testData = await testAPI();

  if (testData && testData.qrData) {
    showFrontendURLs(testData.qrData);
  }

  console.log('\n🔗 Quick Links:');
  console.log('   Frontend: http://localhost:3000');
  console.log('   Backend API: http://localhost:8000/docs');
  console.log('   Patients Admin: http://localhost:3000/patients');
}

// Check if Node.js environment
if (typeof window === 'undefined') {
  // Node.js - run fetch with polyfill if needed
  if (typeof fetch === 'undefined') {
    console.log('Installing node-fetch for Node.js environment...');
    console.log('Run: npm install node-fetch');
    process.exit(1);
  }

  runTests();
} else {
  // Browser - attach to window for manual testing
  window.testIntegration = testAPI;
  console.log('Test function attached to window.testIntegration()');
  console.log('Run in browser console to test integration');
}