'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { signOut } from '@/lib/auth-actions';
import {
  getAllProducts,
  searchProducts,
  createOrder,
  getConsumerOrders,
  DealerProduct,
  CartItem,
  ConsumerOrder,
} from '@/lib/consumer-actions';

type Tab = 'marketplace' | 'cart' | 'orders';

export default function ConsumerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('marketplace');

  // Marketplace States
  const [products, setProducts] = useState<DealerProduct[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<DealerProduct[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Cart States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartTotal, setCartTotal] = useState(0);

  // Checkout States
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState('');
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  // Orders States
  const [orders, setOrders] = useState<ConsumerOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setLoading(false);
        loadInitialData(currentUser.uid);
      } else {
        router.push('/auth/login?role=consumer');
      }
    });

    return () => unsubscribe();
  }, [router]);

  const loadInitialData = async (consumerId: string) => {
    await loadProducts();
    await loadOrders(consumerId);
    // Load cart from localStorage
    const savedCart = localStorage.getItem('consumerCart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  };

  const loadProducts = async () => {
    setLoadingProducts(true);
    const result = await getAllProducts();
    if (result.success) {
      setProducts(result.products || []);
      setFilteredProducts(result.products || []);
    }
    setLoadingProducts(false);
  };

  const loadOrders = async (consumerId: string) => {
    setLoadingOrders(true);
    const result = await getConsumerOrders(consumerId);
    if (result.success) {
      setOrders(result.orders || []);
    }
    setLoadingOrders(false);
  };

  const handleSignOut = async () => {
    const result = await signOut();
    if (result.success) {
      router.push('/');
    }
  };

  const handleSearch = async (term: string) => {
    setSearchTerm(term);
    if (term.trim() === '') {
      setFilteredProducts(products);
    } else {
      const result = await searchProducts(term);
      if (result.success) {
        setFilteredProducts(result.products || []);
      }
    }
  };

  const handleAddToCart = (product: DealerProduct) => {
    const existingItem = cart.find((item) => item.productId === product.productId);

    let updatedCart: CartItem[];
    if (existingItem) {
      // Increase quantity
      updatedCart = cart.map((item) =>
        item.productId === product.productId
          ? {
              ...item,
              quantity: item.quantity + 1,
              totalPrice: (item.quantity + 1) * item.pricePerKg,
            }
          : item
      );
    } else {
      // Add new item
      updatedCart = [
        ...cart,
        {
          productId: product.productId,
          dealerId: product.dealerId,
          cropName: product.cropName,
          pricePerKg: product.pricePerKg,
          quantity: 1,
          totalPrice: product.pricePerKg,
        },
      ];
    }

    setCart(updatedCart);
    localStorage.setItem('consumerCart', JSON.stringify(updatedCart));
    calculateCartTotal(updatedCart);
  };

  const handleRemoveFromCart = (productId: string) => {
    const updatedCart = cart.filter((item) => item.productId !== productId);
    setCart(updatedCart);
    localStorage.setItem('consumerCart', JSON.stringify(updatedCart));
    calculateCartTotal(updatedCart);
  };

  const handleUpdateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }

    const updatedCart = cart.map((item) =>
      item.productId === productId
        ? {
            ...item,
            quantity: newQuantity,
            totalPrice: newQuantity * item.pricePerKg,
          }
        : item
    );

    setCart(updatedCart);
    localStorage.setItem('consumerCart', JSON.stringify(updatedCart));
    calculateCartTotal(updatedCart);
  };

  const calculateCartTotal = (cartItems: CartItem[]) => {
    const total = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
    setCartTotal(total);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setCheckoutMessage('Cart is empty');
      return;
    }

    setIsCheckingOut(true);
    setCheckoutMessage('');
    setCheckoutSuccess(false);

    const result = await createOrder({
      consumerId: user!.uid,
      consumerEmail: user!.email || '',
      items: cart,
    });

    if (result.success) {
      setCheckoutSuccess(true);
      setCheckoutMessage(`✅ Order placed successfully! Order ID: ${result.orderId}`);
      setCart([]);
      localStorage.removeItem('consumerCart');
      setCartTotal(0);
      await loadOrders(user!.uid);
      setTimeout(() => setActiveTab('orders'), 2000);
    } else {
      setCheckoutMessage(`❌ Error: ${result.error}`);
    }

    setIsCheckingOut(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">🛒 Consumer Marketplace</h1>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Sign Out
          </button>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Welcome, {user?.email}</h2>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-8">
          <button
            onClick={() => setActiveTab('marketplace')}
            className={`py-4 px-2 border-b-2 font-medium text-sm ${
              activeTab === 'marketplace'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            🏪 Marketplace
          </button>
          <button
            onClick={() => setActiveTab('cart')}
            className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center gap-2 ${
              activeTab === 'cart'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            🛒 Shopping Cart
            {cart.length > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                {cart.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-4 px-2 border-b-2 font-medium text-sm ${
              activeTab === 'orders'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📋 My Orders
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Marketplace Tab */}
        {activeTab === 'marketplace' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">🏪 Product Marketplace</h2>

            {/* Search Bar */}
            <div className="mb-8">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search by crop name (e.g., Rice, Wheat, Tomato)..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Products Grid */}
            {loadingProducts ? (
              <p className="text-gray-600">Loading products...</p>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                <p className="text-yellow-900">
                  {searchTerm ? 'No products found matching your search.' : 'No products available right now.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product.productId} className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
                    <div className="bg-gradient-to-r from-green-100 to-blue-100 p-4">
                      <h3 className="text-xl font-bold text-gray-900">{product.cropName}</h3>
                    </div>

                    <div className="p-4">
                      <div className="mb-4 space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Price per kg:</span>
                          <span className="text-lg font-semibold text-green-600">₹{product.pricePerKg}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Available Stock:</span>
                          <span className="font-semibold text-gray-900">{product.quantityKg} kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">In Stock:</span>
                          <span className={`font-semibold ${product.stockAvailable > 10 ? 'text-green-600' : 'text-orange-600'}`}>
                            {product.stockAvailable} kg available
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stockAvailable === 0}
                        className={`w-full py-2 rounded font-medium transition ${
                          product.stockAvailable > 0
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {product.stockAvailable > 0 ? '➕ Add to Cart' : 'Out of Stock'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Shopping Cart Tab */}
        {activeTab === 'cart' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">🛒 Shopping Cart</h2>

            {checkoutMessage && (
              <div
                className={`mb-6 p-4 rounded-lg ${
                  checkoutSuccess
                    ? 'bg-green-50 text-green-800 border border-green-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {checkoutMessage}
              </div>
            )}

            {cart.length === 0 ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                <p className="text-blue-900 mb-4">Your cart is empty</p>
                <button
                  onClick={() => setActiveTab('marketplace')}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cart Items */}
                <div className="lg:col-span-2">
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item.productId} className="bg-white rounded-lg shadow p-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                          <div>
                            <p className="text-sm text-gray-600">Product</p>
                            <p className="font-semibold text-gray-900">{item.cropName}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Price per kg</p>
                            <p className="font-semibold text-gray-900">₹{item.pricePerKg}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Quantity (kg)</p>
                            <div className="flex gap-2 items-center mt-1">
                              <button
                                onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                                className="w-6 h-6 bg-gray-200 rounded hover:bg-gray-300"
                              >
                                −
                              </button>
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleUpdateQuantity(item.productId, parseInt(e.target.value) || 0)}
                                className="w-12 text-center border border-gray-300 rounded py-1"
                              />
                              <button
                                onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                                className="w-6 h-6 bg-gray-200 rounded hover:bg-gray-300"
                              >
                                +
                              </button>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Subtotal</p>
                            <p className="font-semibold text-green-600">₹{item.totalPrice}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveFromCart(item.productId)}
                          className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cart Summary & Checkout */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-lg shadow p-6 sticky top-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>

                    <div className="mb-6 space-y-3 pb-6 border-b border-gray-200">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Items:</span>
                        <span className="font-medium text-gray-900">{cart.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total kg:</span>
                        <span className="font-medium text-gray-900">
                          {cart.reduce((sum, item) => sum + item.quantity, 0)} kg
                        </span>
                      </div>
                      <div className="flex justify-between text-lg font-bold pt-3">
                        <span>Total:</span>
                        <span className="text-green-600">₹{cartTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleCheckout}
                      disabled={isCheckingOut}
                      className={`w-full py-3 rounded font-semibold transition text-white ${
                        isCheckingOut
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                    >
                      {isCheckingOut ? 'Processing...' : '💳 Proceed to Checkout'}
                    </button>

                    <button
                      onClick={() => setActiveTab('marketplace')}
                      className="w-full mt-3 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50 font-medium"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">📋 My Orders</h2>

            {loadingOrders ? (
              <p className="text-gray-600">Loading orders...</p>
            ) : orders.length === 0 ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                <p className="text-blue-900 mb-4">You haven't placed any orders yet.</p>
                <button
                  onClick={() => setActiveTab('marketplace')}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.orderId} className="bg-white rounded-lg shadow p-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 pb-4 border-b border-gray-200">
                      <div>
                        <p className="text-sm text-gray-600">Order ID</p>
                        <p className="font-mono text-sm text-gray-900">{order.orderId.substring(0, 16)}...</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Order Date</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(order.orderDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Amount</p>
                        <p className="text-lg font-semibold text-green-600">₹{order.totalAmount.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <p
                          className={`font-semibold ${
                            order.status === 'confirmed'
                              ? 'text-green-600'
                              : order.status === 'delivered'
                              ? 'text-blue-600'
                              : 'text-yellow-600'
                          }`}
                        >
                          {order.status === 'pending' && '⏳ Pending'}
                          {order.status === 'confirmed' && '✅ Confirmed'}
                          {order.status === 'delivered' && '🚚 Delivered'}
                        </p>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Items:</h4>
                      <div className="space-y-2">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm text-gray-600">
                            <span>
                              {item.cropName} - {item.quantityKg} kg @ ₹{item.pricePerKg}/kg
                            </span>
                            <span className="font-medium text-gray-900">₹{item.subtotal.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
