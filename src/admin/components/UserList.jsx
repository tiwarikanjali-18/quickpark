import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Filter,
  Users,
  Mail,
  Phone,
  Calendar,
  RefreshCw,
  Download,
  Eye,
  UserCheck,
  UserX,
  Activity,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    sortBy: "createdAt",
  });
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const limit = 15;

  const fetchUsers = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        let query = new URLSearchParams({
          page,
          limit,
          search: filters.search,
          status: filters.status,
          sortBy: filters.sortBy,
          adminToken: "QUICKPARK_ADMIN_2025",
        });

        const url = `http://localhost:5000/api/admin/users?${query.toString()}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Error ${response.status}`);

        const data = await response.json();

        if (data.users && Array.isArray(data.users)) {
          setUsers(data.users);
          setUserStats(data.userStats || {});
          setCurrentPage(data.currentPage || 1);
          setTotalPages(data.totalPages || 1);
        } else {
          setUsers([]);
          setUserStats({});
          setCurrentPage(1);
          setTotalPages(1);
        }
      } catch (error) {
        console.error("Failed to fetch users:", error);
        setUsers([]);
        setUserStats({});
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    fetchUsers(currentPage);
  }, [fetchUsers, currentPage]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters({ search: "", status: "", sortBy: "createdAt" });
    setCurrentPage(1);
  };

  const viewUserDetails = async (userId) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/admin/users/${userId}/bookings?adminToken=QUICKPARK_ADMIN_2025`
      );
      if (!res.ok) throw new Error("Failed to fetch user bookings");
      const data = await res.json();
      setSelectedUser({
        ...users.find((u) => u._id === userId),
        ...data,
      });
      setShowUserModal(true);
    } catch (err) {
      alert("Failed to load user details");
    }
  };

  const exportToCSV = () => {
    if (!users.length) {
      alert("No users to export");
      return;
    }
    const headers = [
      "User ID",
      "Email",
      "Phone",
      "Status",
      "Registered",
      "Last Login",
      "Total Bookings",
      "Total Spent",
    ];
    const rows = users.map((u) => [
      u._id,
      u.email || "N/A",
      u.phoneNumber || "N/A",
      u.status || "N/A",
      u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "N/A",
      u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : "N/A",
      u.totalBookings || 0,
      u.totalSpent || 0,
    ]);
    const csvContent =
      [headers, ...rows]
        .map((e) => e.map((x) => `"${x}"`).join(","))
        .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `quickpark_users_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    link.remove();
  };

  if (loading)
    return (
      <div className="p-6">
        <h1 className="text-2xl mb-4">Loading users...</h1>
        <div className="animate-pulse">Please wait</div>
      </div>
    );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold flex items-center">
          <Users className="w-8 h-8 mr-3 text-blue-600" />
          User Management
        </h1>
        <div className="flex space-x-3">
          <button
            onClick={() => fetchUsers(currentPage)}
            className="flex items-center bg-blue-600 px-4 py-2 rounded text-white hover:bg-blue-700"
          >
            <RefreshCw className="mr-2 w-4 h-4" /> Refresh
          </button>
          <button
            onClick={exportToCSV}
            className="flex items-center bg-green-600 px-4 py-2 rounded text-white hover:bg-green-700"
          >
            <Download className="mr-2 w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            className="pl-10 py-2 border rounded w-full focus:ring-2 focus:ring-blue-500"
            placeholder="Search by Email / Phone / ID"
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
          />
        </div>

        <select
          className="border rounded px-2 py-2 w-full focus:ring-2 focus:ring-blue-500"
          value={filters.status}
          onChange={(e) => handleFilterChange("status", e.target.value)}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="deactivated">Deactivated</option>
          <option value="suspended">Suspended</option>
        </select>

        <select
          className="border rounded px-2 py-2 w-full focus:ring-2 focus:ring-blue-500"
          value={filters.sortBy}
          onChange={(e) => handleFilterChange("sortBy", e.target.value)}
        >
          <option value="createdAt">Registration Date</option>
          <option value="email">Email</option>
          <option value="lastLogin">Last Login</option>
        </select>

        <button
          onClick={resetFilters}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
        >
          <Filter className="inline w-4 h-4 mr-2" /> Reset
        </button>
      </div>

      {/* User Table */}
      <div className="bg-white shadow rounded border overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">User ID</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Contact Info</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Registration</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Last Activity</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Bookings</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-gray-500">No users found{loading ? " (Loading...)" : ""}</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">#{user._id.slice(-6)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Mail className="mr-2 w-4 h-4 text-gray-400" />
                      {user.email || "N/A"}
                    </div>
                    {user.phoneNumber && (
                      <div className="flex items-center mt-1 text-xs text-gray-500">
                        <Phone className="mr-1 w-3 h-3" /> {user.phoneNumber}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <UserStatusBadge status={user.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : "Never"}
                  </td>
                  <td className="px-6 py-4 text-center text-sm text-gray-900">
                    <div>{user.totalBookings ?? 0} bookings</div>
                    <div>₹{user.totalSpent ?? 0} spent</div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => viewUserDetails(user._id)}
                      className="text-blue-600 hover:text-blue-900"
                      title="View Details"
                    >
                      <Eye size={20} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex justify-center items-center space-x-4">
        <button
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
        >
          <ChevronLeft size={20} />
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* User Detail Modal */}
      {showUserModal && selectedUser && (
        <UserDetailModal user={selectedUser} onClose={() => setShowUserModal(false)} />
      )}
    </div>
  );
};

