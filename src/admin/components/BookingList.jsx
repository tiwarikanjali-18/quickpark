// src/admin/components/BookingList.jsx - COMPLETE VERSION WITH MANUAL CSV EXPORT
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, Filter, Calendar, MapPin, Car, User, RefreshCw, Download, Clock, CheckCircle, XCircle
} from 'lucide-react';

const BookingList = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    vehicleType: '',
    date: ''
  });

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching bookings...');
      
      const response = await fetch('http://localhost:5000/api/admin/bookings?adminToken=QUICKPARK_ADMIN_2025');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(' Data received:', data);
      
      if (data && data.bookings && Array.isArray(data.bookings)) {
        setBookings(data.bookings);
        setFilteredBookings(data.bookings);
        console.log(' State updated with', data.bookings.length, 'bookings');
      } else {
        console.error(' Invalid data structure');
        setBookings([]);
        setFilteredBookings([]);
      }
    } catch (error) {
      console.error(' Fetch error:', error);
      setBookings([]);
      setFilteredBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Apply filters whenever filters or bookings change
  useEffect(() => {
    let filtered = [...bookings];

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(booking => 
        booking._id?.toLowerCase().includes(searchLower) ||
        booking.location?.toLowerCase().includes(searchLower) ||
        booking.vehicleType?.toLowerCase().includes(searchLower) ||
        booking.valetInfo?.carNumber?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.status) {
      filtered = filtered.filter(booking => booking.status === filters.status);
    }

    if (filters.vehicleType) {
      filtered = filtered.filter(booking => booking.vehicleType === filters.vehicleType);
    }

    if (filters.date) {
      filtered = filtered.filter(booking => booking.date === filters.date);
    }

    setFilteredBookings(filtered);
  }, [bookings, filters]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      status: '',
      vehicleType: '',
      date: ''
    });
  };

  // Manual CSV Export Function (100% Working)
  const exportToCSV = () => {
    if (!filteredBookings.length) {
      alert('No bookings to export');
      return;
    }

    // Define headers
    const headers = [
      'Booking ID', 'User ID', 'Vehicle Type', 'Car Number', 'Location', 
      'Floor', 'Date', 'Start Time', 'End Time', 'Duration (Hours)', 
      'Total Cost', 'Valet Fee', 'Valet Service', 'Status', 'Created At'
    ];

    // Convert data to CSV format
    const csvRows = [];
    csvRows.push(headers.join(','));

    filteredBookings.forEach(booking => {
      const row = [
        booking._id || '',
        booking.userId || '',
        booking.vehicleType || '',
        booking.valetInfo?.carNumber || '',
        booking.location || '',
        booking.floor || '',
        booking.date || '',
        booking.timeFrom || '',
        booking.timeTo || '',
        booking.durationHours || '',
        `₹${booking.totalCost || 0}`,
        `₹${booking.valetFee || 0}`,
        booking.valet ? 'Yes' : 'No',
        booking.status || '',
        booking.createdAt || ''
      ];
      
      // Escape quotes and wrap in quotes if needed
      const escapedRow = row.map(field => {
        const escaped = String(field).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      
      csvRows.push(escapedRow.join(','));
    });

    // Create and download file
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `quickpark-bookings-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Loading bookings...</h1>
        <div className="animate-pulse">Please wait...</div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Calendar className="w-8 h-8 mr-3 text-blue-600" />
            Booking Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage all parking bookings ({filteredBookings.length} found)
          </p>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={fetchBookings}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
          <button
            onClick={exportToCSV}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={filters.vehicleType}
            onChange={(e) => handleFilterChange('vehicleType', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Vehicles</option>
            <option value="Car">Car</option>
            <option value="Bike">Bike</option>
            <option value="Scooter">Scooter</option>
            <option value="SUV">SUV</option>
            <option value="Electric">Electric</option>
          </select>

          <input
            type="date"
            value={filters.date}
            onChange={(e) => handleFilterChange('date', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={resetFilters}
            className="flex items-center justify-center px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
          >
            <Filter className="w-4 h-4 mr-2" />
            Reset
          </button>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  BOOKING ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  USER
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  VEHICLE
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  LOCATION
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  DATE & TIME
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  COST
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  VALET
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  STATUS
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-4 text-center text-gray-500">
                    <div className="text-lg">
                      {loading ? 'Loading bookings...' : 'No bookings found'}
                    </div>
                    <div className="text-sm mt-2">
                      {filters.search || filters.status || filters.vehicleType || filters.date 
                        ? 'Try adjusting your filters' 
                        : 'Check console for debug information'}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking, index) => (
                  <tr key={booking._id || index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{booking._id?.slice(-6) || 'N/A'}
                    </td>
                    <td className="px-4 py-2">
  {booking.userId && typeof booking.userId === 'object'
    ? (booking.userId.name || booking.userId.email || booking.userId._id.toString().slice(-8))
    : (typeof booking.userId === 'string' ? booking.userId.slice(-8) : 'N/A')
  }
</td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <Car className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <div>{booking.vehicleType || 'N/A'}</div>
                          {booking.valetInfo?.carNumber && (
                            <div className="text-xs text-gray-500">{booking.valetInfo.carNumber}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <div>{booking.location || booking.valetInfo?.bookingDetails?.location || 'N/A'}</div>
                          {booking.floor && (
                            <div className="text-xs text-gray-500">{booking.floor}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div>{booking.date || 'N/A'}</div>
                        <div className="text-xs text-gray-500">
                          {booking.timeFrom} - {booking.timeTo}
                        </div>
                        {booking.durationHours && (
                          <div className="text-xs text-gray-500">{booking.durationHours}h</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <div>
                        <div>₹{booking.totalCost || 0}</div>
                        {booking.valetFee > 0 && (
                          <div className="text-xs text-gray-500">+₹{booking.valetFee} valet</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {booking.valet ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          ✓ Valet
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          Self Park
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={booking.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200">
          <div className="flex-1 flex justify-between sm:hidden">
            <span className="text-sm text-gray-700">
              Showing {filteredBookings.length} of {bookings.length} bookings
            </span>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">1</span> to{' '}
                <span className="font-medium">{filteredBookings.length}</span> of{' '}
                <span className="font-medium">{bookings.length}</span> results
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
    confirmed: { bg: 'bg-blue-100', text: 'text-blue-800', icon: CheckCircle },
    active: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    completed: { bg: 'bg-purple-100', text: 'text-purple-800', icon: CheckCircle },
    cancelled: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle }
  };

  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      <Icon className="w-3 h-3 mr-1" />
      {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending'}
    </span>
  );
};

export default BookingList;
