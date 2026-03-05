import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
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
  Layers,
  Users,
  User,
  BookMarked,
} from "lucide-react";
import { toast } from "sonner";

interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  description?: string;
  published_year?: number;
  publisher?: string;
  category_id?: number;
  total_copies: number;
  available_copies: number;
  cover_image?: string;
  category?: Category;
}

interface Category {
  id: number;
  name: string;
  description?: string;
}

const bookCovers = [
  "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop",
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=400&fit=crop",
  "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=400&fit=crop",
  "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=300&h=400&fit=crop",
  "https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=300&h=400&fit=crop",
  "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=300&h=400&fit=crop",
];

export default function BooksPage() {
  const { user, logout, isLoading } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    isbn: "",
    description: "",
    published_year: "",
    publisher: "",
    category_id: "",
    total_copies: 1,
    cover_image: "",
  });

  useEffect(() => {
    // Wait for auth to finish loading before making API calls
    if (isLoading) return;
    if (!user) return;
    fetchBooks();
    fetchCategories();
  }, [user, isLoading]);

  const fetchBooks = async () => {
    try {
      const res = await API.get("/books");
      const booksWithCovers = res.data.map((book: Book, index: number) => ({
        ...book,
        cover_image: book.cover_image || bookCovers[index % bookCovers.length],
      }));
      setBooks(booksWithCovers);
    } catch (err) {
      console.error("Error fetching books:", err);
    }
  };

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
      const bookData = {
        ...formData,
        published_year: formData.published_year ? parseInt(formData.published_year) : undefined,
        category_id: formData.category_id ? parseInt(formData.category_id) : undefined,
      };

      if (editingBook) {
        await API.put(`/books/${editingBook.id}`, bookData);
        toast.success("Book updated successfully!");
      } else {
        await API.post("/books", bookData);
        toast.success("Book added successfully!");
      }
      setShowModal(false);
      resetForm();
      fetchBooks();
    } catch (err) {
      toast.error("Failed to save book");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this book?")) {
      try {
        await API.delete(`/books/${id}`);
        toast.success("Book deleted successfully!");
        fetchBooks();
      } catch (err) {
        toast.error("Failed to delete book");
      }
    }
  };

  const handleStatusToggle = async (book: Book) => {
    const newStatus = book.available_copies > 0 ? 'borrowed' : 'available';
    try {
      await API.patch(`/books/${book.id}/status`, { status: newStatus });
      toast.success(`Book marked as ${newStatus}!`);
      fetchBooks();
    } catch (err) {
      toast.error("Failed to update book status");
    }
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn || "",
      description: book.description || "",
      published_year: book.published_year?.toString() || "",
      publisher: book.publisher || "",
      category_id: book.category_id?.toString() || "",
      total_copies: book.total_copies,
      cover_image: book.cover_image || "",
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingBook(null);
    setFormData({
      title: "",
      author: "",
      isbn: "",
      description: "",
      published_year: "",
      publisher: "",
      category_id: "",
      total_copies: 1,
      cover_image: "",
    });
  };

  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !selectedCategory || book.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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

                <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
                  <BookOpen size={20} />
                  <span className="font-medium">Books</span>
                </div>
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
          <div className="flex items-center gap-3 bg-amber-700 p-3 rounded-lg cursor-pointer transition">
            <BookOpen size={20} />
            {!sidebarCollapsed && <span className="font-medium">Books</span>}
          </div>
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
                Books Management
              </h1>
              <p className="text-sm text-amber-600">
                {filteredBooks.length} books found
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
                placeholder="Search books by title or author..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500 bg-white/80 backdrop-blur transition-all"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory || ""}
              onChange={(e) => setSelectedCategory(e.target.value ? parseInt(e.target.value) : null)}
              className="px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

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
                <span className="font-semibold">Add Book</span>
              </motion.button>
            )}
          </div>

          {/* Books Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map((book, index) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.03, y: -5 }}
                className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden group"
              >
                <div className="relative h-48 overflow-hidden bg-gradient-to-br from-amber-100 to-amber-200">
                  <img
                    src={book.cover_image}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center">
                    <span
                      className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                        book.available_copies > 0
                          ? "bg-green-500 text-white"
                          : "bg-red-500 text-white"
                      }`}
                    >
                      {book.available_copies > 0 ? `✓ ${book.available_copies} Available` : "Unavailable"}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-800 line-clamp-1 group-hover:text-amber-700 transition-colors">
                    {book.title}
                  </h3>
                  <p className="text-sm text-amber-600 mt-1 font-medium">by {book.author}</p>
                  <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                    <BookOpen size={12} />
                    {book.category?.name || "Uncategorized"} • {book.published_year}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Copies: {book.available_copies}/{book.total_copies}
                  </p>

                  {user.role === "admin" && (
                    <div className="flex gap-2 mt-4 pt-4 border-t border-amber-100">
                      <button
                        onClick={() => handleStatusToggle(book)}
                        className="flex-1 text-xs font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 py-2 rounded-lg transition flex items-center justify-center gap-1"
                      >
                        {book.available_copies > 0 ? 'Mark Borrowed' : 'Mark Available'}
                      </button>
                      <button
                        onClick={() => handleEdit(book)}
                        className="flex-1 text-sm font-medium text-amber-600 hover:text-amber-800 hover:bg-amber-50 py-2 rounded-lg transition flex items-center justify-center gap-1"
                      >
                        <Edit size={14} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(book.id)}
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

          {filteredBooks.length === 0 && (
            <div className="text-center py-16">
              <BookOpen className="w-16 h-16 text-amber-300 mx-auto mb-4" />
              <p className="text-xl text-amber-600 font-medium">No books found</p>
              <p className="text-amber-400">Try adjusting your search or add a new book</p>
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
                className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              >
                <div className="flex justify-between items-center p-6 border-b border-amber-100">
                  <h2 className="text-2xl font-bold text-amber-900">
                    {editingBook ? "Edit Book" : "Add New Book"}
                  </h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 hover:bg-amber-100 rounded-lg transition"
                  >
                    <X size={24} className="text-amber-800" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                        placeholder="Enter book title"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Author *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.author}
                        onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                        placeholder="Enter author name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        ISBN
                      </label>
                      <input
                        type="text"
                        value={formData.isbn}
                        onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                        placeholder="Enter ISBN"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Publisher
                      </label>
                      <input
                        type="text"
                        value={formData.publisher}
                        onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                        placeholder="Enter publisher"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Published Year
                      </label>
                      <input
                        type="number"
                        value={formData.published_year}
                        onChange={(e) => setFormData({ ...formData, published_year: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                        placeholder="Enter year"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Category
                      </label>
                      <select
                        value={formData.category_id}
                        onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Total Copies *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={formData.total_copies}
                        onChange={(e) => setFormData({ ...formData, total_copies: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Cover Image URL
                      </label>
                      <input
                        type="url"
                        value={formData.cover_image}
                        onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                        placeholder="Enter cover image URL"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
                      placeholder="Enter book description"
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
                      {editingBook ? "Update Book" : "Add Book"}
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

