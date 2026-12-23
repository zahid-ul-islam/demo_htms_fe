import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  UserCog,
  TrendingUp,
  ArrowRight,
  Building2,
  Package,
  CalendarDays,
  LucideIcon,
} from "lucide-react";

interface HomeMiniCardProps {
  title: string;
  value: number | string;
  link: string;
  icon?: LucideIcon;
  color?: string;
}

interface ColorConfig {
  gradient: string;
  bgGradient: string;
}

const getCardConfig = (
  title: string,
  customIcon?: LucideIcon,
  customColor?: string,
) => {
  const colorMap: Record<string, ColorConfig> = {
    blue: {
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100/50",
    },
    purple: {
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100/50",
    },
    green: {
      gradient: "from-green-500 to-green-600",
      bgGradient: "from-green-50 to-green-100/50",
    },
    orange: {
      gradient: "from-orange-500 to-orange-600",
      bgGradient: "from-orange-50 to-orange-100/50",
    },
    gray: {
      gradient: "from-gray-500 to-gray-600",
      bgGradient: "from-gray-50 to-gray-100/50",
    },
  };

  if (customColor && colorMap[customColor]) {
    return {
      icon: customIcon || TrendingUp,
      ...colorMap[customColor],
    };
  }

  switch (title) {
    case "Total Hotels":
      return {
        icon: Building2,
        ...colorMap.blue,
      };
    case "Total Customers":
    case "Global Customers":
      return {
        icon: Users,
        ...colorMap.purple,
      };
    case "Total Orders":
    case "Global Orders":
      return {
        icon: Package,
        ...colorMap.orange,
      };
    case "Total Staff":
      return {
        icon: UserCog,
        ...colorMap.blue,
      };
    case "Total Bookings":
      return {
        icon: CalendarDays,
        ...colorMap.green,
      };
    default:
      return {
        icon: customIcon || TrendingUp,
        ...colorMap.gray,
      };
  }
};

const HomeMiniCard: React.FC<HomeMiniCardProps> = ({
  title,
  value,
  link,
  icon,
  color,
}) => {
  const config = getCardConfig(title, icon, color);
  const Icon = config.icon;

  return (
    <Link
      to={link}
      className="group relative overflow-hidden rounded-2xl glass-card border border-white/40 p-3 sm:p-4 transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] card-hover"
    >
      {/* Gradient Background */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${config.bgGradient} opacity-50 group-hover:opacity-70 transition-opacity duration-300`}
      />

      {/* Content */}
      <div className="relative z-10 flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium text-gray-500 mb-0.5">{title}</p>
          <p
            className={`text-2xl font-bold bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent mb-1`}
          >
            {value}
          </p>
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500 group-hover:text-gray-800 transition-colors mt-1">
            <span>View Details</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Icon */}
        <div
          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>

      {/* Decorative Element */}
      <div
        className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-gradient-to-br ${config.gradient} opacity-10 group-hover:opacity-20 transition-opacity duration-300`}
      />
    </Link>
  );
};

export default HomeMiniCard;
