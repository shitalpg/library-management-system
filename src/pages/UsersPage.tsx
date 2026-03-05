import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Search,
  Edit,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Library,
  LogOut,
  Menu,
  Layers,
  BookOpen,
  User,
  BookMarked,
} from "lucide-react";
import { toast } from "sonner";

interface UserData {
  id: number;
  user_id: string;
  username: string;
  email?: string;
  role: string;
  full_name?: string;
  phone?: string;
  created_at: string;
}

export default function UsersPage() {
  const { user, logout, isLoading } = useAuth();
  const [users, setUsers] = useState<UserData[]>([]);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);

  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    phone: "",
    role: "user",
  });

  useEffect(() => {
    // Wait for auth to finish loading before making API calls
    if (isLoading) return;
    if (!user) return;
    fetchUsers();
  }, [user, isLoading]);

  const fetchUsers = async () => {
    try {
      const res = await API.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await API.put(`/users/${editingUser.id}`, formData);
        toast.success("User updated successfully!");
        setShowModal(false);
        resetForm();
        fetchUsers();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to update user");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        await API.delete(`/users/${id}`);
        toast.success("User deleted successfully!");
        fetchUsers();
      } catch (err: any) {
        toast.error(err.response?.data?.detail || "Failed to delete user");
      }
    }
  };

  const handleEdit = (userData: UserData) => {
    setEditingUser(userData);
    setFormData({
      email: userData.email || "",
      full_name: userData.full_name || "",
      phone: userData.phone || "",
      role: userData.role,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingUser(null);
    setFormData({ email: "", full_name: "", phone: "", role: "user" });
  };

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-amber-50 flex items-center justify-center">
        <div className="text-center">
          <Users className="w-16 h-16 text-amber-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-amber-900">Access Denied</h2>
          <p className="text-amber-600">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-amber-50">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2379350f' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-64 bg-gradient-to-b from-amber-800 to-amber-950 text-white p-6 z-50 md:hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <Library className="w-8 h-8 text-amber-300" />
                  <h2 className="text-2xl font-bold">LibraryMS</h2>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="p-1 hover:bg-amber-700 rounded">
                  <X size={24} />
                </button>
              </div>
              <nav className="space-y-4">
                <Link to="/dashboard" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <Layers size={20} />
                  <span className="font-medium">Dashboard</span>
                </Link>
                <Link to="/books" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <BookOpen size={20} />
                  <span className="font-medium">Books</span>
                </Link>
                <Link to="/borrow" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <BookMarked size={20} />
                  <span className="font-medium">Borrow/Return</span>
                </Link>
                <Link to="/categories" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <Layers size={20} />
                  <span className="font-medium">Categories</span>
                </Link>
                <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <Users size={20} />
                  <span className="font-medium">Manage Users</span>
                </div>
                <Link to="/profile" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <User size={20} />
                  <span className="font-medium">Profile</span>
                </Link>
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside
        className={`${sidebarCollapsed ? "w-20" : "w-64"} bg-gradient-to-b from-amber-800 to-amber-950 text-white p-6 hidden md:block transition-all duration-300 shadow-xl`}
      >
        <div className="flex items-center justify-between mb-8">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-3">
              <Library className="w-8 h-8 text-amber-300" />
              <h2 className="text-2xl font-bold">LibraryMS</h2>
            </div>
          )}
          {sidebarCollapsed && <Library className="w-8 h-8 text-amber-300" />}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 hover:bg-amber-700 rounded-lg transition"
          >
            {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        <nav className="space-y-3">
          <Link to="/dashboard" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <Layers size={20} />
            {!sidebarCollapsed && <span className="font-medium">Dashboard</span>}
          </Link>
          <Link to="/books" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <BookOpen size={20} />
            {!sidebarCollapsed && <span className="font-medium">Books</span>}
          </Link>
          <Link to="/borrow" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <BookMarked size={20} />
            {!sidebarCollapsed && <span className="font-medium">Borrow/Return</span>}
          </Link>
          <Link to="/categories" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <Layers size={20} />
            {!sidebarCollapsed && <span className="font-medium">Categories</span>}
          </Link>
          <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <Users size={20} />
            {!sidebarCollapsed && <span className="font-medium">Manage Users</span>}
          </div>
          <Link to="/profile" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <User size={20} />
            {!sidebarCollapsed && <span className="font-medium">Profile</span>}
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 relative">
        {/* Top Navbar */}
        <header className="bg-white/80 backdrop-blur-md shadow-sm px-4 md:px-8 py-4 flex justify-between items-center border-b border-amber-100">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 hover:bg-amber-100 rounded-lg transition"
          >
            <Menu size={24} className="text-amber-800" />
          </button>

          <div className="ml-4 md:ml-0 flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-amber-900">User Management</h1>
              <p className="text-sm text-amber-600">{filteredUsers.length} users</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2.5 rounded-lg hover:from-red-600 hover:to-red-700 transition shadow-md"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline font-medium">Logout</span>
          </button>
        </header>

        <div className="p-8">
          {/* Search */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
            <div className="relative w-full md:w-1/3">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400" size={20} />
              <input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500 bg-white/80 backdrop-blur transition-all"
              />
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-amber-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">User</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">Joined</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {filteredUsers.map((u) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-amber-50 transition"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full flex items-center justify-center text-white font-bold">
                            {u.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{u.username}</p>
                            <p className="text-sm text-gray-500">{u.full_name || "No name"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{u.email || "N/A"}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                            u.role === "admin"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {u.role.charAt(0).toUpperCase() + u.role.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(u)}
                            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition"
                          >
                            <Edit size={16} />
                          </button>
                          {u.id !== user.id && (
                            <button
                              onClick={() => handleDelete(u.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredUsers.length === 0 && (
              <div className="text-center py-16">
                <Users className="w-16 h-16 text-amber-300 mx-auto mb-4" />
                <p className="text-xl text-amber-600 font-medium">No users found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {showModal && editingUser && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
              >
                <div className="flex justify-between items-center p-6 border-b border-amber-100">
                  <h2 className="text-2xl font-bold text-amber-900">Edit User</h2>
                  <button onClick={() => setShowModal(false)} className="p-2 hover:bg-amber-100 rounded-lg transition">
                    <X size={24} className="text-amber-800" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
                    <input
                      type="text"
                      value={editingUser.username}
                      disabled
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 px-6 py-3 border-2 border-amber-200 text-amber-700 rounded-xl hover:bg-amber-50 transition font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-800 text-white rounded-xl hover:from-amber-700 hover:to-amber-900 transition font-semibold"
                    >
                      Update
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}


