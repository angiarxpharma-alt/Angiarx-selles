"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  CardContent,
} from "@mui/material";
import { getAllSalesPerformance } from "@/services/performanceService";

export default function PerformancePage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const [performanceData, setPerformanceData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      router.push("/login");
      return;
    }
    if (currentUser.role !== "admin" && currentUser.role !== "manager") {
      router.push("/dashboard/sales");
      return;
    }
    loadPerformanceData();
  }, [currentUser]);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      const data = await getAllSalesPerformance();
      setPerformanceData(data);
    } catch (error) {
      console.error("Error loading performance data:", error);
    } finally {
      setLoading(false);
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
        <Typography variant="h4" gutterBottom>
          Sales Team Performance
        </Typography>

        <TableContainer component={Paper} sx={{ mt: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Sales Executive</strong></TableCell>
                <TableCell align="right"><strong>Total Leads</strong></TableCell>
                <TableCell align="right"><strong>Converted Leads</strong></TableCell>
                <TableCell align="right"><strong>Lost Leads</strong></TableCell>
                <TableCell align="right"><strong>Total Quotations</strong></TableCell>
                <TableCell align="right"><strong>Total Orders</strong></TableCell>
                <TableCell align="right"><strong>Completed Orders</strong></TableCell>
                <TableCell align="right"><strong>Pending Follow-ups</strong></TableCell>
                <TableCell align="right"><strong>Conversion Rate</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {performanceData.map((exec) => (
                <TableRow key={exec.id}>
                  <TableCell>{exec.name || exec.email}</TableCell>
                  <TableCell align="right">{exec.totalLeads}</TableCell>
                  <TableCell align="right">{exec.convertedLeads}</TableCell>
                  <TableCell align="right">{exec.lostLeads}</TableCell>
                  <TableCell align="right">{exec.totalQuotations}</TableCell>
                  <TableCell align="right">{exec.totalOrders}</TableCell>
                  <TableCell align="right">{exec.completedOrders}</TableCell>
                  <TableCell align="right">{exec.pendingFollowUps}</TableCell>
                  <TableCell align="right">{exec.conversionRate}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Layout>
  );
}

