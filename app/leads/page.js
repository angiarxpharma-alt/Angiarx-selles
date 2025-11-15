"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import LeadCard from "@/components/LeadCard";
import ActivityTimeline from "@/components/ActivityTimeline";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Tabs,
  Tab,
  Grid,
  MenuItem,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { createLead, getAllLeads, getLeadsBySalesExecutive, updateLeadStatus, addActivityToLead, updateLead } from "@/services/leadsService";
import { getSalesExecutives } from "@/services/usersService";
import { getUser } from "@/services/usersService";

export default function LeadsPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [salesExecutives, setSalesExecutives] = useState([]);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    companyName: "",
    contactName: "",
    phone: "",
    email: "",
    productRequirement: "",
    quantity: "",
    assignedTo: "",
  });

  useEffect(() => {
    if (!currentUser) {
      router.push("/login");
      return;
    }
    loadLeads();
    if (currentUser.role === "admin" || currentUser.role === "manager") {
      loadSalesExecutives();
    }
  }, [currentUser]);

  const loadLeads = async () => {
    try {
      setLoading(true);
      let leadsData;
      if (currentUser.role === "admin" || currentUser.role === "manager") {
        leadsData = await getAllLeads();
      } else {
        leadsData = await getLeadsBySalesExecutive(currentUser.uid);
      }

      // Enrich with assigned user names
      const enrichedLeads = await Promise.all(
        leadsData.map(async (lead) => {
          if (lead.assignedTo) {
            const user = await getUser(lead.assignedTo);
            return { ...lead, assignedToName: user?.name || "Unknown" };
          }
          return lead;
        })
      );

      setLeads(enrichedLeads);
    } catch (error) {
      console.error("Error loading leads:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSalesExecutives = async () => {
    try {
      const execs = await getSalesExecutives();
      setSalesExecutives(execs);
    } catch (error) {
      console.error("Error loading sales executives:", error);
    }
  };

  const handleCreateLead = async () => {
    try {
      await createLead({
        ...formData,
        assignedTo: formData.assignedTo || currentUser.uid,
        salesExecutiveId: formData.assignedTo || currentUser.uid,
      });
      setOpenDialog(false);
      setFormData({
        companyName: "",
        contactName: "",
        phone: "",
        email: "",
        productRequirement: "",
        quantity: "",
        assignedTo: "",
      });
      loadLeads();
    } catch (error) {
      console.error("Error creating lead:", error);
      alert("Failed to create lead");
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      await updateLeadStatus(leadId, newStatus);
      loadLeads();
    } catch (error) {
      console.error("Error updating lead status:", error);
    }
  };

  const handleAssign = async (leadId, salesExecutiveId) => {
    try {
      await updateLead(leadId, { assignedTo: salesExecutiveId, salesExecutiveId });
      await addActivityToLead(leadId, {
        type: "note",
        description: `Lead assigned to sales executive`,
      });
      loadLeads();
    } catch (error) {
      console.error("Error assigning lead:", error);
    }
  };

  const filteredLeads = () => {
    if (tabValue === 0) return leads;
    const statusMap = ["new", "quoted", "in_negotiation", "confirmed", "lost"];
    return leads.filter((lead) => lead.status === statusMap[tabValue - 1]);
  };

  if (loading) {
    return (
      <Layout>
        <Typography>Loading...</Typography>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">Leads</Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
          >
            Add Lead
          </Button>
        </Box>

        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
          <Tab label="All" />
          <Tab label="New" />
          <Tab label="Quoted" />
          <Tab label="In Negotiation" />
          <Tab label="Confirmed" />
          <Tab label="Lost" />
        </Tabs>

        <Grid container spacing={2}>
          <Grid item xs={12} md={selectedLead ? 6 : 12}>
            {filteredLeads().map((lead) => (
              <LeadCard
                key={lead.id}
                lead={{ ...lead, onClick: () => setSelectedLead(lead) }}
                onStatusChange={handleStatusChange}
                onAssign={handleAssign}
                salesExecutives={salesExecutives}
                currentUserRole={currentUser.role}
              />
            ))}
          </Grid>
          {selectedLead && (
            <Grid item xs={12} md={6}>
              <Box sx={{ position: "sticky", top: 80 }}>
                <Typography variant="h6" gutterBottom>
                  Activity Timeline
                </Typography>
                <ActivityTimeline activities={selectedLead.activities || []} />
                <Button
                  variant="outlined"
                  onClick={() => setSelectedLead(null)}
                  sx={{ mt: 2 }}
                >
                  Close
                </Button>
              </Box>
            </Grid>
          )}
        </Grid>

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Create New Lead</DialogTitle>
          <DialogContent>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                label="Company Name"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                required
              />
              <TextField
                fullWidth
                label="Contact Name"
                value={formData.contactName}
                onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                required
              />
              <TextField
                fullWidth
                label="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
              <TextField
                fullWidth
                label="Product Requirement"
                value={formData.productRequirement}
                onChange={(e) => setFormData({ ...formData, productRequirement: e.target.value })}
                required
              />
              <TextField
                fullWidth
                label="Quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                required
              />
              {(currentUser.role === "admin" || currentUser.role === "manager") && (
                <TextField
                  fullWidth
                  select
                  label="Assign To"
                  value={formData.assignedTo}
                  onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                >
                  {salesExecutives.map((exec) => (
                    <MenuItem key={exec.id} value={exec.id}>
                      {exec.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button onClick={handleCreateLead} variant="contained">
              Create
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
}