// User Status Badge Component
const UserStatusBadge = ({ status }) => {
  const statusConfig = {
    active: { bg: "bg-green-100", text: "text-green-800", icon: UserCheck },
    inactive: { bg: "bg-yellow-100", text: "text-yellow-800", icon: UserX },
    deactivated: { bg: "bg-red-100", text: "text-red-800", icon: UserX },
    suspended: { bg: "bg-purple-100", text: "text-purple-800", icon: UserX },
  };

  const config = statusConfig[status] || statusConfig.inactive;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}
    >
      <Icon className="w-3 h-3 mr-1" />
      {status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown"}
    </span>
  );
};

// User Detail Modal Component
const UserDetailModal = ({ user, onClose }) => {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">User Details</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Contact Information</h4>
              <div className="space-y-2">
                <p>
                  <strong>Email:</strong> {user.email || "N/A"}
                </p>
                <p>
                  <strong>Phone:</strong> {user.phoneNumber || "N/A"}
                </p>
                <p>
                  <strong>Status:</strong> <UserStatusBadge status={user.status} />
                </p>
                <p>
                  <strong>Registered:</strong>{" "}
                  {user.createdAt ? new Date(user.createdAt).toLocaleString() : "N/A"}
                </p>
                <p>
                  <strong>Last Login:</strong>{" "}
                  {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "Never"}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Booking Statistics</h4>
              <div className="space-y-2">
                <p>
                  <strong>Total Bookings:</strong> {user.bookingStats?.totalBookings || user.totalBookings || 0}
                </p>
                <p>
                  <strong>Total Spent:</strong> ₹{user.bookingStats?.totalSpent || user.totalSpent || 0}
                </p>
                <p>
                  <strong>Average Booking:</strong> ₹{Math.round(user.bookingStats?.avgBookingValue || user.avgBookingValue || 0)}
                </p>
                <p>
                  <strong>Favorite Vehicle:</strong> {user.favoriteVehicleType || "None"}
                </p>
                <p>
                  <strong>Favorite Location:</strong> {user.favoriteLocation || "None"}
                </p>
              </div>
            </div>
          </div>

          {user.bookings && user.bookings.length > 0 && (
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-2">Recent Bookings</h4>
              <div className="max-h-60 overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Vehicle</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {user.bookings.slice(0, 10).map((booking, index) => (
                      <tr key={index}>
                        <td className="px-3 py-2 text-sm text-gray-900">{booking.date}</td>
                        <td className="px-3 py-2 text-sm text-gray-900">{booking.location}</td>
                        <td className="px-3 py-2 text-sm text-gray-900">{booking.vehicleType}</td>
                        <td className="px-3 py-2 text-sm text-gray-900">₹{booking.totalCost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserList;
