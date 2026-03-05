import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  PlusCircle,
  Search,
  Edit,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Library,
  LogOut,
  Menu,
  BookOpen,
  Users,
  User,
  BookMarked,
} from "lucide-react";
import { toast } from "sonner";

interface Category {
  id: number;
  name: string;
  description?: string;
  created_at: string;
}

export default function CategoriesPage() {
  const { user, logout, isLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  useEffect(() => {
    // Wait for auth to finish loading before making API calls
    if (isLoading) return;
    if (!user) return;
    fetchCategories();
  }, [user, isLoading]);

  const fetchCategories = async () => {
    try {
      const res = await API.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await API.put(`/categories/${editingCategory.id}`, formData);
        toast.success("Category updated successfully!");
      } else {
        await API.post("/categories", formData);
        toast.success("Category added successfully!");
      }
      setShowModal(false);
      resetForm();
      fetchCategories();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to save category");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this category?")) {
      try {
        await API.delete(`/categories/${id}`);
        toast.success("Category deleted successfully!");
        fetchCategories();
      } catch (err: any) {
        toast.error(err.response?.data?.detail || "Failed to delete category");
      }
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingCategory(null);
    setFormData({ name: "", description: "" });
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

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
                <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <Layers size={20} />
                  <span className="font-medium">Categories</span>
                </div>
                {user.role === "admin" && (
                  <Link to="/users" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                    <Users size={20} />
                    <span className="font-medium">Manage Users</span>
                  </Link>
                )}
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
          <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <Layers size={20} />
            {!sidebarCollapsed && <span className="font-medium">Categories</span>}
          </div>
          {user.role === "admin" && (
            <Link to="/users" className="flex items-center gap-3 hover:bg-amber-700 p-3 rounded-lg cursor-pointer transition">
              <Users size={20} />
              {!sidebarCollapsed && <span className="font-medium">Manage Users</span>}
            </Link>
          )}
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
              <h1 className="text-xl md:text-2xl font-bold text-amber-900">Categories</h1>
              <p className="text-sm text-amber-600">{filteredCategories.length} categories</p>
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
          {/* Search + Add Button */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
            <div className="relative w-full md:w-1/3">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400" size={20} />
              <input
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500 bg-white/80 backdrop-blur transition-all"
              />
            </div>

            {user.role === "admin" && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  resetForm();
                  setShowModal(true);
                }}
                className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-800 text-white px-6 py-3 rounded-xl hover:from-amber-700 hover:to-amber-900 transition shadow-lg"
              >
                <PlusCircle size={20} />
                <span className="font-semibold">Add Category</span>
              </motion.button>
            )}
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCategories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center shadow-lg">
                        <Layers className="text-white w-7 h-7" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">{category.name}</h3>
                        <p className="text-sm text-amber-600">ID: {category.id}</p>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mt-4 text-sm">
                    {category.description || "No description available"}
                  </p>

                  {user.role === "admin" && (
                    <div className="flex gap-3 mt-6 pt-4 border-t border-amber-100">
                      <button
                        onClick={() => handleEdit(category)}
                        className="flex-1 text-sm font-medium text-amber-600 hover:text-amber-800 hover:bg-amber-50 py-2 rounded-lg transition flex items-center justify-center gap-1"
                      >
                        <Edit size={14} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="flex-1 text-sm font-medium text-red-500 hover:text-red-700 hover:bg-red-50 py-2 rounded-lg transition flex items-center justify-center gap-1"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {filteredCategories.length === 0 && (
            <div className="text-center py-16">
              <Layers className="w-16 h-16 text-amber-300 mx-auto mb-4" />
              <p className="text-xl text-amber-600 font-medium">No categories found</p>
              <p className="text-amber-400">Add a category to get started</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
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
                  <h2 className="text-2xl font-bold text-amber-900">
                    {editingCategory ? "Edit Category" : "Add New Category"}
                  </h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 hover:bg-amber-100 rounded-lg transition"
                  >
                    <X size={24} className="text-amber-800" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                      placeholder="Category name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                      placeholder="Category description"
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
                      {editingCategory ? "Update" : "Add"}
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


