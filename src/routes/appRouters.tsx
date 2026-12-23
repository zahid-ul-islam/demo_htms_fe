import {
  // Navigate,
  RouterProvider,
  createBrowserRouter,
} from "react-router-dom";
import BasePage from "../BasePage";
import Home from "../Pages/home/Home";
import ServicePage from "../Pages/servicePage/ServicePage";

import ServiceListPage from "../Pages/servicePage/ServiceListPage";
import CreateCategoryPage from "../Pages/servicePage/CreateCategoryPage";
import CreateProductPage from "../Pages/servicePage/CreateProductPage";
import OrdersPage from "../Pages/orders/OrdersPage";
import ProtectedRoute from "./ProtectedRoute";
import LoginPage from "../Pages/auth/LoginPage";
import CreateSuperAdminPage from "../Pages/admin/CreateSuperAdminPage";
import ProfilePage from "../Pages/auth/ProfilePage";
import UnauthorizedPage from "../Pages/auth/UnauthorizedPage";
import CreateHotelPage from "../Pages/hotel/CreateHotelPage";
import CreateHotelDetailsPage from "../Pages/hotel/CreateHotelDetailsPage";
import HotelListPage from "../Pages/hotel/HotelListPage";
import HotelAssignedServicesPage from "../Pages/hotel/HotelAssignedServicesPage";
import CreateServicePage from "../Pages/servicePage/CreateServicePage";
import ServiceTemplate from "../Pages/servicePage/ServiceTemplate";
import { UserType } from "../types/UserType";
import CreateUserPage from "../Pages/user/CreateUserPage";
import CustomerListPage from "../Pages/user/CustomerListPage";
import StaffListPage from "../Pages/user/StaffListPage";

import RoomListPage from "../Pages/rooms/RoomListPage";
import RoomSessionsPage from "../Pages/rooms/RoomSessionsPage";
import RoomBookingsPage from "../Pages/rooms/RoomBookingsPage";

import CreateRoomPage from "../Pages/rooms/CreateRoomPage";

import CreateRoomBookingPage from "../Pages/rooms/CreateRoomBookingPage";
import MealPlansPage from "../Pages/rooms/MealPlansPage";

export function AppRoutes() {
  const routes = createBrowserRouter([
    // ... public routes (register removed — super admin creation is now behind auth)
    { path: "/login", element: <LoginPage /> },
    { path: "/unauthorized", element: <UnauthorizedPage /> },

    // ... general protected routes
    {
      element: <ProtectedRoute />,
      children: [
        {
          path: "/",
          element: <BasePage />,
          children: [
            { index: true, element: <Home /> },
            { path: "/services", element: <ServicePage /> },
            { path: "/services/create", element: <CreateServicePage /> },
            { path: "/services/list", element: <ServiceListPage /> },
            { path: "/services/:serviceId", element: <ServiceListPage /> },
            {
              path: "/services/:serviceId/categories/:categoryId",
              element: <ServiceListPage />,
            },
            { path: "/profile", element: <ProfilePage /> },
          ],
        },
      ],
    },

    // ... admin routes
    {
      element: (
        <ProtectedRoute
          allowedUserTypes={[UserType.SUPER_ADMIN, UserType.ADMIN]}
        />
      ),
      children: [
        {
          path: "/",
          element: <BasePage />,
          children: [
            { path: "/hotel/create", element: <CreateHotelPage /> },
            {
              path: "/hotel/details/:hotelId",
              element: <CreateHotelDetailsPage />,
            },
            { path: "/hotels", element: <HotelListPage /> },
            {
              path: "/hotel/:hotelId/services",
              element: <HotelAssignedServicesPage />,
            },
            { path: "/services/templates-list", element: <ServiceTemplate /> },
          ],
        },
      ],
    },

    // ... super admin only routes
    {
      element: (
        <ProtectedRoute
          allowedUserTypes={[UserType.SUPER_ADMIN]}
        />
      ),
      children: [
        {
          path: "/",
          element: <BasePage />,
          children: [
            {
              path: "/admin/create-super-admin",
              element: <CreateSuperAdminPage />,
            },
          ],
        },
      ],
    },

    {
      element: <ProtectedRoute allowedUserTypes={[UserType.ADMIN, UserType.HOTEL_MANAGEMENT]} />,
      children: [{path: "/", element: <BasePage />, children: [
        {path: "/services/categories/create", element: <CreateCategoryPage />},
        {path: "/services/products/create", element: <CreateProductPage />},
      ]}],
    },

    // Staff-only routes (HOTEL_MANAGEMENT, HOTEL_STAFF)
    // Also accessible by super admin when impersonating
    {
      element: (
        <ProtectedRoute
          allowedUserTypes={[UserType.HOTEL_MANAGEMENT, UserType.HOTEL_STAFF]}
        />
      ),
      children: [
        {
          path: "/",
          element: <BasePage />,
          children: [
            { path: "/rooms", element: <RoomListPage /> },
            { path: "/rooms/sessions", element: <RoomSessionsPage /> },
            { path: "/rooms/bookings", element: <RoomBookingsPage /> },
            {
              path: "/rooms/bookings/create",
              element: <CreateRoomBookingPage />,
            },
            { path: "/rooms/create", element: <CreateRoomPage /> },
            { path: "/meal-plans", element: <MealPlansPage /> },
          ],
        },
      ],
    },

    // Hotel staff routes (HOTEL_MANAGEMENT, HOTEL_STAFF, CUSTOMER, USER)
    {
      element: (
        <ProtectedRoute
          allowedUserTypes={[
            UserType.HOTEL_MANAGEMENT,
            UserType.HOTEL_STAFF,
            UserType.CUSTOMER,
            UserType.USER,
          ]}
        />
      ),
      children: [
        {
          path: "/",
          element: <BasePage />,
          children: [
            { path: "/orders", element: <OrdersPage /> },

            { path: "/user/create", element: <CreateUserPage /> },
            { path: "/user/customer/list", element: <CustomerListPage /> },
            { path: "/user/staff/list", element: <StaffListPage /> },
          ],
        },
      ],
    },
  ]);
  return <RouterProvider router={routes} />;
}
