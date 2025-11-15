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

const COLLECTION_NAME = "leads";

export const createLead = async (leadData) => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...leadData,
      status: "new",
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      activities: [],
    });
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const updateLead = async (leadId, updates) => {
  try {
    const leadRef = doc(db, COLLECTION_NAME, leadId);
    await updateDoc(leadRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    throw error;
  }
};

export const deleteLead = async (leadId) => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, leadId));
  } catch (error) {
    throw error;
  }
};

export const getLead = async (leadId) => {
  try {
    const leadDoc = await getDoc(doc(db, COLLECTION_NAME, leadId));
    if (leadDoc.exists()) {
      return { id: leadDoc.id, ...leadDoc.data() };
    }
    return null;
  } catch (error) {
    throw error;
  }
};

export const getAllLeads = async () => {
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

export const getLeadsBySalesExecutive = async (salesExecutiveId) => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("assignedTo", "==", salesExecutiveId),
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

export const addActivityToLead = async (leadId, activity) => {
  try {
    const lead = await getLead(leadId);
    const activities = lead.activities || [];
    activities.push({
      ...activity,
      timestamp: Timestamp.now(),
    });
    await updateLead(leadId, { activities });
  } catch (error) {
    throw error;
  }
};

export const updateLeadStatus = async (leadId, newStatus) => {
  try {
    await updateLead(leadId, { status: newStatus });
    await addActivityToLead(leadId, {
      type: "status_change",
      description: `Status changed to ${newStatus}`,
    });
  } catch (error) {
    throw error;
  }
};

