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

const COLLECTION_NAME = "orders";

export const createOrder = async (orderData) => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...orderData,
      status: "pending",
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      documents: [],
    });
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const updateOrder = async (orderId, updates) => {
  try {
    const orderRef = doc(db, COLLECTION_NAME, orderId);
    await updateDoc(orderRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    throw error;
  }
};

export const deleteOrder = async (orderId) => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, orderId));
  } catch (error) {
    throw error;
  }
};

export const getOrder = async (orderId) => {
  try {
    const orderDoc = await getDoc(doc(db, COLLECTION_NAME, orderId));
    if (orderDoc.exists()) {
      return { id: orderDoc.id, ...orderDoc.data() };
    }
    return null;
  } catch (error) {
    throw error;
  }
};

export const getAllOrders = async () => {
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

export const getOrdersBySalesExecutive = async (salesExecutiveId) => {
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

export const getOrdersByLead = async (leadId) => {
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

export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    await updateOrder(orderId, { status: newStatus });
  } catch (error) {
    throw error;
  }
};

export const addDocumentToOrder = async (orderId, documentUrl, documentName, documentType) => {
  try {
    const order = await getOrder(orderId);
    const documents = order.documents || [];
    documents.push({
      url: documentUrl,
      name: documentName,
      type: documentType,
      uploadedAt: Timestamp.now(),
    });
    await updateOrder(orderId, { documents });
  } catch (error) {
    throw error;
  }
};

