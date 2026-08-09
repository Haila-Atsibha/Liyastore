"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  Shield, 
  User, 
  Users, 
  LogOut, 
  Database, 
  Activity, 
  Search, 
  RefreshCw, 
  Sliders, 
  CheckCircle2, 
  Trash2, 
  Clock, 
  Key, 
  Cpu, 
  AlertTriangle,
  ExternalLink,
  Settings,
  Mail,
  Calendar,
  Lock,
  Plus,
  Upload,
  DollarSign,
  X,
  LayoutDashboard,
  FolderTree,
  ShoppingCart,
  Star,
  BarChart3,
  Copy,
  Sparkles,
  Archive,
  MapPin,
  Package,
  CreditCard,
  Eye,
  Printer,
  MessageSquare,
  Send,
  ShoppingBag,
  Edit3,
  Menu
} from "lucide-react";
import { toast, Toaster } from "sonner";

interface UserProfile {
  id: string;
  email: string;
  role: "admin" | "user";
  created_at?: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  description?: string;
  category?: string;
  stock_quantity?: number;
  status?: "active" | "archived";
  created_at?: string;
}

interface Category {
  id: string;
  name: string;
  description?: string;
  created_at?: string;
}

interface OrderItem {
  id: string;
  order_id: string;
  product_id?: string;
  product_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  customer_email: string;
  total_amount: number;
  status: "pending" | "completed" | "cancelled";
  payment_method: string;
  delivery_address: string;
  created_at: string;
  items?: OrderItem[];
}

interface Review {
  id: string;
  product_id?: string;
  product_name: string;
  customer_email: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface SystemLog {
  id: string;
  type: "info" | "success" | "warn" | "error";
  message: string;
  timestamp: string;
}

interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  newCustomers: number;
}

interface ChartPoint {
  label: string;
  revenue: number;
  orders: number;
}

