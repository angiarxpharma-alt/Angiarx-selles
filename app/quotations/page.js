"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import QuotationForm from "@/components/QuotationForm";
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Chip,
  Grid,
  IconButton,
} from "@mui/material";
import { Add as AddIcon, Edit as EditIcon } from "@mui/icons-material";
import { format } from "date-fns";
import { createQuotation, getAllQuotations, getQuotationsBySalesExecutive } from "@/services/quotationsService";
import { getLead } from "@/services/leadsService";

export default function QuotationsPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState(null);

  useEffect(() => {
    if (!currentUser) {
      router.push("/login");
      return;
    }
    loadQuotations();
  }, [currentUser]);

  const loadQuotations = async () => {
    try {
      setLoading(true);
      let quotationsData;
      if (currentUser.role === "admin" || currentUser.role === "manager") {
        quotationsData = await getAllQuotations();
      } else {
        quotationsData = await getQuotationsBySalesExecutive(currentUser.uid);
      }

      // Enrich with lead information
      const enrichedQuotations = await Promise.all(
        quotationsData.map(async (quotation) => {
          if (quotation.leadId) {
            const lead = await getLead(quotation.leadId);
            return { ...quotation, leadCompanyName: lead?.companyName || "Unknown" };
          }
          return quotation;
        })
      );

      setQuotations(enrichedQuotations);
    } catch (error) {
      console.error("Error loading quotations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuotation = async (formData) => {
    try {
      await createQuotation({
        ...formData,
        salesExecutiveId: currentUser.uid,
        salesExecutiveName: currentUser.name || currentUser.email,
        date: new Date().toISOString(),
      });
      setOpenDialog(false);
      setSelectedLeadId(null);
      loadQuotations();
    } catch (error) {
      console.error("Error creating quotation:", error);
      alert("Failed to create quotation");
    }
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
          <Typography variant="h4">Quotations</Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
          >
            Create Quotation
          </Button>
        </Box>

        <Grid container spacing={2}>
          {quotations.map((quotation) => (
            <Grid item xs={12} md={6} lg={4} key={quotation.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                    <Box>
                      <Typography variant="h6">{quotation.productName}</Typography>
                      {quotation.leadCompanyName && (
                        <Typography variant="body2" color="text.secondary">
                          {quotation.leadCompanyName}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                  <Typography variant="body2">
                    <strong>Quantity:</strong> {quotation.quantity}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Price:</strong> ₹{parseFloat(quotation.price || 0).toLocaleString()}
                  </Typography>
                  {quotation.date && (
                    <Typography variant="body2" color="text.secondary">
                      Date: {format(new Date(quotation.date), "MMM dd, yyyy")}
                    </Typography>
                  )}
                  {quotation.remarks && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <strong>Remarks:</strong> {quotation.remarks}
                    </Typography>
                  )}
                  {quotation.salesExecutiveName && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      By: {quotation.salesExecutiveName}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <QuotationForm
          open={openDialog}
          onClose={() => {
            setOpenDialog(false);
            setSelectedLeadId(null);
          }}
          onSubmit={handleCreateQuotation}
          leadId={selectedLeadId}
        />
      </Box>
    </Layout>
  );
}

