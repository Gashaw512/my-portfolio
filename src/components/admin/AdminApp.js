import React from "react";
import { AuthProvider } from "../../contexts/AuthContext";
import AdminPage from "./AdminPage";
import "./admin.css";

export default function AdminApp() {
  return <AuthProvider><AdminPage /></AuthProvider>;
}
