import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../../config/axios";
import { Menu, X } from "lucide-react";

const ClientHeader = () => {
  const [keyword, setKeyword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cartItemTypes, setCartItemTypes] = useState(0);
  const [avatarUrl, setAvatarUrl] = useState<string>("");

  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Kiểm tra token + load avatar từ localStorage
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const user = JSON.parse(userData);
        setAvatarUrl(user.avatar || "");
      } catch (error) {
        console.error("Lỗi parse user:", error);
      }
    } else {
      setAvatarUrl("");
    }

    const handleLoginChange = () => {
      const token = localStorage.getItem("token");
      setIsLoggedIn(!!token);
    };

    window.addEventListener("loginChanged", handleLoginChange);
    return () => window.removeEventListener("loginChanged", handleLoginChange);
  }, []);

  // Gọi API kiểm tra trạng thái user
  useEffect(() => {
    const checkUserStatus = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const response = await API.get("/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = response.data;
        if (data?.message?.includes("bị khóa")) {
          alert("Tài khoản của bạn đã bị khóa. Bạn sẽ được đăng xuất.");

          localStorage.removeItem("token");
          localStorage.removeItem("role");
          localStorage.removeItem("user");
          localStorage.removeItem("cart");

          window.dispatchEvent(new Event("loginChanged"));
          window.dispatchEvent(new Event("cartChanged"));

          navigate("/login");
        }
      } catch (err) {
        console.error("Lỗi kiểm tra trạng thái người dùng:", err);
      }
    };

    checkUserStatus();
    const intervalId = setInterval(checkUserStatus, 30000);
    return () => clearInterval(intervalId);
  }, [navigate]);

  // Theo dõi giỏ hàng
  useEffect(() => {
    const updateCart = () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      setCartItemTypes(cart.length);
    };

    updateCart();
    window.addEventListener("cartChanged", updateCart);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "cart" || e.key === "token") {
        updateCart();
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("cartChanged", updateCart);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Click outside để đóng dropdown user
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    if (isUserMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isUserMenuOpen]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/search?q=${encodeURIComponent(keyword.trim())}`);
      setKeyword("");
    }
  };

  const handleLogout = () => {
    if (window.confirm("Bạn có chắc chắn muốn đăng xuất?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("user");
      localStorage.removeItem("cart");

      setIsLoggedIn(false);
      setIsUserMenuOpen(false);

      window.dispatchEvent(new Event("loginChanged"));
      window.dispatchEvent(new Event("cartChanged"));

      navigate("/login");
    }
  };

  return (
    <header className="w-full bg-[#fdfdfd] shadow-md">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-[60px] flex items-center justify-between">
        {/* Logo */}
        <Link to="/">
          <img src="/img/logo.png" alt="Logo" className="h-6 object-contain" />
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-bold uppercase">
          <Link to="/products" className="hover:text-gray-700">Bộ sưu tập</Link>
          <Link to="/newlist" className="hover:text-gray-700">Bài viết</Link>
          <Link to="/products" className="hover:text-gray-700">Thương hiệu</Link>
          <Link to="/vouchers" className="hover:text-gray-700">Mã giảm giá</Link>
          <Link to="/faqs" className="hover:text-gray-700">FAQ</Link>
        </nav>

        {/* Icons + Search */}
        <div className="flex items-center space-x-4">
          {/* Search (desktop) */}
          <form onSubmit={handleSearch} className="relative hidden sm:block">
            <input
              type="text"
              placeholder="Tìm kiếm"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="border border-gray-300 rounded-full px-4 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-black w-40 md:w-60"
            />
            <button type="submit">
              <i className="fas fa-search absolute right-3 top-1 text-base text-gray-600"></i>
            </button>
          </form>

          {/* User / Login */}
          {isLoggedIn ? (
            <div className="relative">
              <img
                src={avatarUrl || "https://i.pravatar.cc/40"}
                alt="avatar"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="w-8 h-8 rounded-full border-2 border-gray-300 cursor-pointer object-cover"
              />
              {isUserMenuOpen && (
                <div
                  ref={dropdownRef}
                  className="absolute right-0 mt-2 w-40 bg-white border rounded shadow-lg z-50"
                >
                  <Link to="/profile" className="flex items-center px-4 py-2 text-sm hover:bg-gray-100">
                    Tài khoản
                  </Link>
                  <Link to="/wallet" className="flex items-center px-4 py-2 text-sm hover:bg-gray-100">
                    Ví của tôi
                  </Link>
                  <Link to="/orders" className="flex items-center px-4 py-2 text-sm hover:bg-gray-100">
                    Đơn hàng
                  </Link>
                  <Link to="/myvoucher" className="flex items-center px-4 py-2 text-sm hover:bg-gray-100">
                    Mã của tôi
                  </Link>

                  {/* Nếu là admin thì thêm link admin */}
                  {(() => {
                    const userData = localStorage.getItem("user");
                    if (userData) {
                      try {
                        const user = JSON.parse(userData);
                        if (user.role === "admin") {
                          return (
                            <Link
                              to="/admin"
                              className="flex items-center px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-gray-100"
                            >
                              Admin
                            </Link>
                          );
                        }
                      } catch (error) {
                        console.error("Lỗi parse user:", error);
                      }
                    }
                    return null;
                  })()}

                  <button
                    onClick={handleLogout}
                    className="flex items-center px-4 py-2 w-full text-sm hover:bg-gray-100"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}

            </div>
          ) : (
            <Link to="/login" className="hover:text-gray-600">
              <i className="fas fa-user text-base"></i>
            </Link>
          )}

          {/* Cart */}
          <Link to="/cart" className="relative hover:text-gray-600">
            <i className="fas fa-cart-shopping text-lg"></i>
            {cartItemTypes > 0 && (
              <span className="absolute -top-1 -right-3 bg-[#5f518e] text-white text-xs w-4 h-4 flex items-center justify-center rounded-full">
                {cartItemTypes}
              </span>
            )}
          </Link>

          {/* Mobile Menu Icon */}
          <button
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <nav className="md:hidden bg-white border-t shadow-sm px-4 py-3 space-y-3 text-sm font-semibold">
          {/* Search (mobile) */}
          <form onSubmit={handleSearch} className="relative w-full">
            <input
              type="text"
              placeholder="Tìm kiếm"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-black w-full"
            />
            <button type="submit">
              <i className="fas fa-search absolute right-4 top-2.5 text-base text-gray-600"></i>
            </button>
          </form>

          <Link to="/products" className="block">Bộ sưu tập</Link>
          <Link to="/newlist" className="block">Bài viết</Link>
          <Link to="/products" className="block">Thương hiệu</Link>
          <Link to="/vouchers" className="block">Mã giảm giá</Link>
          <Link to="/faqs" className="block">FAQ</Link>
        </nav>
      )}
    </header>
  );
};

export default ClientHeader;
