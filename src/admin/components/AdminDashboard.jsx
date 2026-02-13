import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  MapPin,
  Car,
  Calendar,
  DollarSign,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut, Pie } from 'react-chartjs-2';

// Chart.js registration
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const COLOR_VALET = '#3B82F6';       // Blue
const COLOR_SELFPARK = '#10B981';    // Green
const COLOR_RECURRING = '#F59E0B';   // Orange
const COLOR_ONETIME = '#6366F1';     // Violet

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Data fetch logic
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/admin/dashboard?adminToken=QUICKPARK_ADMIN_2025');
      if (!response.ok) throw new Error('Failed to fetch dashboard data');
      const apiResponse = await response.json();
      if (apiResponse.success) {
        setDashboardData(apiResponse.data);
      } else {
        throw new Error('API returned unsuccessful response');
      }
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 m-6">
        <div className="flex items-center">
          <span className="text-red-700">Error loading dashboard: {error}</span>
          <button
            onClick={fetchDashboardData}
            className="ml-4 px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData || !dashboardData.stats) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">No dashboard data available</div>
      </div>
    );
  }

  // Use allBookings everywhere for analytics and table
  const bookings = dashboardData.allBookings || [];

  // Vehicle breakdown for charts
  const allVehicleTypes = ['Car', 'Bike', 'Scooter', 'SUV', 'Electric'];
  const vehicleBreakdown = {};
  allVehicleTypes.forEach(v => { vehicleBreakdown[v] = { count: 0, revenue: 0 }; });
  bookings.forEach(b => {
    const vehicle = b.vehicleType;
    if (vehicle && vehicleBreakdown[vehicle]) {
      vehicleBreakdown[vehicle].count += 1;
      vehicleBreakdown[vehicle].revenue += b.totalCost || 0;
    }
  });
  const vehicleBreakdownArray = allVehicleTypes.map(vehicle => ({
    _id: vehicle,
    count: vehicleBreakdown[vehicle].count,
    revenue: vehicleBreakdown[vehicle].revenue
  }));

  // Vehicle revenue and bookings
  const vehicleRevenueData = {
    labels: allVehicleTypes,
    datasets: [{
      label: 'Revenue (₹)',
      data: vehicleBreakdownArray.map(i => i.revenue),
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'],
      borderWidth: 1,
      borderColor: '#fff'
    }]
  };
  const vehicleBookingData = {
    labels: allVehicleTypes,
    datasets: [{
      label: 'Total Bookings',
      data: vehicleBreakdownArray.map(i => i.count),
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(139, 92, 246, 0.8)'
      ],
      borderColor: [
        'rgb(59, 130, 246)',
        'rgb(16, 185, 129)',
        'rgb(245, 158, 11)',
        'rgb(239, 68, 68)',
        'rgb(139, 92, 246)'
      ],
      borderWidth: 1
    }]
  };
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true }
    },
    cutout: '70%',
    scales: {
      x: { ticks: { autoSkip: false, maxRotation: 0 } },
      y: { beginAtZero: true }
    }
  };

  // Valet vs Self-Park Bookings
  const valetSelfDataArr = (() => {
    let valet = 0, self = 0;
    bookings.forEach(b => { b.valet ? valet++ : self++; });
    return [
      { label: 'Valet', count: valet, color: COLOR_VALET },
      { label: 'Self Park', count: self, color: COLOR_SELFPARK }
    ];
  })();
  const valetTotal = valetSelfDataArr.reduce((a, b) => a + b.count, 0) || 1;
  const valetChartData = {
    labels: valetSelfDataArr.map(d => d.label),
    datasets: [{
      data: valetSelfDataArr.map(d => d.count),
      backgroundColor: valetSelfDataArr.map(d => d.color),
      borderColor: '#fff',
      borderWidth: 2
    }]
  };

  // Recurring vs One-Time Bookings
  const recurringDataArr = (() => {
    let recurring = 0, onetime = 0;
    bookings.forEach(b => { b.recurring ? recurring++ : onetime++; });
    return [
      { label: 'Recurring', count: recurring, color: COLOR_RECURRING },
      { label: 'One-Time', count: onetime, color: COLOR_ONETIME }
    ];
  })();
  const recurringTotal = recurringDataArr.reduce((a, b) => a + b.count, 0) || 1;
  const recurringChartData = {
    labels: recurringDataArr.map(d => d.label),
    datasets: [{
      data: recurringDataArr.map(d => d.count),
      backgroundColor: recurringDataArr.map(d => d.color),
      borderColor: '#fff',
      borderWidth: 2
    }]
  };

