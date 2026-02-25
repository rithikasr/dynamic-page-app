// src/components/admin/AdminAuthGuard.tsx
import { Navigate, useLocation } from "react-router-dom";
import { STORAGE_KEYS } from "@/constants/apiConstants";

interface Props {
  children: React.ReactNode;
}

export default function AdminAuthGuard({ children }: Props) {
  const location = useLocation();

  // Get user from localStorage
  const userStr = localStorage.getItem(STORAGE_KEYS.USER);
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

  let isAdmin = false;

  try {
    if (userStr && token) {
      const user = JSON.parse(userStr);
      if (user.role === "admin") {
        isAdmin = true;
      }
    }
  } catch (err) {
    console.error("Error parsing user data:", err);
  }

  if (!isAdmin) {
    // Redirect to login but save the current location so we can redirect back
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}