import type { FC } from "react";
import { LayoutGrid } from "lucide-react";

const ServicePage: FC = () => {
  return (
    <div className="flex justify-center items-center min-h-[60vh] animate-fadeIn p-6">
      <div className="glass-card rounded-2xl border border-white/40 p-12 text-center max-w-md w-full shadow-xl">
        <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
          <LayoutGrid className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold gradient-text bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Service Details
        </h1>
        <p className="text-gray-600">
          Select a service from the list to view its details, categories, and
          products.
        </p>
      </div>
    </div>
  );
};

export default ServicePage;
