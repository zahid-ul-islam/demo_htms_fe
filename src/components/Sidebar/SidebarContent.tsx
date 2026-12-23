// src/components/Sidebar/SidebarContent.tsx
import { IconType } from "react-icons";
import {
  Home,
  ShoppingCart,
  HandPlatter,
  Hotel,
  User,
  BedDouble,
  ShieldPlus,
  UtensilsCrossed,
} from "lucide-react";
import { UserType } from "../../types/UserType";

interface INavItem {
  name: string;
  icon?: IconType;
  link?: string;
  title?: string;
  subNav?: ISubNavItem[];
  allowedUserTypes?: UserType[]; // Add role-based access control
}

interface ISubNavItem {
  name: string;
  link?: string;
  allowedUserTypes?: UserType[]; // Add role-based access control for subnav items
}

export const navbarItemsWithSubNav: INavItem[] = [
  {
    name: "Home",
    icon: Home,
    title: "Home",
    link: "/",
  },
  {
    name: "Services",
    icon: HandPlatter,
    title: "Services",
    link: "/services",
    subNav: [
      {
        name: "Service List",
        link: "/services/list",
        allowedUserTypes: [
          UserType.ADMIN,
          UserType.HOTEL_MANAGEMENT,
          UserType.HOTEL_STAFF,
          UserType.CUSTOMER,
          UserType.USER,
        ],
      },
      {
        name: "Create Service",
        link: "/services/create",
        allowedUserTypes: [UserType.SUPER_ADMIN, UserType.ADMIN], // Only admins can create services
      },

      {
        name: "Create Category",
        link: "/services/categories/create",
        allowedUserTypes: [UserType.HOTEL_MANAGEMENT, UserType.ADMIN],
      },
      {
        name: "Create Product",
        link: "/services/products/create",
        allowedUserTypes: [UserType.HOTEL_MANAGEMENT, UserType.ADMIN],
      },
      {
        name: "Service Template List",
        link: "/services/templates-list",
        allowedUserTypes: [UserType.SUPER_ADMIN, UserType.ADMIN], // Only admins can access template list
      },
    ],
  },

  {
    name: "Orders",
    icon: ShoppingCart,
    title: "Orders",
    link: "/orders",
    allowedUserTypes: [
      UserType.HOTEL_MANAGEMENT,
      UserType.HOTEL_STAFF,
      UserType.CUSTOMER,
      UserType.USER,
    ], // Hide from SUPER_ADMIN and ADMIN
  },
  {
    name: "Hotel",
    icon: Hotel,
    title: "Hotel",
    link: "/hotel",
    allowedUserTypes: [UserType.SUPER_ADMIN, UserType.ADMIN], // Only admins can access Hotel section
    subNav: [
      {
        name: "Create Hotel",
        link: "/hotel/create",
      },
      {
        name: "Hotel List",
        link: "/hotels",
      },
    ],
  },
  {
    name: "Rooms",
    icon: BedDouble,
    title: "Rooms",
    link: "/rooms",
    allowedUserTypes: [UserType.HOTEL_MANAGEMENT, UserType.HOTEL_STAFF],
    subNav: [
      {
        name: "Room List",
        link: "/rooms",
        allowedUserTypes: [UserType.HOTEL_MANAGEMENT, UserType.HOTEL_STAFF],
      },
      {
        name: "Room Sessions",
        link: "/rooms/sessions",
        allowedUserTypes: [UserType.HOTEL_MANAGEMENT, UserType.HOTEL_STAFF],
      },
      {
        name: "Room Bookings",
        link: "/rooms/bookings",
        allowedUserTypes: [UserType.HOTEL_MANAGEMENT, UserType.HOTEL_STAFF],
      },
      {
        name: "Create Room",
        link: "/rooms/create",
        allowedUserTypes: [UserType.HOTEL_MANAGEMENT],
      },
      {
        name: "Create Booking",
        link: "/rooms/bookings/create",
        allowedUserTypes: [UserType.HOTEL_MANAGEMENT, UserType.HOTEL_STAFF],
      },
    ],
  },
  {
    name: "Meal Plans",
    icon: UtensilsCrossed,
    title: "Meal Plans",
    link: "/meal-plans",
    allowedUserTypes: [UserType.HOTEL_MANAGEMENT, UserType.HOTEL_STAFF],
  },
  {
    name: "User",
    icon: User,
    title: "User",
    link: "/user",
    allowedUserTypes: [
      UserType.HOTEL_MANAGEMENT,
      UserType.HOTEL_STAFF,
      UserType.CUSTOMER,
      UserType.USER,
    ],
    subNav: [
      {
        name: "Customer List",
        link: "/user/customer/list",
        allowedUserTypes: [
          UserType.HOTEL_MANAGEMENT,
          UserType.HOTEL_STAFF,
          UserType.CUSTOMER,
          UserType.USER,
        ], // Hide from SUPER_ADMIN and ADMIN
      },
      {
        name: "Create User",
        link: "/user/create",
        allowedUserTypes: [UserType.HOTEL_MANAGEMENT, UserType.HOTEL_STAFF], // Only staff/management can create users
      },
      {
        name: "Staff List",
        link: "/user/staff/list",
        allowedUserTypes: [
          UserType.HOTEL_MANAGEMENT,
          UserType.HOTEL_STAFF,
          UserType.CUSTOMER,
          UserType.USER,
        ], // Hide from SUPER_ADMIN and ADMIN
      },
    ],
  },
  {
    name: "System Admin",
    icon: ShieldPlus,
    title: "System Admin",
    link: "/admin",
    allowedUserTypes: [UserType.SUPER_ADMIN], // Only super admins
    subNav: [
      {
        name: "Create Super Admin",
        link: "/admin/create-super-admin",
        allowedUserTypes: [UserType.SUPER_ADMIN],
      },
    ],
  },
];
