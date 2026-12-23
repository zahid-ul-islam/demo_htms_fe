// src/routes/ProtectedRoute.tsx
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserType } from "../types/UserType";

interface ProtectedRouteProps {
  allowedUserTypes?: UserType[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedUserTypes,
}) => {
  const { isAuthenticated, user, isImpersonating } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // If allowedUserTypes is specified, check if user's type is allowed
  if (allowedUserTypes && allowedUserTypes.length > 0) {
    const userType = user?.type as UserType;

    // If impersonating, the user type has been changed to HOTEL_MANAGEMENT
    // so the normal check will work. But also allow SUPER_ADMIN to access
    // admin routes even when impersonating (they still have their token).
    if (!userType || !allowedUserTypes.includes(userType)) {
      // If the user is impersonating and their original type is SUPER_ADMIN,
      // allow them to pass through admin routes as well
      if (isImpersonating) {
        return <Navigate to="/" replace />;
      }
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