const locationColors = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6366F1',
  '#F472B6', '#34D399', '#F87171', '#A78BFA', '#FBBF24', '#60A5FA'
];

const canonicalLocations = {
  "phoenix marketcity": "Phoenix Marketcity",
  "phoenix marketcity mall": "Phoenix Marketcity",
  "phoenix mall": "Phoenix Marketcity",
  "andheri sports complex": "Andheri Sports Complex",
  "marol pipeline metro station": "Marol Pipeline Metro Station",
  "infinity mall andheri": "Infinity Mall Andheri",
  "juhu beach plaza": "Juhu Beach Plaza",
  "juhu beach": "Juhu Beach Plaza",
  "juhu beach parking plaza": "Juhu Beach Plaza",
  "sahara star hotel": "Sahara Star Hotel",
  "sahara star hotel parking": "Sahara Star Hotel",
  "jvpd scheme market": "JVPD Scheme Market",
  "jvpd scheme market parking": "JVPD Scheme Market",
  "juhu tara": "Juhu Tara",
  "juhu tara road": "Juhu Tara",
  "vile parle railway": "Vile Parle Railway",
  "vile parle railway station": "Vile Parle Railway",
  "shoppers stop": "Shoppers Stop",
  "shoppers stop vile parle": "Shoppers Stop",
  "ashok nagar": "Ashok Nagar",
  "ashok nagar community": "Ashok Nagar",
  "ashok nagar community parking": "Ashok Nagar",
  "vile parle metro": "Vile Parle Metro",
  "vile parle east metro": "Vile Parle Metro"
};


const locationBookingDataArr = (() => {
  const locMap = {};
  bookings.forEach(b => {
    // Normalize location name: trim, to lowercase
    let loc = (b.location || 'Unknown').trim().toLowerCase();

    // Map to canonical name if available
    if (canonicalLocations[loc]) {
      loc = canonicalLocations[loc];
    } else {
      // Capitalize each word if no mapping
      loc = loc.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }

    locMap[loc] = (locMap[loc] || 0) + 1;
  });

  return Object.entries(locMap).map(([loc, count]) => ({ loc, count }));
})();

