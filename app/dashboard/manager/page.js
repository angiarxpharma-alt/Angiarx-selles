"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminDashboard from "../admin/page";

export default function ManagerDashboard() {
  const router = useRouter();
  
  // Manager dashboard uses the same view as admin
  return <AdminDashboard />;
}

