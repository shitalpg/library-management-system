import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Library,
  LogOut,
  Menu,
  Layers,
  Users,
  User,
  BookMarked,
  RotateCcw,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

interface Book {
  id: number;
  title: string;
  author: string;
  available_copies: number;
  cover_image?: string;
}

interface UserData {
  id: number;
  username: string;
  full_name?: string;
}

interface BorrowRecord {
  id: number;
  user_id: number;
  book_id: number;
  borrow_date: string;
  due_date: string;
  return_date?: string;
  status: string;
  book?: Book;
  user?: UserData;
}

export default function BorrowPage() {
  const { user, logout, isLoading, isAdmin } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [users, setUsers] = useState<UserData[]>([]);
  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [dueDays, setDueDays] = useState(14);
  const [statusFilter, setStatusFilter] = useState<string>("");

  useEffect(() => {
    // Wait for auth to finish loading before making API calls
    if (isLoading) return;
    if (!user) return;
    fetchBooks();
    fetchRecords();
    // Only fetch users list for admins
    if (isAdmin) {
      fetchUsers();
    }
  }, [user, isLoading, isAdmin]);

  const fetchBooks = async () => {
    try {
      const res = await API.get("/books?limit=100");
      setBooks(res.data);
    } catch (err) {
      console.error("Error fetching books:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await API.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const fetchRecords = async () => {
    try {
      const res = await API.get("/borrow-records");
      setRecords(res.data);
    } catch (err) {
      console.error("Error fetching records:", err);
    }
  };

  const openModal = () => {
    // For non-admin users, auto-select themselves
    if (!isAdmin && user) {
      setSelectedUser(user.id);
    }
    setShowModal(true);
  };

  const handleBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook || !selectedUser) {
      toast.error("Please select a book and user");
      return;
    }

    try {
      await API.post("/borrow", {
        book_id: selectedBook.id,
        user_id: selectedUser,
        due_days: dueDays,
      });
      toast.success("Book borrowed successfully!");
      setShowModal(false);
      setSelectedBook(null);
      setSelectedUser(null);
      fetchBooks();
      fetchRecords();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to borrow book");
    }
  };

  const handleReturn = async (recordId: number) => {
    try {
      await API.put(`/return/${recordId}`);
      toast.success("Book returned successfully!");
      fetchBooks();
      fetchRecords();
    } catch (err) {
      toast.error("Failed to return book");
    }
  };

  const filteredRecords = records.filter((record) => {
    const matchesSearch =
      record.book?.title.toLowerCase().includes(search.toLowerCase()) ||
      record.user?.username.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || record.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "borrowed":
        return "bg-blue-100 text-blue-700";
      case "returned":
        return "bg-green-100 text-green-700";
      case "overdue":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "borrowed":
        return <Clock size={14} />;
      case "returned":
        return <CheckCircle size={14} />;
      case "overdue":
        return <AlertCircle size={14} />;
      default:
        return null;
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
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
                <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <BookMarked size={20} />
                  <span className="font-medium">Borrow/Return</span>
                </div>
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
        className={`${
          sidebarCollapsed ? "w-20" : "w-64"
        } bg-gradient-to-b from-amber-800 to-amber-950 text-white p-6 hidden md:block transition-all duration-300 shadow-xl`}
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
          <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <BookMarked size={20} />
            {!sidebarCollapsed && <span className="font-medium">Borrow/Return</span>}
          </div>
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
              <h1 className="text-xl md:text-2xl font-bold text-amber-900">
                Borrow & Return
              </h1>
              <p className="text-sm text-amber-600">
                {records.filter((r) => r.status === "borrowed").length} active borrows
              </p>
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
                placeholder="Search by book or user..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500 bg-white/80 backdrop-blur transition-all"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 bg-white"
            >
              <option value="">All Status</option>
              <option value="borrowed">Borrowed</option>
              <option value="returned">Returned</option>
              <option value="overdue">Overdue</option>
            </select>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={openModal}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-800 text-white px-6 py-3 rounded-xl hover:from-amber-700 hover:to-amber-900 transition shadow-lg"
            >
              <BookMarked size={20} />
              <span className="font-semibold">Borrow Book</span>
            </motion.button>
          </div>

          {/* Records Table */}
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-amber-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">Book</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">User</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">Borrow Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">Due Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-amber-800">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {filteredRecords.map((record) => (
                    <motion.tr
                      key={record.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-amber-50 transition"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                            <BookOpen size={20} className="text-amber-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{record.book?.title || "Unknown"}</p>
                            <p className="text-sm text-gray-500">{record.book?.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">{record.user?.username || "Unknown"}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{formatDate(record.borrow_date)}</td>
                      <td className="px-6 py-4 text-gray-600">{formatDate(record.due_date)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            record.status
                          )}`}
                        >
                          {getStatusIcon(record.status)}
                          {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {record.status === "borrowed" && (
                          <button
                            onClick={() => handleReturn(record.id)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition text-sm font-medium"
                          >
                            <RotateCcw size={14} />
                            Return
                          </button>
                        )}
                        {record.status === "returned" && (
                          <span className="text-gray-500 text-sm">Returned {formatDate(record.return_date!)}</span>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredRecords.length === 0 && (
              <div className="text-center py-16">
                <BookMarked className="w-16 h-16 text-amber-300 mx-auto mb-4" />
                <p className="text-xl text-amber-600 font-medium">No borrow records found</p>
                <p className="text-amber-400">Start by borrowing a book</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Borrow Modal */}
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
                className="bg-white rounded-2xl shadow-2xl w-full max-w-xl"
              >
                <div className="flex justify-between items-center p-6 border-b border-amber-100">
                  <h2 className="text-2xl font-bold text-amber-900">Borrow Book</h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 hover:bg-amber-100 rounded-lg transition"
                  >
                    <X size={24} className="text-amber-800" />
                  </button>
                </div>

                <form onSubmit={handleBorrow} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Select Book *</label>
                    <select
                      required
                      value={selectedBook?.id || ""}
                      onChange={(e) => {
                        const book = books.find((b) => b.id === parseInt(e.target.value));
                        setSelectedBook(book || null);
                      }}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                    >
                      <option value="">Choose a book</option>
                      {books
                        .filter((b) => b.available_copies > 0)
                        .map((book) => (
                          <option key={book.id} value={book.id}>
                            {book.title} by {book.author} ({book.available_copies} available)
                          </option>
                        ))}
                    </select>
                  </div>

                  {isAdmin ? (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Select User *</label>
                      <select
                        required
                        value={selectedUser || ""}
                        onChange={(e) => setSelectedUser(parseInt(e.target.value))}
                        className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                      >
                        <option value="">Choose a user</option>
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.username} {u.full_name ? `(${u.full_name})` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Borrowing for</label>
                      <div className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl bg-amber-50 text-gray-700">
                        {user.username} {user.full_name ? `(${user.full_name})` : ""}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Borrowing Period (days)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={dueDays}
                      onChange={(e) => setDueDays(parseInt(e.target.value))}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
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
                      Borrow Book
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