export default function DashboardPage() {
  const router = useRouter();
  
  // App authentication
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"dashboard" | "products" | "categories" | "orders" | "customers" | "reviews" | "reports">("dashboard");

  // Core lists
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  
  // Loading indicators
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [loadingReports, setLoadingReports] = useState(false);

  // Forms / Modals States
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productStock, setProductStock] = useState("10");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [productImageBase64, setProductImageBase64] = useState<string | null>(null);
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Variants builder / selector states
  const [productVariants, setProductVariants] = useState<{ name: string; options: string[] }[]>([]);
  const [newVariantName, setNewVariantName] = useState("");
  const [newVariantOptions, setNewVariantOptions] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  // Category Form
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [submittingCategory, setSubmittingCategory] = useState(false);

  // Order Details Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  
  // Mobile responsive menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Promo & Product Detail Modal States
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number } | null>(null);
  const [activeProductDetail, setActiveProductDetail] = useState<Product | null>(null);
  const [isProductDetailOpen, setIsProductDetailOpen] = useState(false);

  // Reports / Analytics
  const [analyticsSummary, setAnalyticsSummary] = useState<AnalyticsSummary>({
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
    newCustomers: 0
  });
  const [chartData, setChartData] = useState<{ daily: ChartPoint[]; weekly: ChartPoint[]; monthly: ChartPoint[]; yearly: ChartPoint[] }>({
    daily: [],
    weekly: [],
    monthly: [],
    yearly: []
  });
  const [reportsPeriod, setReportsPeriod] = useState<"daily" | "weekly" | "monthly" | "yearly">("monthly");
  const [chartMetric, setChartMetric] = useState<"revenue" | "orders">("revenue");

  // Search filters
  const [searchQuery, setSearchQuery] = useState("");
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Customer UI states
  const [activeUserTab, setActiveUserTab] = useState<"shop" | "orders">("shop");
  const [cart, setCart] = useState<{ productId: string; productName: string; price: number; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutAddress, setCheckoutAddress] = useState("");
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState("Credit Card");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [loadingCustomerOrders, setLoadingCustomerOrders] = useState(false);
  
  // Customer Review Modal state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewProductId, setReviewProductId] = useState<string | null>(null);
  const [reviewProductName, setReviewProductName] = useState<string | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Admin logs
  const [dbStatus, setDbStatus] = useState("Healthy");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [logs, setLogs] = useState<SystemLog[]>([]);

  // Initial authentication check
  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

      try {
        const response = await fetch(`${apiUrl}/auth/me`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Session validation failed.");
        }

        setUser(data.user);
        
        // Initial data fetches based on user role
        fetchProductsList(token || undefined);
        
        if (data.user.role === "admin") {
          fetchUsersList(token || undefined);
          fetchCategoriesList(token || undefined);
          fetchOrdersList(token || undefined);
          fetchReviewsList(token || undefined);
          fetchReportsData(token || undefined);
          fetchSystemHealth();
          addLog("success", `Admin session authorized for ${data.user.email}`);
        } else {
          // Standard customer
          fetchCategoriesList(token || undefined);
          fetchCustomerOrdersList(token || undefined);
        }
      } catch (err: any) {
        console.error("Dashboard profile fetch error:", err);
        setError("Your session has expired. Redirecting...");
        localStorage.removeItem("token");
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [router]);

  // Reset selected options when a product detail page/modal is opened
  useEffect(() => {
    if (activeProductDetail) {
      const parts = (activeProductDetail.description || "").split("\n\n---\n");
      if (parts[1]) {
        try {
          const variantsList: { name: string; options: string[] }[] = JSON.parse(parts[1]);
          const initialOpts: Record<string, string> = {};
          variantsList.forEach(v => {
            if (v.options && v.options.length > 0) {
              initialOpts[v.name] = v.options[0];
            }
          });
          setSelectedOptions(initialOpts);
        } catch (e) {
          setSelectedOptions({});
        }
      } else {
        setSelectedOptions({});
      }
    } else {
      setSelectedOptions({});
    }
  }, [activeProductDetail]);

  // Helper to add live system logs
  const addLog = (type: "info" | "success" | "warn" | "error", message: string) => {
    const time = new Date().toLocaleTimeString("en-US", { hour12: false });
    const newLog: SystemLog = {
      id: Math.random().toString(),
      type,
      message,
      timestamp: time
    };
    setLogs(prev => [newLog, ...prev.slice(0, 14)]);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Successfully logged out");
    setTimeout(() => {
      router.push("/login");
    }, 800);
  };

  /* ========================================================================= */
  /* API FETCH ACTIONS                                                         */
  /* ========================================================================= */

  const fetchSystemHealth = async () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/health`);
      const data = await response.json();

      if (response.ok && data.database === "connected") {
        setDbStatus("Healthy");
        addLog("success", `Database connection verified at ${new Date(data.timestamp).toLocaleTimeString("en-US", { hour12: false })}`);
      } else {
        setDbStatus("Disconnected");
        addLog("error", data.message || "Database connection failed.");
      }
    } catch (err) {
      console.error("Error fetching system health:", err);
      setDbStatus("Unreachable");
      addLog("error", "Unable to reach backend server.");
    }
  };

  const fetchProductsList = async (authToken?: string) => {
    setLoadingProducts(true);
    const token = authToken || localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/products`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchCategoriesList = async (authToken?: string) => {
    setLoadingCategories(true);
    const token = authToken || localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/admin/categories`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        const cats: Category[] = data.categories || [];
        setCategories(cats);
        if (cats.length > 0) {
          setProductCategory(prev => (prev && cats.some((c: Category) => c.name === prev) ? prev : cats[0].name));
        }
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchOrdersList = async (authToken?: string) => {
    setLoadingOrders(true);
    const token = authToken || localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/admin/orders`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchUsersList = async (authToken?: string) => {
    setLoadingUsers(true);
    const token = authToken || localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/auth/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setAllUsers(data.users || []);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchReviewsList = async (authToken?: string) => {
    setLoadingReviews(true);
    const token = authToken || localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/admin/reviews`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setReviews(data.reviews || []);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoadingReviews(false);
    }
  };

  const fetchReportsData = async (authToken?: string) => {
    setLoadingReports(true);
    const token = authToken || localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/admin/reports`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setAnalyticsSummary(data.summary);
        setChartData(data.reports);
      }
    } catch (err) {
      console.error("Error fetching reports:", err);
    } finally {
      setLoadingReports(false);
    }
  };

  const fetchCustomerOrdersList = async (authToken?: string) => {
    setLoadingCustomerOrders(true);
    const token = authToken || localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/customer/orders`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setCustomerOrders(data.orders || []);
      }
    } catch (err) {
      console.error("Error fetching customer orders:", err);
    } finally {
      setLoadingCustomerOrders(false);
    }
  };

  const addToCart = (product: Product, options?: Record<string, string>) => {
    const parts = (product.description || "").split("\n\n---\n");
    const hasVariants = parts.length > 1 && parts[1].trim().startsWith("[");

    if (!options && hasVariants) {
      setActiveProductDetail(product);
      setIsProductDetailOpen(true);
      toast.info("Please select product options first.");
      return;
    }

    let nameWithVariants = product.name;
    if (options && Object.keys(options).length > 0) {
      const optsStr = Object.entries(options).map(([k, v]) => `${k}: ${v}`).join(", ");
      nameWithVariants = `${product.name} (${optsStr})`;
    }

    setCart(prev => {
      const existing = prev.find(item => item.productName === nameWithVariants);
      if (existing) {
        return prev.map(item => 
          item.productName === nameWithVariants 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { productId: product.id, productName: nameWithVariants, price: product.price, quantity: 1 }];
    });
    toast.success(`Added "${nameWithVariants}" to cart`);
  };

  const updateCartQuantity = (productName: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.productName === productName) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean) as any);
  };

  const removeFromCart = (productName: string) => {
    setCart(prev => prev.filter(item => item.productName !== productName));
  };

  const handleApplyPromo = () => {
    if (!promoInput) {
      toast.error("Please enter a coupon code.");
      return;
    }
    const code = promoInput.toUpperCase().trim();
    if (code === "WELCOME10") {
      setAppliedPromo({ code, percent: 10 });
      toast.success("Promo code WELCOME10 (10% Off) applied!");
    } else if (code === "SUMMER20") {
      setAppliedPromo({ code, percent: 20 });
      toast.success("Promo code SUMMER20 (20% Off) applied!");
    } else if (code === "LIYA50") {
      setAppliedPromo({ code, percent: 50 });
      toast.success("Promo code LIYA50 (50% Off) applied!");
    } else {
      toast.error("Invalid coupon code.");
    }
    setPromoInput("");
  };

  const handlePrintInvoice = (order: Order) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Popup blocked! Please allow popups to print invoices.");
      return;
    }

    const itemsRows = (order.items || []).map(item => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.product_name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">$${item.price.toFixed(2)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    `).join("");

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${order.id}</title>
          <style>
            body { font-family: sans-serif; color: #333; margin: 40px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .invoice-title { font-size: 24px; font-weight: bold; }
            .info-section { margin-top: 30px; display: flex; justify-content: space-between; }
            .info-box { width: 45%; }
            .info-box h4 { margin: 0 0 10px 0; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
            .info-box p { margin: 5px 0; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-top: 30px; }
            th { background-color: #f2f2f2; padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
            .totals { margin-top: 30px; text-align: right; font-size: 16px; }
            .totals div { margin: 5px 0; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #777; border-top: 1px solid #ddd; padding-top: 20px; }
            @media print {
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="invoice-title">Liya's Store</div>
              <p style="margin: 5px 0; font-size: 12px; color: #666;">We Almost Sell Everything.</p>
            </div>
            <div style="text-align: right;">
              <h3>INVOICE</h3>
              <p style="margin: 5px 0; font-size: 12px; color: #666;">Date: ${new Date(order.created_at || '').toLocaleDateString()}</p>
              <p style="margin: 5px 0; font-size: 12px; color: #666;">Order ID: ${order.id}</p>
            </div>
          </div>
          
          <div class="info-section">
            <div class="info-box">
              <h4>Customer Info</h4>
              <p><strong>Email:</strong> ${order.customer_email}</p>
              <p><strong>Delivery Address:</strong> ${order.delivery_address}</p>
            </div>
            <div class="info-box" style="text-align: right;">
              <h4>Payment Info</h4>
              <p><strong>Payment Method:</strong> ${order.payment_method}</p>
              <p><strong>Status:</strong> <span style="text-transform: uppercase; font-weight: bold; color: ${order.status === 'completed' ? 'green' : 'orange'}">${order.status}</span></p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th style="text-align: center;">Quantity</th>
                <th style="text-align: right;">Price</th>
                <th style="text-align: right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <div class="totals">
            <div><strong>Grand Total:</strong> $${order.total_amount.toFixed(2)}</div>
          </div>

          <div class="footer">
            <p>Thank you for shopping with Liya's Store!</p>
            <p>For inquiries, contact support at telegram: @liyastore_support</p>
            <button class="no-print" onclick="window.print()" style="margin-top: 15px; padding: 8px 16px; background-color: #2563eb; color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer;">Print Receipt</button>
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    if (!checkoutAddress) {
      toast.error("Please provide a delivery address.");
      return;
    }

    setIsCheckingOut(true);
    const token = localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/customer/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart,
          paymentMethod: checkoutPaymentMethod,
          deliveryAddress: checkoutAddress,
          promoCode: appliedPromo?.code || null
        })
      });

      const data = await response.json();
      if (response.ok) {
        toast.success("Order placed successfully!");
        setCart([]);
        setCheckoutAddress("");
        setAppliedPromo(null);
        setPromoInput("");
        setIsCartOpen(false);
        fetchCustomerOrdersList(token || undefined);
        fetchProductsList(token || undefined);
      } else {
        toast.error(data.message || "Failed to place order.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during checkout.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewRating || !reviewComment || !reviewProductName) {
      toast.error("All review fields are required.");
      return;
    }

    setSubmittingReview(true);
    const token = localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/customer/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: reviewProductId,
          productName: reviewProductName,
          rating: reviewRating,
          comment: reviewComment
        })
      });

      const data = await response.json();
      if (response.ok) {
        toast.success("Review submitted!");
        setReviewComment("");
        setReviewRating(5);
        setIsReviewModalOpen(false);
        fetchReviewsList(token || undefined);
      } else {
        toast.error(data.message || "Failed to submit review.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error submitting review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAuditUser = (email: string) => {
    toast.info(`Auditing actions for user ${email}...`);
  };

  const handleDeactivateUser = (email: string) => {
    toast.warning(`Deactivating user profile ${email}...`);
  };

  /* ========================================================================= */
  /* PRODUCT ACTIONS                                                           */
  /* ========================================================================= */

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImagePreview(base64String);
      setProductImageBase64(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setProductImageBase64(null);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || !productPrice) {
      toast.error("Product name and price are required.");
      return;
    }

    setSubmittingProduct(true);
    const token = localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    const descWithVariants = productVariants.length > 0 
      ? `${productDescription}\n\n---\n${JSON.stringify(productVariants)}` 
      : productDescription;

    const payload = {
      name: productName,
      price: parseFloat(productPrice),
      description: descWithVariants,
      category: productCategory,
      stock_quantity: parseInt(productStock) || 0,
      image: productImageBase64,
      image_url: imagePreview && !imagePreview.startsWith("data:") ? imagePreview : undefined
    };

    try {
      let response;
      if (isEditingProduct && editingProductId) {
        response = await fetch(`${apiUrl}/products/${editingProductId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        response = await fetch(`${apiUrl}/products`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();
      if (response.ok) {
        toast.success(isEditingProduct ? "Product details updated!" : "Product created successfully!");
        addLog("success", `${isEditingProduct ? "Updated" : "Created"} product "${productName}"`);
        resetProductForm();
        fetchProductsList(token || undefined);
        fetchReportsData(token || undefined);
      } else {
        toast.error(data.message || "Failed to submit product.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error submitting product.");
    } finally {
      setSubmittingProduct(false);
    }
  };

  const resetProductForm = () => {
    setProductName("");
    setProductPrice("");
    setProductDescription("");
    setProductCategory(categories[0]?.name || "Electronics");
    setProductStock("10");
    setImagePreview(null);
    setProductImageBase64(null);
    setIsEditingProduct(false);
    setEditingProductId(null);
    setProductVariants([]);
    setNewVariantName("");
    setNewVariantOptions("");
  };

  const handleEditClick = (p: Product) => {
    setIsEditingProduct(true);
    setEditingProductId(p.id);
    setProductName(p.name);
    setProductPrice(p.price.toString());
    
    const parts = (p.description || "").split("\n\n---\n");
    setProductDescription(parts[0]);
    if (parts[1]) {
      try {
        setProductVariants(JSON.parse(parts[1]));
      } catch (e) {
        setProductVariants([]);
      }
    } else {
      setProductVariants([]);
    }

    setProductCategory(p.category || "Electronics");
    setProductStock((p.stock_quantity ?? 0).toString());
    setImagePreview(p.image_url || null);
    setProductImageBase64(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDuplicateProduct = async (id: string, name: string) => {
    const token = localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/products/${id}/duplicate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(`Duplicated "${name}"`);
        addLog("success", `Duplicated product "${name}"`);
        fetchProductsList(token || undefined);
        fetchReportsData(token || undefined);
      } else {
        toast.error(data.message || "Duplication failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error duplicating product.");
    }
  };

  const handleArchiveProduct = async (id: string, name: string, currentStatus: string) => {
    const token = localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const nextStatus = currentStatus === "active" ? "archived" : "active";

    try {
      const response = await fetch(`${apiUrl}/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      if (response.ok) {
        toast.success(`Product ${nextStatus === 'archived' ? 'archived' : 'activated'}!`);
        addLog("warn", `${nextStatus === 'archived' ? 'Archived' : 'Activated'} product "${name}"`);
        fetchProductsList(token || undefined);
      } else {
        toast.error("Failed to archive/activate product.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    const token = localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/products/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        toast.success(`Product "${name}" deleted.`);
        addLog("error", `Deleted product "${name}"`);
        fetchProductsList(token || undefined);
        fetchReportsData(token || undefined);
      } else {
        toast.error("Failed to delete product.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ========================================================================= */
  /* CATEGORY ACTIONS                                                          */
  /* ========================================================================= */

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName) {
      toast.error("Category name is required.");
      return;
    }

    setSubmittingCategory(true);
    const token = localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/admin/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: catName, description: catDesc })
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(`Category "${catName}" added!`);
        addLog("success", `Created new category "${catName}"`);
        setCatName("");
        setCatDesc("");
        fetchCategoriesList(token || undefined);
      } else {
        toast.error(data.message || "Failed to create category.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error creating category.");
    } finally {
      setSubmittingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    const token = localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    if (!confirm(`Delete category "${name}"?`)) return;

    try {
      const response = await fetch(`${apiUrl}/admin/categories/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        toast.success(`Category "${name}" removed.`);
        addLog("error", `Deleted category "${name}"`);
        fetchCategoriesList(token || undefined);
      } else {
        toast.error("Failed to delete category.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ========================================================================= */
  /* ORDER ACTIONS                                                             */
  /* ========================================================================= */

  const handleUpdateOrderStatus = async (orderId: string, status: "pending" | "completed" | "cancelled") => {
    const token = localStorage.getItem("token");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/admin/orders/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(`Order status updated to ${status}`);
        addLog("info", `Updated order ${orderId} to status: ${status}`);
        
        // Refresh details modal if open
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(prev => prev ? { ...prev, status } : null);
        }

        fetchOrdersList(token || undefined);
        fetchReportsData(token || undefined);
      } else {
        toast.error(data.message || "Failed to update status.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ========================================================================= */
  /* RENDER METRIC CUSTOM SVG CHARTS                                           */
  /* ========================================================================= */

  const renderSalesChart = () => {
    const currentPoints: ChartPoint[] = chartData[reportsPeriod] || [];
    if (currentPoints.length === 0) {
      return (
        <div className="h-64 flex items-center justify-center text-zinc-500 text-xs">
          No analytics data compiled for this period.
        </div>
      );
    }

    const values = currentPoints.map(p => chartMetric === "revenue" ? p.revenue : p.orders);
    const maxVal = Math.max(...values, 10); // avoid divide by zero

    // Chart dimensions
    const width = 500;
    const height = 200;
    const paddingLeft = 40;
    const paddingBottom = 25;
    const paddingTop = 15;
    const paddingRight = 15;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    // Generate bar coordinates
    const barWidth = (chartWidth / currentPoints.length) * 0.6;
    const step = chartWidth / currentPoints.length;

    return (
      <div className="w-full bg-zinc-950/40 p-4 rounded-xl border border-zinc-900">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full text-zinc-500 select-none">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
            const y = paddingTop + chartHeight * (1 - ratio);
            const labelValue = maxVal * ratio;
            return (
              <g key={index} className="opacity-40">
                <line 
                  x1={paddingLeft} 
                  y1={y} 
                  x2={width - paddingRight} 
                  y2={y} 
                  stroke="#3f3f46" 
                  strokeWidth="0.5" 
                  strokeDasharray="4 4" 
                />
                <text 
                  x={paddingLeft - 8} 
                  y={y + 4} 
                  textAnchor="end" 
                  className="fill-zinc-500 font-mono text-[9px]"
                >
                  {chartMetric === "revenue" ? `$${Math.round(labelValue)}` : Math.round(labelValue)}
                </text>
              </g>
            );
          })}

          {/* Bar elements */}
          {currentPoints.map((p, idx) => {
            const val = chartMetric === "revenue" ? p.revenue : p.orders;
            const barHeight = (val / maxVal) * chartHeight;
            const x = paddingLeft + (idx * step) + (step - barWidth) / 2;
            const y = height - paddingBottom - barHeight;

            return (
              <g key={idx} className="group cursor-pointer">
                {/* Visual Bar with gradient representation */}
                <rect 
                  x={x} 
                  y={y} 
                  width={barWidth} 
                  height={barHeight} 
                  rx="3"
                  className="fill-blue-500 hover:fill-indigo-500 transition-all duration-350"
                  opacity="0.85"
                />
                
                {/* Floating tooltip simulation */}
                <text 
                  x={x + barWidth / 2} 
                  y={y - 5} 
                  textAnchor="middle" 
                  className="fill-zinc-300 font-bold font-mono text-[8px] opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {chartMetric === "revenue" ? `$${val.toFixed(0)}` : val}
                </text>

                {/* X-axis labels */}
                <text 
                  x={x + barWidth / 2} 
                  y={height - paddingBottom + 14} 
                  textAnchor="middle" 
                  className="fill-zinc-500 font-semibold text-[8px]"
                >
                  {p.label}
                </text>
              </g>
            );
          })}
          
          {/* Axis border */}
          <line 
            x1={paddingLeft} 
            y1={height - paddingBottom} 
            x2={width - paddingRight} 
            y2={height - paddingBottom} 
            stroke="#27272a" 
            strokeWidth="1" 
          />
        </svg>
      </div>
    );
  };

  /* ========================================================================= */
  /* FILTERS & SEARCH MAPPINGS                                                 */
  /* ========================================================================= */

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(productSearchQuery.toLowerCase()) || 
                          (p.description && p.description.toLowerCase().includes(productSearchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === "All" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const filteredUsers = allUsers.filter(u => 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const bestSellers = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach(order => {
      if (order.status === "cancelled") return;
      (order.items || []).forEach(item => {
        if (item.product_id) {
          counts[item.product_id] = (counts[item.product_id] || 0) + item.quantity;
        }
      });
    });
    
    return [...products]
      .map(p => ({
        ...p,
        unitsSold: counts[p.id] || 0
      }))
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 3);
  }, [products, orders]);
  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-[#090a0f] font-sans text-zinc-100">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-zinc-500 text-sm font-medium">Validating secure session...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-[#090a0f] font-sans text-zinc-100">
        <div className="p-6 rounded-2xl bg-red-950/20 border border-red-900/50 text-center max-w-sm">
          <p className="text-red-400 font-semibold mb-2">Authentication Error</p>
          <p className="text-zinc-500 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="relative min-h-screen flex bg-[#090a0f] overflow-x-hidden font-sans text-zinc-100">
      <Toaster position="top-right" richColors />
      
      {/* Background Ambient Glows */}
      <div className={`absolute top-0 left-1/4 -translate-x-1/2 w-[550px] h-[550px] rounded-full blur-[140px] pointer-events-none transition-all duration-1000 ${
        isAdmin ? "bg-blue-600/10" : "bg-indigo-650/10"
      }`}></div>
      <div className={`absolute bottom-0 right-1/4 translate-x-1/2 w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none ${
        isAdmin ? "bg-blue-600/5" : "bg-indigo-650/5"
      }`}></div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808006_1px,transparent_1px),linear-gradient(to_bottom,#80808006_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
      {/* ========================================================================= */}
      {/* SIDEBAR NAVIGATION (Admin or Customer)                                    */}
      {/* ========================================================================= */}
      {isAdmin ? (
        <aside className="hidden md:flex relative z-20 w-64 border-r border-zinc-900 bg-zinc-950/80 backdrop-blur-xl shrink-0 flex flex-col justify-between p-6">
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-650">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold tracking-tight text-md bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                Liya's Admin
              </span>
            </div>

            <nav className="space-y-1.5">
              {[
                { id: "dashboard", label: "📊 Dashboard", icon: LayoutDashboard },
                { id: "products", label: "📦 Products", icon: Package },
                { id: "categories", label: "🗂️ Categories", icon: FolderTree },
                { id: "orders", label: "🛒 Orders", icon: ShoppingCart },
                { id: "customers", label: "👥 Customers", icon: Users },
                { id: "reviews", label: "⭐ Reviews", icon: Star },
                { id: "reports", label: "📈 Reports", icon: BarChart3 }
              ].map((tab) => {
                const IconComponent = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as any);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`w-full h-10 px-3.5 rounded-xl text-left text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                      isActive 
                        ? "bg-blue-600/10 border border-blue-500/30 text-blue-400 shadow-[0_0_15px_rgba(37,99,235,0.05)]" 
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border border-transparent"
                    }`}
                  >
                    <IconComponent className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-zinc-500"}`} />
                    <span>{tab.label.split(" ").slice(1).join(" ")}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 p-2 rounded-xl bg-zinc-900/30 border border-zinc-900">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center font-bold text-blue-400 text-xs">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <div className="text-[10px] font-bold text-zinc-300 truncate">{user?.email}</div>
                <div className="text-[8px] text-blue-450 uppercase font-semibold tracking-wider">Administrator</div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full h-9 flex items-center justify-center gap-2 rounded-xl border border-zinc-900 bg-zinc-950 text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>
      ) : (
        <aside className="hidden md:flex relative z-20 w-64 border-r border-zinc-900 bg-[#0b0c12]/90 backdrop-blur-xl shrink-0 flex flex-col justify-between p-6">
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-650">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold tracking-tight text-md bg-gradient-to-r from-white to-zinc-350 bg-clip-text text-transparent">
                Liya's Store
              </span>
            </div>

            <nav className="space-y-1.5">
              {[
                { id: "shop", label: "🛍️ Shop Catalog", icon: Package },
                { id: "orders", label: "📦 My Orders", icon: ShoppingCart }
              ].map((tab) => {
                const IconComponent = tab.icon;
                const isActive = activeUserTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveUserTab(tab.id as any);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`w-full h-10 px-3.5 rounded-xl text-left text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                      isActive 
                        ? "bg-blue-600/10 border border-blue-500/20 text-blue-400 shadow-[0_0_15px_rgba(37,99,235,0.05)]" 
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border border-transparent"
                    }`}
                  >
                    <IconComponent className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-zinc-500"}`} />
                    <span>{tab.label.split(" ").slice(1).join(" ")}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => setIsCartOpen(true)}
              className="w-full h-10 px-3.5 rounded-xl border border-zinc-800 bg-zinc-900/30 text-xs font-bold text-zinc-355 hover:text-white flex items-center justify-between transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-blue-400" />
                <span>My Cart</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-blue-600 text-[10px] text-white font-black">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </button>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-zinc-900/30 border border-zinc-900">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-bold text-indigo-400 text-xs">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <div className="text-[10px] font-bold text-zinc-300 truncate">{user?.email}</div>
                <div className="text-[8px] text-indigo-400 uppercase font-semibold tracking-wider">Client Member</div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full h-9 flex items-center justify-center gap-2 rounded-xl border border-zinc-900 bg-zinc-950 text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>
      )}

      {/* ========================================================================= */}
      {/* MAIN CONTAINER                                                            */}
      {/* ========================================================================= */}
      <div className="flex-1 min-h-screen flex flex-col relative z-15 overflow-x-hidden">
        
        {/* Header (Admin Dashboard or Client view) */}
        <header className="relative w-full px-4 md:px-8 h-20 flex justify-between items-center border-b border-zinc-900/80 backdrop-blur-md bg-black/45 gap-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-350 hover:text-white transition-all cursor-pointer"
              aria-label="Open sidebar menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
          <div>
            {!isAdmin ? (
              <div className="text-xs font-bold text-zinc-450 flex items-center gap-1">
                <span>Store</span>
                <span>/</span>
                <span className="text-indigo-400 capitalize">{activeUserTab}</span>
              </div>
            ) : (
              <div className="text-xs font-bold text-zinc-400 flex items-center gap-1">
                <span>Admin Panel</span>
                <span>/</span>
                <span className="text-blue-400 capitalize">{activeTab}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {isAdmin ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-400 shadow-[0_0_15px_rgba(37,99,235,0.1)]">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                Admin Active
              </span>
            ) : (
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold bg-zinc-800/40 border border-zinc-850 text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-450 animate-pulse"></span>
                  Client Account
                </span>
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="h-9 px-3.5 flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 text-xs font-bold hover:bg-zinc-855 hover:text-white transition-all active:scale-95 cursor-pointer relative"
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-zinc-455" />
                  <span>Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* ========================================================================= */}
        {/* VIEW CONDITIONAL SWITCH                                                   */}
        {/* ========================================================================= */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          
          {/* USER VIEW */}
          {!isAdmin ? (
            <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
              {/* Profile greet */}
              <div className="p-8 rounded-3xl bg-zinc-900/30 border border-zinc-850 backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-650 flex items-center justify-center font-black text-[#ffffff] text-2xl shadow-xl shadow-blue-500/10">
                    {user?.email?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h1 className="text-2xl font-black text-white tracking-tight">
                      Welcome to Liya's <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 font-extrabold">Store</span>
                    </h1>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span className="text-xs font-semibold text-zinc-450">Account status active</span>
                    </div>
                  </div>
                </div>
                <div>
                  <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-zinc-800/40 border border-zinc-805 text-zinc-400 select-none">
                    Standard Member Tier
                  </span>
                </div>
              </div>

              {/* TAB SWITCH: SHOP CATALOG */}
              {activeUserTab === "shop" && (
                <div className="rounded-3xl bg-zinc-900/30 border border-zinc-800/60 p-6 md:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Package className="w-5 h-5 text-blue-400" />
                        Store Catalog
                      </h2>
                      <p className="text-xs text-zinc-550 mt-1">Browse and purchase from our diverse selection of items.</p>
                    </div>

                    {/* Catalog search and category tags */}
                    <div className="flex gap-2 max-w-sm w-full">
                      <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 text-zinc-650 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input 
                          type="text" 
                          placeholder="Search products..."
                          value={productSearchQuery}
                          onChange={(e) => setProductSearchQuery(e.target.value)}
                          className="w-full h-9 pl-9 pr-3 rounded-lg bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="h-9 px-2.5 rounded-lg bg-zinc-950 border border-zinc-850 text-xs text-zinc-400 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="All">All Categories</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {loadingProducts ? (
                    <div className="flex items-center justify-center p-12 text-zinc-500 gap-2">
                      <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      <span>Loading product catalog...</span>
                    </div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="p-12 text-center text-zinc-500 border border-zinc-850 rounded-2xl bg-zinc-950/20 text-xs">
                      No products found matching your filter selection.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {filteredProducts.filter(p => p.status !== 'archived').map((p) => (
                        <div key={p.id} className="group rounded-2xl border border-zinc-850 bg-zinc-900/20 overflow-hidden flex flex-col hover:border-indigo-500/30 transition-all hover:-translate-y-1 duration-300">
                          <div 
                            onClick={() => {
                              setActiveProductDetail(p);
                              setIsProductDetailOpen(true);
                            }}
                            className="cursor-pointer flex-1 flex flex-col"
                            title="Click to view details & reviews"
                          >
                            <div className="h-48 bg-zinc-950 border-b border-zinc-850 flex items-center justify-center overflow-hidden relative">
                              {p.image_url ? (
                                <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              ) : (
                                <Package className="w-8 h-8 text-zinc-750 group-hover:scale-110 transition-transform duration-350" />
                              )}
                            </div>
                            <div className="p-5 pb-0 flex-1 flex flex-col">
                              <div className="flex justify-between items-start gap-2">
                                <h3 className="font-bold text-zinc-100 group-hover:text-white transition-colors line-clamp-1">{p.name}</h3>
                                <span className="inline-block shrink-0 px-2 py-0.5 rounded bg-zinc-850 text-[8px] font-bold text-zinc-400">{p.category}</span>
                              </div>
                              <p className="text-[10px] text-zinc-550 mt-2 line-clamp-2">{p.description || 'No description provided.'}</p>
                            </div>
                          </div>

                          <div className="p-5 pt-3 mt-auto space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-lg font-black text-white">${p.price.toFixed(2)}</span>
                              <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${
                                (p.stock_quantity ?? 0) > 0 
                                  ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/15'
                                  : 'text-rose-400 bg-rose-500/10 border-rose-500/15'
                              }`}>
                                {(p.stock_quantity ?? 0) > 0 ? `${p.stock_quantity} In Stock` : 'Out of Stock'}
                              </span>
                            </div>

                            <button 
                              onClick={() => addToCart(p)}
                              disabled={(p.stock_quantity ?? 0) === 0}
                              className="w-full h-9 bg-indigo-500 hover:bg-indigo-600 disabled:bg-zinc-850 disabled:text-zinc-650 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
                            >
                              <ShoppingCart className="w-3.5 h-3.5" />
                              <span>{(p.stock_quantity ?? 0) > 0 ? "Add to Cart" : "Sold Out"}</span>
                            </button>
                          </div>
                        </div>
                      ))}                    </div>
                  )}
                </div>
              )}

              {/* TAB SWITCH: MY ORDERS */}
              {activeUserTab === "orders" && (
                <div className="rounded-3xl bg-zinc-900/30 border border-zinc-800/60 p-6 md:p-8 space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5 text-indigo-400" />
                      My Orders history
                    </h2>
                    <p className="text-xs text-zinc-500 mt-1">Track shipping details and invoice states of checkouts.</p>
                  </div>

                  {loadingCustomerOrders ? (
                    <div className="flex items-center justify-center p-12 text-zinc-500 gap-2">
                      <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      <span>Loading order invoices...</span>
                    </div>
                  ) : customerOrders.length === 0 ? (
                    <div className="p-12 text-center text-zinc-550 border border-zinc-850 rounded-2xl bg-zinc-950/20 text-xs">
                      You haven't placed any orders yet. Visit the catalog to shop!
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {customerOrders.map((o) => (
                        <div key={o.id} className="p-5 rounded-2xl bg-zinc-950/50 border border-zinc-850 hover:border-zinc-800 transition-colors flex flex-col md:flex-row justify-between md:items-center gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-indigo-400">#{o.id.substring(0, 8)}...</span>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                                o.status === 'completed' ? 'bg-green-500/10 border border-green-500/20 text-green-400' :
                                o.status === 'pending' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' :
                                'bg-rose-500/10 border border-rose-500/20 text-rose-400'
                              }`}>
                                {o.status}
                              </span>
                            </div>
                            <div className="text-[10px] text-zinc-500 mt-1.5 font-medium">
                              Placed on: {new Date(o.created_at).toLocaleDateString()}
                            </div>
                            <div className="text-[10px] text-zinc-400 mt-1 line-clamp-1 max-w-sm">
                              Address: {o.delivery_address}
                            </div>
                          </div>

                          <div className="flex items-center gap-4 justify-between md:justify-end">
                            <div className="text-left md:text-right">
                              <div className="text-xs font-bold text-zinc-300">
                                {o.items?.reduce((sum, item) => sum + item.quantity, 0)} Items
                              </div>
                              <div className="text-sm font-black text-white mt-0.5">${o.total_amount.toFixed(2)}</div>
                            </div>
                            
                            <div className="flex gap-1.5">
                              <button
                                onClick={() => setSelectedOrder(o)}
                                className="h-8 px-3 rounded-lg border border-zinc-800 bg-zinc-950 text-[10px] font-bold text-zinc-400 hover:text-white cursor-pointer"
                              >
                                View Details
                              </button>
                              
                              {o.items?.[0] && (
                                <button
                                  onClick={() => {
                                    setReviewProductId(o.items?.[0].product_id || null);
                                    setReviewProductName(o.items?.[0].product_name || "");
                                    setReviewRating(5);
                                    setReviewComment("");
                                    setIsReviewModalOpen(true);
                                  }}
                                  className="h-8 px-3 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/15 text-[10px] font-bold text-indigo-400 cursor-pointer"
                                >
                                  Review Item
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            
            // ========================================================================= //
            // ADMIN ACTIVE TABS                                                         //
            // ========================================================================= //
            <div className="space-y-8 animate-in fade-in duration-300">
              
              {/* TAB 1: DASHBOARD OVERVIEW */}
              {activeTab === "dashboard" && (
                <div className="space-y-8">
                  {/* Top Greet Summary */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-950/40 p-6 rounded-2xl border border-zinc-900">
                    <div>
                      <h1 className="text-xl font-bold text-white tracking-tight">Overview Dashboard</h1>
                      <p className="text-xs text-zinc-500 mt-0.5">Real-time indicators across sales, inventory, and order pipelines.</p>
                    </div>
                    <button 
                      onClick={() => {
                        fetchReportsData();
                        fetchProductsList();
                        fetchOrdersList();
                        toast.success("Dashboard metrics updated!");
                      }}
                      className="h-9 px-3 flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold hover:bg-zinc-800 hover:text-white cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Refresh Analytics</span>
                    </button>
                  </div>

                           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Stat card 1 */}
                    <div className="bg-zinc-950/50 p-5 rounded-2xl border border-zinc-900 hover:border-blue-500/30 transition-all">
                      <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Total Sales / Revenue</div>
                      <div className="text-2xl font-black text-white mt-2">${analyticsSummary.totalRevenue.toFixed(2)}</div>
                      <div className="text-[10px] text-zinc-500 mt-2 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                        {analyticsSummary.completedOrders} completed / {analyticsSummary.totalOrders} total orders
                      </div>
                    </div>

                    {/* Stat card 2 */}
                    <div className="bg-zinc-950/50 p-5 rounded-2xl border border-zinc-900 hover:border-blue-500/30 transition-all">
                      <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Active Order Pipelines</div>
                      <div className="flex gap-2 items-center mt-2">
                        <div className="text-2xl font-black text-white">{analyticsSummary.pendingOrders}</div>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded">Pending</span>
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-2">
                        Completed: {analyticsSummary.completedOrders} | Cancelled: {analyticsSummary.cancelledOrders}
                      </div>
                    </div>

                    {/* Stat card 3 */}
                    <div className="bg-zinc-950/50 p-5 rounded-2xl border border-zinc-900 hover:border-blue-500/30 transition-all">
                      <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Inventory Warnings</div>
                      <div className="flex gap-3 mt-2">
                        <div>
                          <span className="text-2xl font-black text-white">{analyticsSummary.outOfStockProducts}</span>
                          <span className="text-[8px] font-bold ml-1 text-red-400">Out of Stock</span>
                        </div>
                        <div>
                          <span className="text-2xl font-black text-white">{analyticsSummary.lowStockProducts}</span>
                          <span className="text-[8px] font-bold ml-1 text-amber-400">Low Stock</span>
                        </div>
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-2">Required urgent replenishment</div>
                    </div>

                    {/* Stat card 4 */}
                    <div className="bg-zinc-950/50 p-5 rounded-2xl border border-zinc-900 hover:border-blue-500/30 transition-all">
                      <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">New Customers</div>
                      <div className="text-2xl font-black text-white mt-2">+{analyticsSummary.newCustomers}</div>
                      <div className="text-[10px] text-zinc-500 mt-2 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Registered customer base
                      </div>
                    </div>
                  </div>

                  {/* Mid grid: Chart Container */}
                  <div className="grid grid-cols-1 gap-8">
                    
                    {/* Chart Container */}
                    <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                          <h2 className="text-md font-bold text-white">Monthly Sales Analytics</h2>
                          <p className="text-[10px] text-zinc-500 mt-0.5">Visualize order metrics and revenue projections.</p>
                        </div>

                        {/* Chart Filters */}
                        <div className="flex items-center gap-2">
                          <select 
                            value={chartMetric} 
                            onChange={(e) => setChartMetric(e.target.value as any)}
                            className="h-8 px-2 rounded-lg bg-zinc-950 border border-zinc-850 text-[10px] text-zinc-300 font-bold focus:outline-none"
                          >
                            <option value="revenue">Sales Revenue ($)</option>
                            <option value="orders">Orders Count</option>
                          </select>
                          <div className="flex border border-zinc-850 rounded-lg bg-zinc-950 p-0.5">
                            {(["daily", "weekly", "monthly", "yearly"] as const).map((period) => (
                              <button
                                key={period}
                                onClick={() => setReportsPeriod(period)}
                                className={`h-7 px-2.5 rounded-md text-[9px] font-bold capitalize transition-colors ${
                                  reportsPeriod === period ? "bg-blue-600 text-white" : "text-zinc-500 hover:text-zinc-300"
                                }`}
                              >
                                {period}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {renderSalesChart()}
                    </div>
                  </div>

                  {/* Lower grid: Best Selling, Recent Orders & Low Stock */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Best Selling Products */}
                    <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl">
                      <h2 className="text-md font-bold text-white mb-4">Best Selling Products</h2>
                      <div className="space-y-3.5">
                        {bestSellers.map((p, idx) => (
                          <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/40 border border-zinc-900">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center font-bold text-zinc-500 text-xs">
                                #{idx + 1}
                              </div>
                              <div>
                                <div className="text-xs font-bold text-zinc-200">{p.name}</div>
                                <div className="text-[10px] text-zinc-550 mt-0.5">{p.category}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-bold text-white">${p.price.toFixed(2)}</div>
                              <div className="text-[9px] text-zinc-400 mt-0.5">{p.unitsSold} units sold</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Orders List */}
                    <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl">
                      <h2 className="text-md font-bold text-white mb-4">Recent Orders</h2>
                      <div className="space-y-3.5">
                        {orders.slice(0, 3).map((o) => (
                          <div key={o.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/40 border border-zinc-900">
                            <div>
                              <div className="text-xs font-bold text-zinc-200">{o.customer_email}</div>
                              <div className="text-[9px] text-zinc-500 mt-0.5 font-mono">{o.id.substring(0, 8)}...</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-bold text-blue-400">${o.total_amount.toFixed(2)}</div>
                              <span className={`inline-block px-1.5 py-0.5 mt-0.5 rounded text-[8px] font-bold uppercase ${
                                o.status === 'completed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                                o.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}>
                                {o.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Low Stock Alerts */}
                    <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl">
                      <h2 className="text-md font-bold text-white mb-4 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-500 animate-pulse" />
                        <span>Low Stock Alerts</span>
                      </h2>
                      <div className="space-y-3.5">
                        {products.filter(p => (p.stock_quantity ?? 0) < 5).length === 0 ? (
                          <div className="text-xs text-zinc-550 py-8 text-center bg-zinc-950/20 rounded-xl border border-zinc-900">
                            All items are adequately stocked!
                          </div>
                        ) : (
                          products.filter(p => (p.stock_quantity ?? 0) < 5).map((p) => (
                            <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/40 border border-zinc-900 hover:border-amber-500/20 transition-colors">
                              <div>
                                <div className="text-xs font-bold text-zinc-200">{p.name}</div>
                                <div className="text-[10px] text-zinc-550 mt-0.5">{p.category}</div>
                              </div>
                              <div className="text-right">
                                <span className={`inline-block px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                                  p.stock_quantity === 0
                                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                }`}>
                                  {p.stock_quantity === 0 ? 'Out of Stock' : `${p.stock_quantity} Left`}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PRODUCT MANAGEMENT */}
              {activeTab === "products" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Create / Edit Form */}
                  <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl h-fit">
                    <div className="mb-6 flex justify-between items-center">
                      <div>
                        <h2 className="text-md font-bold text-white flex items-center gap-2">
                          {isEditingProduct ? <Edit3 className="w-4 h-4 text-blue-400" /> : <Plus className="w-4 h-4 text-blue-400" />}
                          {isEditingProduct ? "Edit Product Details" : "Add Product"}
                        </h2>
                        <p className="text-[10px] text-zinc-550 mt-0.5">
                          {isEditingProduct ? "Modify existing e-commerce item details." : "Register a brand new catalog product."}
                        </p>
                      </div>
                      {isEditingProduct && (
                        <button 
                          onClick={resetProductForm}
                          className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-850 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <form onSubmit={handleProductSubmit} className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Product Name</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Ultra Wireless Headphones"
                          value={productName}
                          onChange={(e) => setProductName(e.target.value)}
                          required
                          className="w-full h-10 px-4 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Price (USD)</label>
                          <div className="relative">
                            <DollarSign className="w-3.5 h-3.5 text-zinc-650 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input 
                              type="number" 
                              step="0.01"
                              placeholder="199.99"
                              value={productPrice}
                              onChange={(e) => setProductPrice(e.target.value)}
                              required
                              className="w-full h-10 pl-8 pr-3 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Stock Quantity</label>
                          <input 
                            type="number" 
                            placeholder="10"
                            value={productStock}
                            onChange={(e) => setProductStock(e.target.value)}
                            required
                            className="w-full h-10 px-4 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Category</label>
                        <select 
                          value={productCategory} 
                          onChange={(e) => setProductCategory(e.target.value)}
                          className="w-full h-10 px-4 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-zinc-200 focus:outline-none focus:border-blue-500"
                        >
                          {categories.length === 0 ? (
                            <option value="">No categories — create one first</option>
                          ) : (
                            categories.map((c) => (
                              <option key={c.id} value={c.name}>{c.name}</option>
                            ))
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Description</label>
                        <textarea 
                          placeholder="Write key selling points or technical features..."
                          value={productDescription}
                          onChange={(e) => setProductDescription(e.target.value)}
                          rows={3}
                          className="w-full p-4 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-blue-500 resize-none"
                        />
                      </div>

                      {/* Variant Builder UI */}
                      <div className="space-y-3 p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-850">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-bold text-zinc-450 uppercase tracking-wider">Product Options / Variants</label>
                          <span className="text-[9px] text-zinc-550">Optional</span>
                        </div>

                        {/* Existing Variants list */}
                        {productVariants.length > 0 && (
                          <div className="space-y-1.5">
                            {productVariants.map((v, idx) => (
                              <div key={idx} className="flex items-center justify-between bg-zinc-950 p-2 rounded-lg border border-zinc-800 text-[11px]">
                                <div>
                                  <span className="font-bold text-blue-400 capitalize">{v.name}: </span>
                                  <span className="text-zinc-300">{v.options.join(", ")}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setProductVariants(prev => prev.filter((_, i) => i !== idx))}
                                  className="text-[10px] text-red-400 hover:text-red-300 font-bold transition-all cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Add a New Variant form */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <input
                              type="text"
                              placeholder="Option Name (e.g. Size)"
                              value={newVariantName}
                              onChange={(e) => setNewVariantName(e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg bg-zinc-955 border border-zinc-850 text-[11px] text-white placeholder-zinc-700 focus:outline-none"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              placeholder="Values (comma separated)"
                              value={newVariantOptions}
                              onChange={(e) => setNewVariantOptions(e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg bg-zinc-955 border border-zinc-850 text-[11px] text-white placeholder-zinc-700 focus:outline-none"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (!newVariantName.trim() || !newVariantOptions.trim()) {
                              toast.error("Please provide both option name and values.");
                              return;
                            }
                            const opts = newVariantOptions.split(",").map(o => o.trim()).filter(Boolean);
                            if (opts.length === 0) {
                              toast.error("Please provide at least one option value.");
                              return;
                            }
                            setProductVariants(prev => [...prev, { name: newVariantName.trim(), options: opts }]);
                            setNewVariantName("");
                            setNewVariantOptions("");
                          }}
                          className="w-full h-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Variant Option</span>
                        </button>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Upload Image</label>
                        {imagePreview ? (
                          <div className="relative rounded-xl overflow-hidden border border-zinc-850 h-36 bg-zinc-950 flex items-center justify-center">
                            <img src={imagePreview} alt="Preview" className="h-full object-contain" />
                            <button 
                              type="button"
                              onClick={handleRemoveImage}
                              className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 hover:bg-black text-zinc-400 hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-850 hover:border-blue-500/40 rounded-xl h-36 cursor-pointer hover:bg-zinc-900/10 transition-all group">
                            <div className="flex flex-col items-center justify-center p-4 text-center">
                              <Upload className="w-6 h-6 text-zinc-650 group-hover:text-blue-400 mb-1.5" />
                              <p className="text-[10px] font-bold text-zinc-300">Choose Image file</p>
                              <p className="text-[8px] text-zinc-550 mt-0.5">PNG, JPG, JPEG (Max 5MB)</p>
                            </div>
                            <input 
                              type="file" 
                              accept="image/*"
                              onChange={handleFileChange}
                              className="hidden" 
                            />
                          </label>
                        )}
                      </div>

                      <button 
                        type="submit"
                        disabled={submittingProduct}
                        className="w-full h-10 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {submittingProduct ? (
                          <div className="w-4 h-4 border-2 border-zinc-800 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <>
                            {isEditingProduct ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                            <span>{isEditingProduct ? "Save Details" : "Create Product"}</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>

                  {/* Products Inventory Directory */}
                  <div className="lg:col-span-2 bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl flex flex-col">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                      <div>
                        <h2 className="text-md font-bold text-white flex items-center gap-2">
                          <Package className="w-4 h-4 text-blue-400" />
                          Inventory Directory
                        </h2>
                        <p className="text-[10px] text-zinc-500 mt-0.5">List, duplicate, edit status, or delete catalog products.</p>
                      </div>

                      <div className="flex gap-2 w-full sm:w-auto max-w-sm">
                        <div className="relative flex-1">
                          <Search className="w-3.5 h-3.5 text-zinc-650 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input 
                            type="text" 
                            placeholder="Search catalog..."
                            value={productSearchQuery}
                            onChange={(e) => setProductSearchQuery(e.target.value)}
                            className="w-full h-9 pl-9 pr-3 rounded-lg bg-zinc-950 border border-zinc-850 text-[10px] text-white placeholder-zinc-700 focus:outline-none"
                          />
                        </div>

                        <select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value)}
                          className="h-9 px-2.5 rounded-lg bg-zinc-950 border border-zinc-850 text-[10px] text-zinc-400 focus:outline-none"
                        >
                          <option value="All">All Categories</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Table Container */}
                    <div className="overflow-x-auto border border-zinc-850 rounded-xl bg-zinc-950/25">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-zinc-850 bg-zinc-900/40 text-zinc-400 font-bold">
                            <th className="p-4">Item Details</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Stock</th>
                            <th className="p-4">Price</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {loadingProducts ? (
                            <tr>
                              <td colSpan={5} className="p-8 text-center text-zinc-550">
                                Loading products directory...
                              </td>
                            </tr>
                          ) : filteredProducts.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="p-8 text-center text-zinc-550">
                                No products found matching your search.
                              </td>
                            </tr>
                          ) : (
                            filteredProducts.map((p) => (
                              <tr key={p.id} className="border-b border-zinc-900/40 hover:bg-zinc-900/10 transition-colors">
                                <td className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-850 flex items-center justify-center overflow-hidden shrink-0">
                                      {p.image_url ? (
                                        <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                                      ) : (
                                        <Package className="w-4 h-4 text-zinc-700" />
                                      )}
                                    </div>
                                    <div className="flex flex-col overflow-hidden">
                                      <span className="text-zinc-200 font-bold truncate max-w-[150px]">{p.name}</span>
                                      <span className={`inline-block w-fit text-[8px] font-black uppercase mt-1 px-1.5 py-0.25 rounded ${
                                        p.status === 'archived' 
                                          ? 'bg-zinc-850 text-zinc-500 border border-zinc-800' 
                                          : 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                                      }`}>
                                        {p.status || 'active'}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4 text-zinc-400 font-semibold">{p.category}</td>
                                <td className="p-4">
                                  <div className="flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                      (p.stock_quantity ?? 0) === 0 ? 'bg-red-500' :
                                      (p.stock_quantity ?? 0) < 15 ? 'bg-amber-500 animate-pulse' : 'bg-green-500'
                                    }`}></span>
                                    <span className="font-bold text-zinc-300">{p.stock_quantity ?? 0} units</span>
                                  </div>
                                </td>
                                <td className="p-4 font-black text-zinc-200">${p.price.toFixed(2)}</td>
                                <td className="p-4 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <button 
                                      onClick={() => handleEditClick(p)}
                                      className="p-1.5 rounded-lg border border-zinc-900 hover:border-zinc-800 bg-zinc-950/60 text-zinc-500 hover:text-white cursor-pointer"
                                      title="Edit Product"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleDuplicateProduct(p.id, p.name)}
                                      className="p-1.5 rounded-lg border border-zinc-900 hover:border-zinc-800 bg-zinc-950/60 text-zinc-500 hover:text-white cursor-pointer"
                                      title="Duplicate Product"
                                    >
                                      <Copy className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleArchiveProduct(p.id, p.name, p.status || 'active')}
                                      className="p-1.5 rounded-lg border border-zinc-900 hover:border-zinc-800 bg-zinc-950/60 text-zinc-500 hover:text-white cursor-pointer"
                                      title={p.status === 'archived' ? 'Activate Product' : 'Archive Product'}
                                    >
                                      <Archive className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteProduct(p.id, p.name)}
                                      className="p-1.5 rounded-lg border border-zinc-900 hover:border-red-900/35 bg-zinc-950/60 text-zinc-500 hover:text-red-400 cursor-pointer"
                                      title="Delete Product"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: CATEGORY MANAGEMENT */}
              {activeTab === "categories" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Create Category form */}
                  <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl h-fit">
                    <h2 className="text-md font-bold text-white mb-1.5">Add Category</h2>
                    <p className="text-[10px] text-zinc-500 mb-6">Group inventory items under distinct category names.</p>
                    
                    <form onSubmit={handleCategorySubmit} className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Category Name</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Smart Home Tools"
                          value={catName}
                          onChange={(e) => setCatName(e.target.value)}
                          required
                          className="w-full h-10 px-4 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Description</label>
                        <textarea 
                          placeholder="Write a brief category purpose..."
                          value={catDesc}
                          onChange={(e) => setCatDesc(e.target.value)}
                          rows={4}
                          className="w-full p-4 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-blue-500 resize-none"
                        />
                      </div>

                      <button 
                        type="submit"
                        disabled={submittingCategory}
                        className="w-full h-10 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        {submittingCategory ? (
                          <div className="w-4 h-4 border-2 border-zinc-800 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>Create Category</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>

                  {/* Categories List */}
                  <div className="lg:col-span-2 bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl">
                    <h2 className="text-md font-bold text-white mb-1.5">Categories Directory</h2>
                    <p className="text-[10px] text-zinc-500 mb-6">Review system taxonomies.</p>

                    <div className="overflow-x-auto border border-zinc-850 rounded-xl bg-zinc-950/25">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-zinc-850 bg-zinc-900/40 text-zinc-400 font-bold">
                            <th className="p-4">Name</th>
                            <th className="p-4">Description</th>
                            <th className="p-4 text-right">Delete</th>
                          </tr>
                        </thead>
                        <tbody>
                          {loadingCategories ? (
                            <tr>
                              <td colSpan={3} className="p-8 text-center text-zinc-550">
                                Loading categories...
                              </td>
                            </tr>
                          ) : categories.length === 0 ? (
                            <tr>
                              <td colSpan={3} className="p-8 text-center text-zinc-550">
                                No categories registered yet.
                              </td>
                            </tr>
                          ) : (
                            categories.map((c) => (
                              <tr key={c.id} className="border-b border-zinc-900/40 hover:bg-zinc-900/10 transition-colors">
                                <td className="p-4 font-bold text-zinc-200">{c.name}</td>
                                <td className="p-4 text-zinc-400">{c.description || 'No description provided.'}</td>
                                <td className="p-4 text-right">
                                  <button 
                                    onClick={() => handleDeleteCategory(c.id, c.name)}
                                    className="p-1.5 rounded-lg border border-zinc-900 hover:border-red-900/35 bg-zinc-950/60 text-zinc-500 hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: ORDER MANAGEMENT */}
              {activeTab === "orders" && (
                <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl">
                  <h2 className="text-md font-bold text-white mb-1.5">Order Management Logs</h2>
                  <p className="text-[10px] text-zinc-500 mb-6">Process customer checkouts, invoices, and shipping details.</p>

                  <div className="overflow-x-auto border border-zinc-850 rounded-xl bg-zinc-950/25">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-850 bg-zinc-900/40 text-zinc-400 font-bold">
                          <th className="p-4">Order ID</th>
                          <th className="p-4">Customer</th>
                          <th className="p-4">Total Amount</th>
                          <th className="p-4">Method</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loadingOrders ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-zinc-550">
                              Loading orders data...
                            </td>
                          </tr>
                        ) : orders.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-zinc-550">
                              No orders found.
                            </td>
                          </tr>
                        ) : (
                          orders.map((o) => (
                            <tr key={o.id} className="border-b border-zinc-900/40 hover:bg-zinc-900/10 transition-colors">
                              <td className="p-4 font-mono font-bold text-blue-400">{o.id.substring(0, 8)}...</td>
                              <td className="p-4 text-zinc-350">{o.customer_email}</td>
                              <td className="p-4 font-bold text-zinc-200">${o.total_amount.toFixed(2)}</td>
                              <td className="p-4 text-zinc-500">{o.payment_method}</td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                  o.status === 'completed' ? 'bg-green-500/10 border border-green-500/20 text-green-400' :
                                  o.status === 'pending' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' :
                                  'bg-rose-500/10 border border-rose-500/20 text-rose-400'
                                }`}>
                                  {o.status}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <button 
                                  onClick={() => setSelectedOrder(o)}
                                  className="h-7 px-3 rounded-lg border border-zinc-800 bg-zinc-950 text-[10px] font-bold text-zinc-400 hover:text-white cursor-pointer"
                                >
                                  Open Details
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 5: CUSTOMER DIRECTORY */}
              {activeTab === "customers" && (
                <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl flex flex-col">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-md font-bold text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-400" />
                        Customer Registry
                      </h2>
                      <p className="text-[10px] text-zinc-500 mt-0.5">Filter and review registered profiles.</p>
                    </div>
                    <div className="relative max-w-xs w-full">
                      <Search className="w-3.5 h-3.5 text-zinc-650 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input 
                        type="text"
                        placeholder="Search email or ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-9 pl-9 pr-4 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-zinc-850 rounded-xl bg-zinc-950/25">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-850 bg-zinc-900/40 text-zinc-400 font-bold">
                          <th className="p-4">Email</th>
                          <th className="p-4">Role</th>
                          <th className="p-4 hidden sm:table-cell">Created At</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loadingUsers ? (
                          <tr>
                            <td colSpan={4} className="p-8 text-center text-zinc-550">
                              Loading registry directory...
                            </td>
                          </tr>
                        ) : filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="p-8 text-center text-zinc-550">
                              No customer profiles discovered.
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((u) => (
                            <tr key={u.id} className="border-b border-zinc-900/40 hover:bg-zinc-900/10 transition-colors">
                              <td className="p-4 font-semibold">
                                <div className="flex flex-col">
                                  <span className="text-zinc-200">{u.email}</span>
                                  <span className="text-[9px] text-zinc-650 font-mono mt-0.5">{u.id}</span>
                                </div>
                              </td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                                  u.role === 'admin' 
                                    ? 'bg-blue-600/10 border border-blue-500/20 text-blue-400' 
                                    : 'bg-zinc-800/60 border border-zinc-800 text-zinc-400'
                                }`}>
                                  {u.role || 'user'}
                                </span>
                              </td>
                              <td className="p-4 text-zinc-500 hidden sm:table-cell">
                                {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-1">
                                  <button 
                                    onClick={() => handleAuditUser(u.email)}
                                    className="h-7 px-2.5 rounded-lg border border-zinc-800 bg-zinc-950 text-[9px] font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                                  >
                                    Audit
                                  </button>
                                  <button 
                                    onClick={() => handleDeactivateUser(u.email)}
                                    className="p-1.5 rounded-lg border border-zinc-900 hover:border-red-900/35 bg-zinc-950/60 text-zinc-500 hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 6: CUSTOMER REVIEWS */}
              {activeTab === "reviews" && (
                <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl">
                  <h2 className="text-md font-bold text-white mb-1.5">Customer Feedback & Reviews</h2>
                  <p className="text-[10px] text-zinc-500 mb-6">Review product satisfaction levels and comments.</p>

                  <div className="space-y-4">
                    {loadingReviews ? (
                      <div className="p-8 text-center text-zinc-550 text-xs">
                        Loading customer feedback...
                      </div>
                    ) : reviews.length === 0 ? (
                      <div className="p-8 text-center text-zinc-550 text-xs border border-zinc-850 rounded-xl">
                        No reviews have been written for products yet.
                      </div>
                    ) : (
                      reviews.map((r) => (
                        <div key={r.id} className="p-5 rounded-2xl bg-zinc-950/40 border border-zinc-900 hover:border-zinc-850 transition-colors space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div>
                              <span className="text-xs font-bold text-white">{r.customer_email}</span>
                              <span className="text-[9px] text-zinc-500 ml-2">on product: </span>
                              <span className="text-[10px] font-bold text-blue-400">{r.product_name}</span>
                            </div>
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star 
                                  key={star} 
                                  className={`w-3.5 h-3.5 ${
                                    star <= r.rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'
                                  }`} 
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-zinc-300 leading-relaxed italic">"{r.comment}"</p>
                          <div className="text-[9px] text-zinc-600 font-mono">
                            Logged date: {r.created_at ? new Date(r.created_at).toLocaleString() : 'N/A'}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 7: DETAILED REPORTS */}
              {activeTab === "reports" && (
                <div className="space-y-6">
                  {/* Title banner */}
                  <div className="bg-zinc-950/40 p-6 rounded-2xl border border-zinc-900 flex justify-between items-center flex-wrap gap-4">
                    <div>
                      <h2 className="text-md font-bold text-white">Sales & Financial Reporting</h2>
                      <p className="text-[10px] text-zinc-500 mt-0.5">Configure report ranges, view aggregated metrics, and download spreadsheets.</p>
                    </div>
                    
                    <button 
                      onClick={() => {
                        toast.success("Generating spreadsheet summary...");
                        addLog("info", `Exported Sales Report (${reportsPeriod.toUpperCase()}) to Excel/CSV.`);
                      }}
                      className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Export CSV Report
                    </button>
                  </div>

                  {/* Period selection */}
                  <div className="bg-zinc-900/30 border border-zinc-800/60 p-6 rounded-2xl space-y-6">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-zinc-400">Reporting Range Period:</span>
                      <div className="flex border border-zinc-850 rounded-lg bg-zinc-950 p-0.5">
                        {(["daily", "weekly", "monthly", "yearly"] as const).map((period) => (
                          <button
                            key={period}
                            onClick={() => setReportsPeriod(period)}
                            className={`h-8 px-4 rounded-md text-[10px] font-bold capitalize transition-all ${
                              reportsPeriod === period ? "bg-blue-600 text-white" : "text-zinc-500 hover:text-zinc-300"
                            }`}
                          >
                            {period} range
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                      <div className="space-y-4">
                        <div className="text-xs font-bold text-zinc-300">Sales Report Key Insights</div>
                        <div className="space-y-3">
                          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 flex justify-between">
                            <span className="text-xs text-zinc-500">Gross Sales Volume</span>
                            <span className="text-xs font-bold text-white">${analyticsSummary.totalRevenue.toFixed(2)}</span>
                          </div>
                          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 flex justify-between">
                            <span className="text-xs text-zinc-500">Gross Orders Invoiced</span>
                            <span className="text-xs font-bold text-white">{analyticsSummary.totalOrders} invoices</span>
                          </div>
                          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 flex justify-between">
                            <span className="text-xs text-zinc-500">Average Cart Amount</span>
                            <span className="text-xs font-bold text-blue-400">
                              ${analyticsSummary.totalOrders > 0 ? (analyticsSummary.totalRevenue / analyticsSummary.totalOrders).toFixed(2) : "0.00"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Chart preview */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs font-bold text-zinc-300">
                          <span>Aggregate Projection</span>
                          <button 
                            onClick={() => setChartMetric(prev => prev === "revenue" ? "orders" : "revenue")}
                            className="text-[9px] text-blue-400 hover:underline"
                          >
                            Switch to {chartMetric === "revenue" ? "Orders count" : "Revenue ($)"}
                          </button>
                        </div>
                        {renderSalesChart()}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

        </main>
      </div>

      {/* ========================================================================= */}
      {/* DETAILED ORDER DRAWERS / MODALS (Admin Only)                              */}
      {/* ========================================================================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl bg-zinc-950 border border-zinc-850 p-6 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl pointer-events-none"></div>

            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Receipt Summary</span>
                <h3 className="text-lg font-black text-white mt-1">Invoice ID: {selectedOrder.id}</h3>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Customer Info */}
            <div className="space-y-3.5 text-xs">
              <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-900 space-y-2">
                <div className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider">Customer Contact Info</div>
                <div className="flex items-center gap-2 text-zinc-300">
                  <Mail className="w-4 h-4 text-zinc-500" />
                  <span>{selectedOrder.customer_email}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-300">
                  <MapPin className="w-4 h-4 text-zinc-500 shrink-0" />
                  <span className="line-clamp-2">{selectedOrder.delivery_address}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-300">
                  <CreditCard className="w-4 h-4 text-zinc-500" />
                  <span>Method: {selectedOrder.payment_method}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <div className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider">Ordered Merchandise</div>
                <div className="border border-zinc-900 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-zinc-900/50 text-zinc-450 font-bold border-b border-zinc-900">
                        <th className="p-3">Product Name</th>
                        <th className="p-3 text-center">Qty</th>
                        <th className="p-3 text-right">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items?.map((item) => (
                        <tr key={item.id} className="border-b border-zinc-900/40 text-zinc-300">
                          <td className="p-3 font-semibold">{item.product_name}</td>
                          <td className="p-3 text-center font-mono">{item.quantity}</td>
                          <td className="p-3 text-right font-mono">${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Total Invoice status */}
              <div className="flex justify-between items-center pt-2">
                <div>
                  <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider block">Current status</span>
                  <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-bold uppercase mt-1 ${
                    selectedOrder.status === 'completed' ? 'bg-green-500/10 border border-green-500/20 text-green-400' :
                    selectedOrder.status === 'pending' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' :
                    'bg-rose-500/10 border border-rose-500/20 text-rose-400'
                  }`}>
                    {selectedOrder.status}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[9px] font-bold text-zinc-550 uppercase tracking-wider">Gross Total Invoice</span>
                  <div className="text-xl font-black text-white mt-0.5">${selectedOrder.total_amount.toFixed(2)}</div>
                </div>
              </div>
            </div>
            {/* Actions */}
            <div className="flex flex-col gap-2 pt-2 border-t border-zinc-900">
              <div className="flex gap-2.5">
                {isAdmin ? (
                  <>
                    <button 
                      onClick={() => handleUpdateOrderStatus(selectedOrder.id, "completed")}
                      disabled={selectedOrder.status === "completed"}
                      className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Mark Completed
                    </button>
                    <button 
                      onClick={() => handleUpdateOrderStatus(selectedOrder.id, "cancelled")}
                      disabled={selectedOrder.status === "cancelled"}
                      className="flex-1 h-10 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 disabled:opacity-40 text-rose-400 text-xs font-bold transition-all cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => setSelectedOrder(null)}
                    className="flex-1 h-10 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    Close Receipt
                  </button>
                )}
              </div>
              <button 
                onClick={() => handlePrintInvoice(selectedOrder)}
                className="w-full h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/15 hover:bg-indigo-500/20 text-indigo-400 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Print Professional Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}      {/* ========================================================================= */}
      {/* SHOPPING CART DRAWER (Customer Only)                                      */}
      {/* ========================================================================= */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="absolute inset-0" 
            onClick={() => setIsCartOpen(false)}
          />
          <div className="relative w-full max-w-md h-full bg-zinc-950 border-l border-zinc-900 p-6 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-350">
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-md font-bold text-white">Shopping Cart</h2>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-20 text-center text-zinc-550 flex flex-col items-center justify-center gap-3">
                  <Package className="w-8 h-8 text-zinc-700" />
                  <p className="text-xs">Your shopping bag is empty.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.productName} className="flex justify-between items-center p-3 rounded-xl bg-zinc-900/30 border border-zinc-900">
                      <div>
                        <div className="text-xs font-bold text-zinc-200">{item.productName}</div>
                        <div className="text-[10px] text-zinc-550 mt-0.5">${item.price.toFixed(2)} each</div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-850 rounded-lg p-0.5">
                          <button 
                            type="button" 
                            onClick={() => updateCartQuantity(item.productName, -1)}
                            className="w-5 h-5 flex items-center justify-center text-zinc-400 hover:text-white rounded"
                          >
                            -
                          </button>
                          <span className="text-[10px] font-bold text-zinc-200 min-w-4 text-center">{item.quantity}</span>
                          <button 
                            type="button" 
                            onClick={() => updateCartQuantity(item.productName, 1)}
                            className="w-5 h-5 flex items-center justify-center text-zinc-400 hover:text-white rounded"
                          >
                            +
                          </button>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.productName)}
                          className="text-[10px] font-bold text-rose-450 hover:text-rose-400 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <form onSubmit={handleCheckout} className="border-t border-zinc-900 pt-6 space-y-4">
                <div>
                  <label className="block text-[9px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Delivery Address</label>
                  <textarea 
                    placeholder="Enter your shipping address details..."
                    value={checkoutAddress}
                    onChange={(e) => setCheckoutAddress(e.target.value)}
                    required
                    rows={2}
                    className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Payment Method</label>
                  <select 
                    value={checkoutPaymentMethod} 
                    onChange={(e) => setCheckoutPaymentMethod(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Credit Card">Credit Card</option>
                    <option value="PayPal">PayPal</option>
                    <option value="Chapa">Chapa Transfer</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                  </select>
                </div>
                {/* Promo Code Input */}
                <div className="space-y-2">
                  <label className="block text-[9px] font-bold text-zinc-450 uppercase tracking-wider">Promo Code</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. WELCOME10, SUMMER20"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      className="flex-1 h-9 px-3 rounded-lg bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-indigo-500"
                    />
                    <button 
                      type="button"
                      onClick={handleApplyPromo}
                      className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-zinc-350 hover:text-white cursor-pointer transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {appliedPromo && (
                    <div className="flex justify-between items-center text-[10px] text-emerald-400 font-bold bg-emerald-500/5 border border-emerald-500/10 p-2 rounded-lg">
                      <span>Promo Applied: {appliedPromo.code} ({appliedPromo.percent}% Off)</span>
                      <button 
                        type="button" 
                        onClick={() => setAppliedPromo(null)}
                        className="text-rose-400 hover:text-rose-350 font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 border-t border-zinc-900 pt-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-550">Cart Subtotal:</span>
                    <span className="font-bold text-zinc-350">
                      ${cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}
                    </span>
                  </div>
                  {appliedPromo && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-550">Applied Discount:</span>
                      <span className="font-bold text-emerald-400">
                        -${(cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * (appliedPromo.percent / 100)).toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-xs pt-1.5 border-t border-zinc-900/60">
                    <span className="font-bold text-zinc-400">Total Bill Amount:</span>
                    <span className="text-base font-black text-white">
                      ${(
                        cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 
                        (appliedPromo ? (1 - appliedPromo.percent / 100) : 1)
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>
                <button 
                  type="submit"
                  disabled={isCheckingOut}
                  className="w-full h-10 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isCheckingOut ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Confirm Order & Checkout</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
      {/* ========================================================================= */}
      {/* PRODUCT DETAIL OVERLAY MODAL (Customer Only)                              */}
      {/* ========================================================================= */}
      {isProductDetailOpen && activeProductDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-250">
          <div 
            className="absolute inset-0" 
            onClick={() => setIsProductDetailOpen(false)}
          />
          <div className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-850 rounded-3xl p-6 md:p-8 shadow-2xl animate-in zoom-in-95 duration-250 flex flex-col max-h-[90vh] overflow-y-auto space-y-6">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start">
              <div>
                <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-bold text-indigo-400 uppercase">
                  {activeProductDetail.category || "General"}
                </span>
                <h2 className="text-xl font-black text-white mt-1">{activeProductDetail.name}</h2>
              </div>
              <button 
                onClick={() => setIsProductDetailOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Product Body: Two-Column Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left Column: Image & Quick Order */}
              <div className="space-y-4">
                <div className="h-64 rounded-2xl bg-zinc-900 border border-zinc-855 overflow-hidden flex items-center justify-center relative">
                  {activeProductDetail.image_url ? (
                    <img 
                      src={activeProductDetail.image_url} 
                      alt={activeProductDetail.name} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="w-12 h-12 text-zinc-700" />
                  )}
                </div>

                {/* Direct Social Ordering Buttons */}
                <div className="bg-zinc-900/30 border border-zinc-850 p-4 rounded-2xl space-y-2.5">
                  <h4 className="text-[10px] font-bold text-zinc-450 uppercase tracking-wider">Quick Order via Social Chat</h4>
                  <p className="text-[10px] text-zinc-550">Skip add-to-cart checkout and order directly from the owner:</p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <a 
                      href={(() => {
                        let nameWithVariants = activeProductDetail.name;
                        if (selectedOptions && Object.keys(selectedOptions).length > 0) {
                          const optsStr = Object.entries(selectedOptions).map(([k, v]) => `${k}: ${v}`).join(", ");
                          nameWithVariants = `${activeProductDetail.name} (${optsStr})`;
                        }
                        const text = `Hi, I'm interested in purchasing the product "${nameWithVariants}" for $${activeProductDetail.price.toFixed(2)}.`;
                        return `https://wa.me/+251912345678?text=${encodeURIComponent(text)}`;
                      })()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/15 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Order</span>
                    </a>
                    <a 
                      href={(() => {
                        let nameWithVariants = activeProductDetail.name;
                        if (selectedOptions && Object.keys(selectedOptions).length > 0) {
                          const optsStr = Object.entries(selectedOptions).map(([k, v]) => `${k}: ${v}`).join(", ");
                          nameWithVariants = `${activeProductDetail.name} (${optsStr})`;
                        }
                        const text = `Hi, I'm interested in purchasing the product "${nameWithVariants}" for $${activeProductDetail.price.toFixed(2)}.`;
                        return `https://t.me/liyas_store?text=${encodeURIComponent(text)}`;
                      })()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 rounded-xl bg-sky-500/10 border border-sky-500/15 hover:bg-sky-500/20 text-sky-400 text-[10px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Telegram Order</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Column: Pricing, Stock, Add to Cart, Description */}
              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-black text-white">${activeProductDetail.price.toFixed(2)}</div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      (activeProductDetail.stock_quantity ?? 0) > 0 
                        ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/15'
                        : 'text-rose-400 bg-rose-500/10 border-rose-500/15'
                    }`}>
                      {(activeProductDetail.stock_quantity ?? 0) > 0 ? `${activeProductDetail.stock_quantity} In Stock` : 'Out of Stock'}
                    </span>
                  </div>

                  {(() => {
                    const parts = (activeProductDetail.description || "").split("\n\n---\n");
                    const cleanDescription = parts[0] || "No description provided.";
                    let productOptions = [] as { name: string; options: string[] }[];
                    if (parts[1]) {
                      try {
                        productOptions = JSON.parse(parts[1]);
                      } catch (e) {
                        console.error("Error parsing variants:", e);
                      }
                    }
                    return (
                      <>
                        <div>
                          <h4 className="text-[10px] font-bold text-zinc-450 uppercase tracking-wider mb-1">Product Description</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed max-h-36 overflow-y-auto">
                            {cleanDescription}
                          </p>
                        </div>

                        {productOptions && productOptions.length > 0 && (
                          <div className="space-y-3.5 border-t border-zinc-900 pt-3.5">
                            <h4 className="text-[10px] font-bold text-zinc-450 uppercase tracking-wider">Select Options</h4>
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                              {productOptions.map((v) => (
                                <div key={v.name} className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-zinc-400 capitalize">{v.name}</label>
                                  <select
                                    value={selectedOptions[v.name] || ""}
                                    onChange={(e) => setSelectedOptions(prev => ({ ...prev, [v.name]: e.target.value }))}
                                    className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                  >
                                    {v.options.map((opt) => (
                                      <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                  </select>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>

                <div className="pt-4 border-t border-zinc-900">
                  <button 
                    onClick={() => {
                      addToCart(activeProductDetail, selectedOptions);
                      setIsProductDetailOpen(false);
                    }}
                    disabled={(activeProductDetail.stock_quantity ?? 0) === 0}
                    className="w-full h-11 bg-indigo-500 hover:bg-indigo-600 disabled:bg-zinc-855 disabled:text-zinc-650 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{(activeProductDetail.stock_quantity ?? 0) > 0 ? "Add to Shopping Cart" : "Sold Out"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Product Reviews */}
            <div className="border-t border-zinc-900 pt-5">
              <h3 className="text-xs font-bold text-white mb-3">Customer Reviews & Ratings</h3>
              <div className="space-y-3">
                {reviews.filter(r => r.product_id === activeProductDetail.id || r.product_name === activeProductDetail.name).length === 0 ? (
                  <div className="text-xs text-zinc-550 py-4 text-center bg-zinc-950/20 rounded-xl border border-zinc-900">
                    No reviews submitted yet for this product. Be the first to share your experience!
                  </div>
                ) : (
                  reviews
                    .filter(r => r.product_id === activeProductDetail.id || r.product_name === activeProductDetail.name)
                    .map((r) => (
                      <div key={r.id} className="p-3.5 rounded-xl bg-zinc-950/40 border border-zinc-900/60">
                        <div className="flex justify-between items-center mb-1">
                          <div className="text-[11px] font-bold text-zinc-350">{r.customer_email}</div>
                          <div className="flex text-amber-400 text-xs">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span key={i}>{i < r.rating ? "★" : "☆"}</span>
                            ))}
                          </div>
                        </div>
                        <p className="text-[11px] text-zinc-500 italic mt-1 font-medium">"{r.comment}"</p>
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Related Products Carousel */}
            <div className="border-t border-zinc-900 pt-5">
              <h3 className="text-xs font-bold text-white mb-3">Related Products You May Like</h3>
              <div className="grid grid-cols-3 gap-3">
                {products
                  .filter(p => p.category === activeProductDetail.category && p.id !== activeProductDetail.id && p.status !== 'archived')
                  .slice(0, 3)
                  .map((p) => (
                    <div 
                      key={p.id}
                      onClick={() => setActiveProductDetail(p)}
                      className="cursor-pointer group p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-850 hover:border-indigo-500/20 transition-all flex flex-col justify-between"
                    >
                      <div className="h-20 rounded-lg bg-zinc-950 overflow-hidden flex items-center justify-center mb-2">
                        {p.image_url ? (
                          <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        ) : (
                          <Package className="w-6 h-6 text-zinc-700" />
                        )}
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-zinc-300 line-clamp-1 group-hover:text-white">{p.name}</div>
                        <div className="text-[10px] font-black text-indigo-400 mt-1">${p.price.toFixed(2)}</div>
                      </div>
                    </div>
                  ))}
                {products.filter(p => p.category === activeProductDetail.category && p.id !== activeProductDetail.id && p.status !== 'archived').length === 0 && (
                  <div className="col-span-3 text-[10px] text-zinc-550 text-center py-4 bg-zinc-950/20 rounded-xl border border-zinc-900">
                    No related items discovered in this category.
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUBMIT PRODUCT REVIEW OVERLAY (Customer Only)                            */}
      {/* ========================================================================= */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="absolute inset-0" 
            onClick={() => setIsReviewModalOpen(false)}
          />
          <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-900 rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-bold text-white text-sm">Write a Product Review</h3>
                <p className="text-[10px] text-zinc-550 mt-0.5">Product: {reviewProductName}</p>
              </div>
              <button 
                onClick={() => setIsReviewModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-zinc-450 uppercase tracking-wider mb-Star-1.5">Rating (1 to 5 Stars)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star className={`w-5 h-5 ${star <= reviewRating ? "text-amber-400 fill-amber-400" : "text-zinc-700"}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-zinc-450 uppercase tracking-wider mb-1.5">Review Feedback</label>
                <textarea 
                  placeholder="Share your experience using this product..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  required
                  rows={4}
                  className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <button 
                type="submit"
                disabled={submittingReview}
                className="w-full h-10 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {submittingReview ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span>Submit Review</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MOBILE MENU SLIDE-OUT DRAWER                                             */}
      {/* ========================================================================= */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex animate-in fade-in duration-200">
          {/* Overlay backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={() => setMobileMenuOpen(false)}
          />
          {/* Drawer Content */}
          <div className="relative w-64 h-full bg-zinc-950 border-r border-zinc-900 flex flex-col justify-between p-6 animate-in slide-in-from-left duration-250 z-20">
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-650">
                    {isAdmin ? <Shield className="w-4 h-4 text-white" /> : <ShoppingBag className="w-4 h-4 text-white" />}
                  </div>
                  <span className="font-extrabold tracking-tight text-md text-white">
                    {isAdmin ? "Liya's Admin" : "Liya's Store"}
                  </span>
                </div>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isAdmin ? (
                <nav className="space-y-1.5">
                  {[
                    { id: "dashboard", label: "📊 Dashboard", icon: LayoutDashboard },
                    { id: "products", label: "📦 Products", icon: Package },
                    { id: "categories", label: "🗂️ Categories", icon: FolderTree },
                    { id: "orders", label: "🛒 Orders", icon: ShoppingCart },
                    { id: "customers", label: "👥 Customers", icon: Users },
                    { id: "reviews", label: "⭐ Reviews", icon: Star },
                    { id: "reports", label: "📈 Reports", icon: BarChart3 }
                  ].map((tab) => {
                    const IconComponent = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id as any);
                          setMobileMenuOpen(false);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`w-full h-10 px-3.5 rounded-xl text-left text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                          isActive 
                            ? "bg-blue-600/10 border border-blue-500/30 text-blue-400 shadow-[0_0_15px_rgba(37,99,235,0.05)]" 
                            : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border border-transparent"
                        }`}
                      >
                        <IconComponent className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-zinc-500"}`} />
                        <span>{tab.label.split(" ").slice(1).join(" ")}</span>
                      </button>
                    );
                  })}
                </nav>
              ) : (
                <nav className="space-y-1.5">
                  {[
                    { id: "shop", label: "🛍️ Shop Catalog", icon: Package },
                    { id: "orders", label: "📦 My Orders", icon: ShoppingCart }
                  ].map((tab) => {
                    const IconComponent = tab.icon;
                    const isActive = activeUserTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveUserTab(tab.id as any);
                          setMobileMenuOpen(false);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`w-full h-10 px-3.5 rounded-xl text-left text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                          isActive 
                            ? "bg-blue-600/10 border border-blue-500/20 text-blue-400 shadow-[0_0_15px_rgba(37,99,235,0.05)]" 
                            : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border border-transparent"
                        }`}
                      >
                        <IconComponent className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-zinc-500"}`} />
                        <span>{tab.label.split(" ").slice(1).join(" ")}</span>
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>

            <div className="space-y-4">
              {!isAdmin && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsCartOpen(true);
                  }}
                  className="w-full h-10 px-3.5 rounded-xl border border-zinc-800 bg-zinc-900/30 text-xs font-bold text-zinc-350 hover:text-white flex items-center justify-between transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4 text-blue-400" />
                    <span>My Cart</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-blue-600 text-[10px] text-white font-black">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                </button>
              )}

              <div className="flex items-center gap-2 p-2 rounded-xl bg-zinc-900/30 border border-zinc-900">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center font-bold text-blue-400 text-xs">
                  {user?.email?.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <div className="text-[10px] font-bold text-zinc-300 truncate">{user?.email}</div>
                  <div className="text-[8px] text-zinc-550 uppercase font-semibold tracking-wider">
                    {isAdmin ? "Administrator" : "Client Member"}
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full h-9 flex items-center justify-center gap-2 rounded-xl border border-zinc-900 bg-zinc-950 text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
