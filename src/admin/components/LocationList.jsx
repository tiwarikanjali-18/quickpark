// src/admin/components/LocationList.jsx - CORRECTED VERSION
import React, { useState, useEffect } from 'react';
import axios from 'axios'; //  Use axios for API calls, not mongoose

const LocationList = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        //  Call your backend API instead of using mongoose directly
        const response = await axios.get('http://localhost:5000/api/admin/locations?adminToken=QUICKPARK_ADMIN_2025');
        
        if (response.data.success) {
          setLocations(response.data.locations);
        } else {
          setError('Failed to fetch locations');
        }
      } catch (error) {
        console.error('Error fetching locations:', error);
        setError('Failed to load locations');
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, []);

  if (loading) return <div className="p-4">Loading locations...</div>;
  if (error) return <div className="p-4 text-red-600">Error: {error}</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Location Management</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {locations.map((location) => (
          <div key={location.locationId} className="bg-white p-4 rounded-lg shadow">
            <h3 className="font-semibold text-lg">{location.name}</h3>
            <p className="text-gray-600">{location.area}</p>
            <p className="text-sm text-gray-500">{location.address}</p>
            
            <div className="mt-3">
              <span className={`px-2 py-1 rounded text-sm ${
                location.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {location.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            
            <div className="mt-2 text-sm">
              <p>Total Capacity: {location.totalCapacity || 0} spots</p>
              <p>Occupancy: {location.analytics?.occupancyRate || 0}%</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LocationList;
