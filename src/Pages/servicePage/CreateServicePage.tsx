import React from "react";
import CreateServiceForm from "../../components/forms/createserviceform/CreateServiceForm";
import { useCreateService } from "../../hooks/useCreateService";
import { ServiceSchema } from "../../validation/serviceValidation";
import { toast } from "react-toastify";
import { extractApiErrorMessage } from "../../utils/apiError";

const CreateServicePage: React.FC = () => {
  const { mutateAsync, isPending } = useCreateService();

  const handleSubmit = async (data: ServiceSchema) => {
    try {
      await mutateAsync(data);
      toast.success("Service created successfully!");
    } catch (err) {
      const message = extractApiErrorMessage(err);
      toast.error(message);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create New Service</h1>
        <p className="text-gray-500 text-sm mt-1">Add a new service template</p>
      </div>
      {isPending && (
        <p className="text-center text-blue-500 text-sm mb-4">Creating service...</p>
      )}
      <CreateServiceForm onSubmit={handleSubmit} />
    </div>
  );
};

export default CreateServicePage;
