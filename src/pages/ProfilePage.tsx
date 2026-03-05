import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  X,
  ChevronLeft,
  ChevronRight,
  Library,
  LogOut,
  Menu,
  Layers,
  BookOpen,
  BookMarked,
  Users,
} from "lucide-react";
import { toast } from "sonner";

interface UserProfile {
  id: number;
  user_id: string;
  username: string;
  email?: string;
  role: string;
  full_name?: string;
  phone?: string;
  created_at: string;
}

export default function ProfilePage() {
  const { user, logout, isLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    phone: "",
  });

  useEffect(() => {
    // Wait for auth to finish loading before making API calls
    if (isLoading) return;
    if (!user) return;
    fetchProfile();
  }, [user, isLoading]);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/users/me");
      setProfile(res.data);
      setFormData({
        email: res.data.email || "",
        full_name: res.data.full_name || "",
        phone: res.data.phone || "",
      });
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await API.put(`/users/${user?.id}`, formData);
      toast.success("Profile updated successfully!");
      setShowModal(false);
      fetchProfile();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to update profile");
    }
  };

  if (!user) return null;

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
                {user.role === "admin" && (
                  <Link to="/users" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                    <Users size={20} />
                    <span className="font-medium">Manage Users</span>
                  </Link>
                )}
                <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <User size={20} />
                  <span className="font-medium">Profile</span>
                </div>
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
          {user.role === "admin" && (
            <Link to="/users" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
              <Users size={20} />
              {!sidebarCollapsed && <span className="font-medium">Manage Users</span>}
            </Link>
          )}
          <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <User size={20} />
            {!sidebarCollapsed && <span className="font-medium">Profile</span>}
          </div>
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
              <h1 className="text-xl md:text-2xl font-bold text-amber-900">Profile</h1>
              <p className="text-sm text-amber-600">Manage your account</p>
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
          {/* Profile Card */}
          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-md overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-amber-600 to-amber-800 p-8 text-white">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-4xl font-bold">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold">{user.username}</h2>
                    <p className="text-amber-200 capitalize">{user.role}</p>
                  </div>
                </div>
              </div>

              {/* Profile Details */}
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-amber-600 uppercase">Username</label>
                    <p className="text-gray-800 text-lg">{profile?.username || user.username}</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-amber-600 uppercase">Email</label>
                    <p className="text-gray-800 text-lg">{profile?.email || "Not set"}</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-amber-600 uppercase">Full Name</label>
                    <p className="text-gray-800 text-lg">{profile?.full_name || "Not set"}</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-amber-600 uppercase">Phone</label>
                    <p className="text-gray-800 text-lg">{profile?.phone || "Not set"}</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-amber-600 uppercase">Role</label>
                    <p className="text-gray-800 text-lg capitalize">{user.role}</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-amber-600 uppercase">Member Since</label>
                    <p className="text-gray-800 text-lg">
                      {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : "N/A"}
                    </p>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-amber-100">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-800 text-white px-6 py-3 rounded-xl hover:from-amber-700 hover:to-amber-900 transition shadow-lg"
                  >
                    <User size={20} />
                    <span className="font-semibold">Edit Profile</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {showModal && (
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
                  <h2 className="text-2xl font-bold text-amber-900">Edit Profile</h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 hover:bg-amber-100 rounded-lg transition"
                  >
                    <X size={24} className="text-amber-800" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
                    <input
                      type="text"
                      value={user.username}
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
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                      placeholder="Your full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                      placeholder="Phone number"
                    />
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
                      Save Changes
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


