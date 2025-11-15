"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import OrderStatusCard from "@/components/OrderStatusCard";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  MenuItem,
  Input,
} from "@mui/material";
import { Add as AddIcon, CloudUpload as CloudUploadIcon } from "@mui/icons-material";
import { createOrder, getAllOrders, getOrdersBySalesExecutive, updateOrderStatus, addDocumentToOrder } from "@/services/ordersService";
import { uploadOrderDocument } from "@/services/storageService";
import { getAllQuotations } from "@/services/quotationsService";
import { getAllLeads, getLead } from "@/services/leadsService";

export default function OrdersPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [uploadDialog, setUploadDialog] = useState(null);
  const [quotations, setQuotations] = useState([]);
  const [leads, setLeads] = useState([]);
  const [formData, setFormData] = useState({
    leadId: "",
    quotationId: "",
    productName: "",
    quantity: "",
    totalAmount: "",
  });

  useEffect(() => {
    if (!currentUser) {
      router.push("/login");
      return;
    }
    loadOrders();
    if (currentUser.role === "admin" || currentUser.role === "manager") {
      loadQuotations();
      loadLeads();
    }
  }, [currentUser]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      let ordersData;
      if (currentUser.role === "admin" || currentUser.role === "manager") {
        ordersData = await getAllOrders();
      } else {
        ordersData = await getOrdersBySalesExecutive(currentUser.uid);
      }

      // Enrich with lead information
      const enrichedOrders = await Promise.all(
        ordersData.map(async (order) => {
          if (order.leadId) {
            const lead = await getLead(order.leadId);
            return { ...order, leadCompanyName: lead?.companyName || "Unknown" };
          }
          return order;
        })
      );

      setOrders(enrichedOrders);
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadQuotations = async () => {
    try {
      const quotationsData = await getAllQuotations();
      setQuotations(quotationsData);
    } catch (error) {
      console.error("Error loading quotations:", error);
    }
  };

  const loadLeads = async () => {
    try {
      const leadsData = await getAllLeads();
      setLeads(leadsData);
    } catch (error) {
      console.error("Error loading leads:", error);
    }
  };

  const handleCreateOrder = async () => {
    try {
      const quotation = quotations.find((q) => q.id === formData.quotationId);
      await createOrder({
        ...formData,
        salesExecutiveId: currentUser.uid,
        salesExecutiveName: currentUser.name || currentUser.email,
        orderNumber: `ORD-${Date.now()}`,
        productName: quotation?.productName || formData.productName,
        quantity: quotation?.quantity || formData.quantity,
        totalAmount: parseFloat(formData.totalAmount || quotation?.price || 0),
      });
      setOpenDialog(false);
      setFormData({
        leadId: "",
        quotationId: "",
        productName: "",
        quantity: "",
        totalAmount: "",
      });
      loadOrders();
    } catch (error) {
      console.error("Error creating order:", error);
      alert("Failed to create order");
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      loadOrders();
    } catch (error) {
      console.error("Error updating order status:", error);
    }
  };

  const handleFileUpload = async (orderId, file, documentType) => {
    try {
      const downloadURL = await uploadOrderDocument(file, orderId, documentType);
      await addDocumentToOrder(orderId, downloadURL, file.name, documentType);
      setUploadDialog(null);
      loadOrders();
    } catch (error) {
      console.error("Error uploading document:", error);
      alert("Failed to upload document");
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
          <Typography variant="h4">Orders</Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
          >
            Create Order
          </Button>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {orders.map((order) => (
            <Box key={order.id} display="flex" gap={2}>
              <Box sx={{ flex: 1 }}>
                <OrderStatusCard
                  order={order}
                  onStatusChange={handleStatusChange}
                  currentUserRole={currentUser.role}
                />
              </Box>
              <Button
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                onClick={() => setUploadDialog(order.id)}
              >
                Upload Document
              </Button>
            </Box>
          ))}
        </Box>

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Create New Order</DialogTitle>
          <DialogContent>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                select
                label="Lead"
                value={formData.leadId}
                onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
              >
                {leads.map((lead) => (
                  <MenuItem key={lead.id} value={lead.id}>
                    {lead.companyName}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                fullWidth
                select
                label="Quotation (Optional)"
                value={formData.quotationId}
                onChange={(e) => {
                  const quotation = quotations.find((q) => q.id === e.target.value);
                  setFormData({
                    ...formData,
                    quotationId: e.target.value,
                    productName: quotation?.productName || "",
                    quantity: quotation?.quantity || "",
                    totalAmount: quotation?.price || "",
                  });
                }}
              >
                <MenuItem value="">None</MenuItem>
                {quotations.map((quotation) => (
                  <MenuItem key={quotation.id} value={quotation.id}>
                    {quotation.productName} - ₹{quotation.price}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                fullWidth
                label="Product Name"
                value={formData.productName}
                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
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
              <TextField
                fullWidth
                label="Total Amount"
                type="number"
                value={formData.totalAmount}
                onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                required
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button onClick={handleCreateOrder} variant="contained">
              Create
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={Boolean(uploadDialog)} onClose={() => setUploadDialog(null)} maxWidth="sm" fullWidth>
          <DialogTitle>Upload Document</DialogTitle>
          <DialogContent>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                select
                label="Document Type"
                id="documentType"
                defaultValue="po"
              >
                <MenuItem value="po">PO Copy</MenuItem>
                <MenuItem value="invoice">Invoice</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </TextField>
              <Input
                type="file"
                inputProps={{ accept: "image/*,.pdf,.doc,.docx" }}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const documentType = document.getElementById("documentType").value;
                    handleFileUpload(uploadDialog, file, documentType);
                  }
                }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setUploadDialog(null)}>Cancel</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
}

