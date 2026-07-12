import { auth, db } from './lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, addDoc, collection } from 'firebase/firestore';

async function seedData() {
  console.log('Starting seed process...');
  
  try {
    // 1. Create a Company
    console.log('Creating default company...');
    const companyRef = await addDoc(collection(db, 'companies'), {
      name: 'Brasswadicha Raja',
      address: 'Gaondevi Road, Near Damodar Park, Ghatkopar West, Mumbai, Maharashtra 400086',
      aboutUsText: 'Ekta Mitra Mandal, affectionately known as Brasswadicha Raja...',
      createdAt: new Date().toISOString(),
      categories: ['Decoration', 'Prasad', 'Events', 'Logistics', 'Other'],
      receiptTypes: ['Donation', 'Aarti', 'Prasad', 'Other']
    });
    console.log('Created Company with ID:', companyRef.id);

    // 2. Create Superadmin User
    console.log('Creating superadmin user...');
    const email = 'superadmin@bappafund.com';
    const password = 'superadmin123';
    
    // Check if user already exists (this will fail if already exists, which is fine, we catch it)
    let userRecord;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      userRecord = userCredential.user;
      console.log('Superadmin auth created successfully.');
    } catch (e: any) {
      if (e.code === 'auth/email-already-in-use') {
        console.log('Superadmin auth already exists. Skipping auth creation.');
        // We can't easily get the UID without Admin SDK if they exist but we didn't just create them.
        // For this script, we'll assume it worked or fail gracefully.
        return;
      }
      throw e;
    }

    if (userRecord) {
      await setDoc(doc(db, 'users', userRecord.uid), {
        id: userRecord.uid,
        username: email,
        passwordHash: '',
        role: 'Superadmin',
        status: 'Active',
        companyId: companyRef.id,
        createdAt: new Date().toISOString()
      });
      console.log('Superadmin user document created in Firestore.');
    }

    console.log('\n--- SEED COMPLETE ---');
    console.log(`Login Email: ${email}`);
    console.log(`Login Password: ${password}`);
    
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    process.exit(0);
  }
}

seedData();
