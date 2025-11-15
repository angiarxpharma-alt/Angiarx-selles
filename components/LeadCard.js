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
} from "@mui/material";
import { useState } from "react";
import { format } from "date-fns";

const statusColors = {
  new: "primary",
  quoted: "info",
  in_negotiation: "warning",
  confirmed: "success",
  lost: "error",
};

export default function LeadCard({ lead, onStatusChange, onAssign, salesExecutives, currentUserRole }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [assignAnchorEl, setAssignAnchorEl] = useState(null);

  const handleStatusClick = (event) => {
    if (currentUserRole === "admin" || currentUserRole === "manager") {
      setAnchorEl(event.currentTarget);
    }
  };

  const handleAssignClick = (event) => {
    if (currentUserRole === "admin" || currentUserRole === "manager") {
      setAssignAnchorEl(event.currentTarget);
    }
  };

  const handleStatusSelect = (newStatus) => {
    onStatusChange(lead.id, newStatus);
    setAnchorEl(null);
  };

  const handleAssignSelect = (salesExecutiveId) => {
    onAssign(lead.id, salesExecutiveId);
    setAssignAnchorEl(null);
  };

  return (
    <Card sx={{ mb: 2, cursor: "pointer" }} onClick={() => lead.onClick && lead.onClick()}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
          <Box>
            <Typography variant="h6">{lead.companyName}</Typography>
            <Typography variant="body2" color="text.secondary">
              Contact: {lead.contactName}
            </Typography>
          </Box>
          <Chip
            label={lead.status?.replace("_", " ").toUpperCase()}
            color={statusColors[lead.status] || "default"}
            onClick={handleStatusClick}
            sx={{ cursor: currentUserRole === "admin" || currentUserRole === "manager" ? "pointer" : "default" }}
          />
        </Box>

        <Box mb={2}>
          <Typography variant="body2">
            <strong>Phone:</strong> {lead.phone}
          </Typography>
          <Typography variant="body2">
            <strong>Email:</strong> {lead.email}
          </Typography>
          <Typography variant="body2">
            <strong>Product:</strong> {lead.productRequirement}
          </Typography>
          <Typography variant="body2">
            <strong>Quantity:</strong> {lead.quantity}
          </Typography>
          {lead.assignedToName && (
            <Typography variant="body2">
              <strong>Assigned to:</strong> {lead.assignedToName}
            </Typography>
          )}
          {lead.createdAt && (
            <Typography variant="body2" color="text.secondary">
              Created: {format(lead.createdAt.toDate(), "MMM dd, yyyy")}
            </Typography>
          )}
        </Box>

        {(currentUserRole === "admin" || currentUserRole === "manager") && (
          <Box display="flex" gap={1}>
            <Button
              size="small"
              variant="outlined"
              onClick={handleAssignClick}
            >
              Assign
            </Button>
          </Box>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
        >
          <MenuItem onClick={() => handleStatusSelect("new")}>New</MenuItem>
          <MenuItem onClick={() => handleStatusSelect("quoted")}>Quoted</MenuItem>
          <MenuItem onClick={() => handleStatusSelect("in_negotiation")}>In Negotiation</MenuItem>
          <MenuItem onClick={() => handleStatusSelect("confirmed")}>Confirmed</MenuItem>
          <MenuItem onClick={() => handleStatusSelect("lost")}>Lost</MenuItem>
        </Menu>

        <Menu
          anchorEl={assignAnchorEl}
          open={Boolean(assignAnchorEl)}
          onClose={() => setAssignAnchorEl(null)}
        >
          {salesExecutives.map((exec) => (
            <MenuItem
              key={exec.id}
              onClick={() => handleAssignSelect(exec.id)}
            >
              {exec.name}
            </MenuItem>
          ))}
        </Menu>
      </CardContent>
    </Card>
  );
}

