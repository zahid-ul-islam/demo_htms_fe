// src/hooks/useCreateService.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../config/api";
import { ServiceSchema } from "../validation/serviceValidation";

const createService = async (data: ServiceSchema) => {
  let imageBase64 = "";

  if (data.image && data.image.length > 0) {
    const file = data.image[0];
    const reader = new FileReader();

    imageBase64 = await new Promise<string>((resolve, reject) => {
      reader.onload = () => {
        resolve(reader.result as string);
      };
      reader.onerror = (error) => {
        reject(error);
      };
      reader.readAsDataURL(file);
    });
  }

  const payload = {
    name: data.name,
    description: data.description,
    link: data.link,
    image: imageBase64 || undefined,
  };

  const response = await api.post("/service-templates", payload);

  return response.data;
};

export const useCreateService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-list'] });
      queryClient.invalidateQueries({ queryKey: ['service-templates'] });
    },
    onError: () => {
      // Errors are surfaced by the calling page via mutation state
    },
  });
};
