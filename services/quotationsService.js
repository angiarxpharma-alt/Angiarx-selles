import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";

const COLLECTION_NAME = "quotations";

export const createQuotation = async (quotationData) => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...quotationData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const updateQuotation = async (quotationId, updates) => {
  try {
    const quotationRef = doc(db, COLLECTION_NAME, quotationId);
    await updateDoc(quotationRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    throw error;
  }
};

export const deleteQuotation = async (quotationId) => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, quotationId));
  } catch (error) {
    throw error;
  }
};

export const getQuotation = async (quotationId) => {
  try {
    const quotationDoc = await getDoc(doc(db, COLLECTION_NAME, quotationId));
    if (quotationDoc.exists()) {
      return { id: quotationDoc.id, ...quotationDoc.data() };
    }
    return null;
  } catch (error) {
    throw error;
  }
};

export const getAllQuotations = async () => {
  try {
    const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    throw error;
  }
};

export const getQuotationsBySalesExecutive = async (salesExecutiveId) => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("salesExecutiveId", "==", salesExecutiveId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    throw error;
  }
};

export const getQuotationsByLead = async (leadId) => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("leadId", "==", leadId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    throw error;
  }
};

