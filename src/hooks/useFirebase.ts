import { useState, useEffect } from 'react';
import { db, firebaseConfig } from '../lib/firebase';
import { collection, query, onSnapshot, addDoc, updateDoc, doc, orderBy, where, deleteDoc, setDoc } from 'firebase/firestore';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import type { Collection, Expense, Company, User } from '../types';

export function useCollections(companyId?: string) {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collection(db, 'collections'), orderBy('date', 'desc'));
    if (companyId) {
      q = query(collection(db, 'collections'), where('companyId', '==', companyId), orderBy('date', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Collection));
      setCollections(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [companyId]);

  const add = async (data: Omit<Collection, 'id'>) => {
    const docRef = await addDoc(collection(db, 'collections'), data);
    return { ...data, id: docRef.id } as Collection;
  };

  return { collections, loading, add };
}

export function useExpenses(companyId?: string) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collection(db, 'expenses'), orderBy('date', 'desc'));
    if (companyId) {
      q = query(collection(db, 'expenses'), where('companyId', '==', companyId), orderBy('date', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
      setExpenses(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [companyId]);

  const add = async (data: Omit<Expense, 'id'>) => {
    await addDoc(collection(db, 'expenses'), data);
  };

  return { expenses, loading, add };
}

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'companies'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Company));
      setCompanies(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const update = async (id: string, data: Partial<Company>) => {
    await updateDoc(doc(db, 'companies', id), data);
  };

  const remove = async (id: string) => {
    await deleteDoc(doc(db, 'companies', id));
  };

  const add = async (name: string, adminUsername?: string, adminPassword?: string) => {
    const compRef = await addDoc(collection(db, 'companies'), { 
      name, 
      createdAt: new Date().toISOString(),
      categories: ['Decoration', 'Prasad', 'Events', 'Logistics', 'Other'],
      receiptTypes: ['Donation', 'Aarti', 'Prasad', 'Other']
    });

    // Create the Admin user for this company if credentials provided
    if (adminUsername && adminPassword) {
      // Use secondary app to prevent logging out Superadmin
      const apps = getApps();
      let secondaryApp = apps.find(a => a.name === 'SecondaryApp');
      if (!secondaryApp) {
        secondaryApp = initializeApp(firebaseConfig, 'SecondaryApp');
      }
      const secondaryAuth = getAuth(secondaryApp);
      
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, adminUsername, adminPassword);
      const user = userCredential.user;
      
      const fullUserData: User = {
        id: user.uid,
        username: adminUsername,
        passwordHash: '',
        role: 'Admin',
        companyId: compRef.id,
        mobileNo: '',
        status: 'Active',
        createdAt: new Date().toISOString()
      };
      
      // Save admin user into Firestore
      await setDoc(doc(db, 'users', user.uid), fullUserData);
      
      // Clean up secondary auth state
      await secondaryAuth.signOut();
    }
  };

  return { companies, loading, update, add, remove };
}

export function useSettings(companyId?: string) {
  const [categories, setCategories] = useState<string[]>([]);
  const [receiptTypes, setReceiptTypes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!companyId) return;
    const unsubscribe = onSnapshot(doc(db, 'companies', companyId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setCategories(data.categories || ['Decoration', 'Prasad', 'Events', 'Logistics', 'Other']);
        setReceiptTypes(data.receiptTypes || ['Donation', 'Aarti', 'Prasad', 'Other']);
      } else {
        setCategories(['Decoration', 'Prasad', 'Events', 'Logistics', 'Other']);
        setReceiptTypes(['Donation', 'Aarti', 'Prasad', 'Other']);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [companyId]);

  return { categories, receiptTypes, loading };
}

export function useUsers(companyId?: string) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collection(db, 'users'));
    if (companyId) {
      q = query(collection(db, 'users'), where('companyId', '==', companyId));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setUsers(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [companyId]);

  const updateStatus = async (id: string, status: string) => {
    await updateDoc(doc(db, 'users', id), { status });
  };

  return { users, loading, updateStatus };
}
