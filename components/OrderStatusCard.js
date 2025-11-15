"use client";

import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Button,
  Menu,
  MenuItem,
  Link,
} from "@mui/material";
import { useState } from "react";
import { format } from "date-fns";
import { Description as DescriptionIcon } from "@mui/icons-material";

const statusColors = {
  pending: "warning",
  in_production: "info",
  ready_for_dispatch: "primary",
  dispatched: "secondary",
  completed: "success",
};

export default function OrderStatusCard({
  order,
  onStatusChange,
  currentUserRole,
}) {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleStatusClick = (event) => {
    if (currentUserRole === "admin" || currentUserRole === "manager") {
      setAnchorEl(event.currentTarget);
    }
  };

  const handleStatusSelect = (newStatus) => {
    onStatusChange(order.id, newStatus);
    setAnchorEl(null);
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
          <Box>
            <Typography variant="h6">Order #{order.orderNumber || order.id.slice(0, 8)}</Typography>
            {order.leadCompanyName && (
              <Typography variant="body2" color="text.secondary">
                Company: {order.leadCompanyName}
              </Typography>
            )}
          </Box>
          <Chip
            label={order.status?.replace("_", " ").toUpperCase()}
            color={statusColors[order.status] || "default"}
            onClick={handleStatusClick}
            sx={{ cursor: currentUserRole === "admin" || currentUserRole === "manager" ? "pointer" : "default" }}
          />
        </Box>

        <Box mb={2}>
          {order.productName && (
            <Typography variant="body2">
              <strong>Product:</strong> {order.productName}
            </Typography>
          )}
          {order.quantity && (
            <Typography variant="body2">
              <strong>Quantity:</strong> {order.quantity}
            </Typography>
          )}
          {order.totalAmount && (
            <Typography variant="body2">
              <strong>Amount:</strong> ₹{order.totalAmount.toLocaleString()}
            </Typography>
          )}
          {order.createdAt && (
            <Typography variant="body2" color="text.secondary">
              Created: {format(order.createdAt.toDate(), "MMM dd, yyyy")}
            </Typography>
          )}
        </Box>

        {order.documents && order.documents.length > 0 && (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Documents:
            </Typography>
            {order.documents.map((doc, index) => (
              <Box key={index} display="flex" alignItems="center" gap={1} mb={1}>
                <DescriptionIcon fontSize="small" />
                <Link href={doc.url} target="_blank" rel="noopener noreferrer">
                  {doc.name || `Document ${index + 1}`}
                </Link>
              </Box>
            ))}
          </Box>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
        >
          <MenuItem onClick={() => handleStatusSelect("pending")}>Pending</MenuItem>
          <MenuItem onClick={() => handleStatusSelect("in_production")}>In Production</MenuItem>
          <MenuItem onClick={() => handleStatusSelect("ready_for_dispatch")}>Ready for Dispatch</MenuItem>
          <MenuItem onClick={() => handleStatusSelect("dispatched")}>Dispatched</MenuItem>
          <MenuItem onClick={() => handleStatusSelect("completed")}>Completed</MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
}