const locationBookingChartData = {
  labels: locationBookingDataArr.map(d => d.loc),
  datasets: [{
    label: 'Bookings',
    data: locationBookingDataArr.map(d => d.count),
    backgroundColor: locationBookingDataArr.map((_, i) => locationColors[i % locationColors.length])
  }]
};


  // Mini legend & percentage string for doughnuts
  const DoughnutLegend = ({ dataArr, total }) => (
    <div className="flex flex-wrap gap-5 mt-4 justify-center">
      {dataArr.map(item => (
        <div key={item.label} className="flex items-center gap-2">
          <span className="inline-block w-4 h-4 rounded-full" style={{ background: item.color, border: "1.5px solid #ddd" }}></span>
          <span className="font-semibold" style={{ color: item.color }}>{item.label}</span>
          <span className="text-gray-600">
            ({Math.round((item.count / total) * 100)}%)
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <LayoutDashboard className="w-8 h-8 mr-3 text-blue-600" />
            Dashboard Overview
          </h1>
          <p className="text-gray-600 mt-1">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Bookings"
          value={dashboardData.stats.totalBookings || 0}
          icon={Calendar}
          color="blue"
          subtitle={`Recent: ${dashboardData.stats.recentBookingsTrend || 0}`}
        />
        <StatsCard
          title="Total Revenue"
          value={`₹${dashboardData.stats.totalRevenue?.toLocaleString() || 0}`}
          icon={DollarSign}
          color="green"
          subtitle={`Avg: ₹${Math.round(
            dashboardData.stats.totalRevenue / (dashboardData.stats.totalBookings || 1)
          )}`}
        />
        <StatsCard
          title="Total Users"
          value={dashboardData.stats.totalUsers || 0}
          icon={Users}
          color="purple"
          subtitle={`Active: ${dashboardData.stats.activeUsers || dashboardData.stats.totalUsers || 0}`}
        />
        <StatsCard
          title="Total Locations"
          value={dashboardData.stats.totalLocations || 0}
          icon={MapPin}
          color="orange"
          subtitle={`Active: ${dashboardData.stats.activeLocations || dashboardData.stats.totalLocations || 0}`}
        />
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Vehicle Revenue Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
            Revenue by Vehicle Type
          </h3>
          <div className="h-64">
            <Pie data={vehicleRevenueData} options={chartOptions} />
          </div>
          <DoughnutLegend
            dataArr={vehicleRevenueData.labels.map((label, i) => ({
              label,
              count: vehicleRevenueData.datasets[0].data[i] || 0,
              color: vehicleRevenueData.datasets[0].backgroundColor[i]
            }))}
            total={vehicleRevenueData.datasets[0].data.reduce((total, n) => total + n, 0) || 1}
          />
        </div>
        {/* Bookings by Vehicle Type */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Car className="w-5 h-5 mr-2 text-blue-600" />
            Bookings by Vehicle Type
          </h3>
          <div className="h-64">
            <Bar data={vehicleBookingData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* --- VALET VS SELF-PARK AND RECURRING CHARTS -- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Valet vs Self-Park */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <ShieldCheck className="w-5 h-5 mr-2 text-indigo-600" />
            Valet vs Self-Park Bookings
          </h3>
          <div className="h-64">
            <Doughnut data={valetChartData} options={chartOptions} />
          </div>
          <DoughnutLegend dataArr={valetSelfDataArr} total={valetTotal} />
        </div>
        {/* Recurring vs One-Time Bookings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-orange-500" />
            Recurring vs One-Time Bookings
          </h3>
          <div className="h-64">
            <Doughnut data={recurringChartData} options={chartOptions} />
          </div>
          <DoughnutLegend dataArr={recurringDataArr} total={recurringTotal} />
        </div>
      </div>

      {/* --- LOCATION CHART --- */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <MapPin className="w-5 h-5 mr-2 text-orange-600" />
          Bookings by Location
        </h3>
        <div className="h-64 overflow-x-auto">
          <Bar
            data={locationBookingChartData}
            options={{
              ...chartOptions,
              plugins: { ...chartOptions.plugins, legend: { display: false } },
              scales: { ...chartOptions.scales, x: { ticks: { maxRotation: 45, autoSkip: true } } }
            }}
          />
        </div>
      </div>

      {/* RECENT BOOKINGS TABLE */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Recent Bookings
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vehicle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cost
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bookings.length > 0 ? (
                bookings.slice(-10).reverse().map((booking, index) => (
                  <tr key={booking._id || index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {booking.userId?.slice(-8) || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="flex items-center">
                        <Car className="w-4 h-4 mr-1 text-gray-500" />
                        {booking.vehicleType || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {booking.location || booking.locationId || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>
                        {booking.date || 'N/A'}
                      </div>
                      <div className="text-xs">
                        {booking.timeFrom}-{booking.timeTo}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      ₹{booking.totalCost || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${booking.recurring ? "bg-orange-100 text-orange-800" : "bg-violet-100 text-violet-800"}`}>
                          {booking.recurring ? "Recurring" : "One-Time"}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${booking.paymentStatus === "paid" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                          {booking.paymentStatus === "paid" ? "Paid" : "Unpaid"}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    No recent bookings available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Stats Card Component
const StatsCard = ({ title, value, icon: Icon, color, subtitle }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600'
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;