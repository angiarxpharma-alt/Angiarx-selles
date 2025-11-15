import {
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export const getSalesPerformance = async (salesExecutiveId) => {
  try {
    // Get all leads assigned to this sales executive
    const leadsQuery = query(
      collection(db, "leads"),
      where("assignedTo", "==", salesExecutiveId)
    );
    const leadsSnapshot = await getDocs(leadsQuery);
    const allLeads = leadsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Get all quotations by this sales executive
    const quotationsQuery = query(
      collection(db, "quotations"),
      where("salesExecutiveId", "==", salesExecutiveId)
    );
    const quotationsSnapshot = await getDocs(quotationsQuery);
    const allQuotations = quotationsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Get all orders by this sales executive
    const ordersQuery = query(
      collection(db, "orders"),
      where("salesExecutiveId", "==", salesExecutiveId)
    );
    const ordersSnapshot = await getDocs(ordersQuery);
    const allOrders = ordersSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Calculate metrics
    const totalLeads = allLeads.length;
    const confirmedLeads = allLeads.filter((lead) => lead.status === "confirmed").length;
    const lostLeads = allLeads.filter((lead) => lead.status === "lost").length;
    const convertedLeads = confirmedLeads;
    const totalQuotations = allQuotations.length;
    const totalOrders = allOrders.length;
    const completedOrders = allOrders.filter((order) => order.status === "completed").length;
    
    // Pending follow-ups (leads that are not confirmed or lost and have no recent activity)
    const now = new Date();
    const pendingFollowUps = allLeads.filter((lead) => {
      if (lead.status === "confirmed" || lead.status === "lost") return false;
      if (!lead.activities || lead.activities.length === 0) return true;
      const lastActivity = lead.activities[lead.activities.length - 1];
      const lastActivityDate = lastActivity.timestamp?.toDate() || new Date(0);
      const daysSinceLastActivity = (now - lastActivityDate) / (1000 * 60 * 60 * 24);
      return daysSinceLastActivity > 7; // More than 7 days since last activity
    }).length;

    const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;

    return {
      totalLeads,
      convertedLeads,
      lostLeads,
      totalQuotations,
      totalOrders,
      completedOrders,
      pendingFollowUps,
      conversionRate: conversionRate.toFixed(2),
    };
  } catch (error) {
    throw error;
  }
};

export const getAllSalesPerformance = async () => {
  try {
    // Get all sales executives
    const usersQuery = query(
      collection(db, "users"),
      where("role", "==", "sales_executive")
    );
    const usersSnapshot = await getDocs(usersQuery);
    const salesExecutives = usersSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Get performance for each sales executive
    const performanceData = await Promise.all(
      salesExecutives.map(async (executive) => {
        const performance = await getSalesPerformance(executive.id);
        return {
          ...executive,
          ...performance,
        };
      })
    );

    return performanceData;
  } catch (error) {
    throw error;
  }
};

