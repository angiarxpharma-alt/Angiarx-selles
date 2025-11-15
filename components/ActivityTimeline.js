"use client";

import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent,
  Typography,
  Paper,
} from "@mui/material";
import { format } from "date-fns";
import {
  Phone as PhoneIcon,
  Email as EmailIcon,
  Note as NoteIcon,
  AttachMoney as MoneyIcon,
  ChangeCircle as StatusIcon,
} from "@mui/icons-material";

const activityIcons = {
  call: PhoneIcon,
  email: EmailIcon,
  note: NoteIcon,
  quotation: MoneyIcon,
  status_change: StatusIcon,
};

export default function ActivityTimeline({ activities }) {
  if (!activities || activities.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
        No activities yet
      </Typography>
    );
  }

  return (
    <Timeline>
      {activities
        .slice()
        .reverse()
        .map((activity, index) => {
          const IconComponent = activityIcons[activity.type] || NoteIcon;
          const date = activity.timestamp?.toDate
            ? activity.timestamp.toDate()
            : new Date(activity.timestamp);

          return (
            <TimelineItem key={index}>
              <TimelineOppositeContent sx={{ m: "auto 0" }} variant="body2" color="text.secondary">
                {format(date, "MMM dd, yyyy HH:mm")}
              </TimelineOppositeContent>
              <TimelineSeparator>
                <TimelineConnector />
                <TimelineDot color="primary">
                  <IconComponent />
                </TimelineDot>
                <TimelineConnector />
              </TimelineSeparator>
              <TimelineContent sx={{ py: "12px", px: 2 }}>
                <Paper elevation={3} sx={{ p: 2 }}>
                  <Typography variant="h6" component="span">
                    {activity.type?.replace("_", " ").toUpperCase()}
                  </Typography>
                  <Typography>{activity.description}</Typography>
                </Paper>
              </TimelineContent>
            </TimelineItem>
          );
        })}
    </Timeline>
  );
}

