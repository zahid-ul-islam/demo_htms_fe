import { type FC, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCreateHotelDetails, type CreateHotelDetailsPayload } from '../../hooks/useCreateHotelDetails';
import { useUpdateHotel } from '../../hooks/useUpdateHotel';

const CreateHotelDetailsPage: FC = () => {
  const navigate = useNavigate();
  const { hotelId } = useParams<{ hotelId: string }>();
  const createHotelDetailsMutation = useCreateHotelDetails();
  const updateHotelMutation = useUpdateHotel();
  
  const [formData, setFormData] = useState<CreateHotelDetailsPayload>({
    logo: '',
    address: '',
    email: '',
    contact: '',
    level: '',
    colorPalate: {
      primary: '#3B82F6',
      secondary: '#10B981',
      accent: '#F59E0B',
      background: '#F9FAFB',
      text: '#111827',
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleColorChange = (colorKey: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      colorPalate: {
        ...prev.colorPalate,
        [colorKey]: value,
      },
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64String = event.target?.result as string;
        setFormData(prev => ({
          ...prev,
          logo: base64String,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!hotelId) {
      console.error('Hotel ID is required');
      return;
    }

    try {
      // Create hotel details
      const hotelDetailsResult = await createHotelDetailsMutation.mutateAsync(formData);
      
      // Update hotel with hotelDetailsId
      await updateHotelMutation.mutateAsync({
        id: hotelId,
        payload: { hotelDetailsId: hotelDetailsResult.id },
      });

      // Navigate to success page or hotel list
      navigate('/hotels', { replace: true });
    } catch (error) {
      console.error('Failed to create hotel details:', error);
    }
  };

  const colorKeys = Object.keys(formData.colorPalate);

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Hotel Details</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="logo" className="block text-sm font-medium text-gray-700 mb-2">
              Hotel Logo *
            </label>
            <input
              type="file"
              id="logo"
              accept="image/*"
              onChange={handleLogoUpload}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {formData.logo && (
              <div className="mt-2">
                <img
                  src={formData.logo}
                  alt="Hotel logo preview"
                  className="h-20 w-20 object-cover rounded-md border"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Address *
            </label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter detailed address"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter hotel email"
            />
          </div>

          <div>
            <label htmlFor="contact" className="block text-sm font-medium text-gray-700 mb-2">
              Contact Number *
            </label>
            <input
              type="tel"
              id="contact"
              name="contact"
              value={formData.contact}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter contact number"
            />
          </div>

          <div>
            <label htmlFor="level" className="block text-sm font-medium text-gray-700 mb-2">
              Hotel Level *
            </label>
            <select
              id="level"
              name="level"
              value={formData.level}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select hotel level</option>
              <option value="1-star">1 Star</option>
              <option value="2-star">2 Star</option>
              <option value="3-star">3 Star</option>
              <option value="4-star">4 Star</option>
              <option value="5-star">5 Star</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-4">
              Color Palette
            </label>
            <div className="grid grid-cols-2 gap-4">
              {colorKeys.map((colorKey) => (
                <div key={colorKey}>
                  <label htmlFor={colorKey} className="block text-xs font-medium text-gray-600 mb-1 capitalize">
                    {colorKey}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      id={colorKey}
                      value={formData.colorPalate[colorKey]}
                      onChange={(e) => handleColorChange(colorKey, e.target.value)}
                      className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.colorPalate[colorKey]}
                      onChange={(e) => handleColorChange(colorKey, e.target.value)}
                      className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={createHotelDetailsMutation.isPending || updateHotelMutation.isPending}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {(createHotelDetailsMutation.isPending || updateHotelMutation.isPending) ? 'Creating...' : 'Complete Hotel Setup'}
            </button>
          </div>
        </form>

        {(createHotelDetailsMutation.isError || updateHotelMutation.isError) && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">
              Failed to create hotel details. Please try again.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateHotelDetailsPage;