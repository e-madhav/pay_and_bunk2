'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { signOut } from '@/lib/auth-actions';
import {
  getAllBiddings,
  buyCrop,
  getDealerPurchases,
  getDealerProducts,
  createDealerProduct,
  updateDealerProduct,
  deleteDealerProduct,
  BiddingData,
  DealerPurchase,
  DealerProduct,
} from '@/lib/dealer-actions';

type Tab = 'view-bids' | 'buy-crop' | 'sell-products';

export default function DealerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('view-bids');
  const [dealerName, setDealerName] = useState('');

  // View Bids Tab States
  const [biddings, setBiddings] = useState<BiddingData[]>([]);
  const [loadingBids, setLoadingBids] = useState(false);

  // Buy Crop Tab States
  const [selectedBid, setSelectedBid] = useState<BiddingData | null>(null);
  const [buyingPrice, setBuyingPrice] = useState('');
  const [buyingError, setBuyingError] = useState('');
  const [buyingSuccess, setBuyingSuccess] = useState('');
  const [pendingPurchases, setPendingPurchases] = useState<DealerPurchase[]>([]);
  const [confirmedPurchases, setConfirmedPurchases] = useState<DealerPurchase[]>([]);

  // Sell Products Tab States
  const [products, setProducts] = useState<DealerProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [newProduct, setNewProduct] = useState({
    purchaseId: '',
    quantityKg: '',
    pricePerKg: '',
  });
  const [productError, setProductError] = useState('');
  const [productSuccess, setProductSuccess] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setDealerName(currentUser.email?.split('@')[0] || '');
        setLoading(false);
        loadInitialData(currentUser.uid);
      } else {
        router.push('/auth/login?role=dealer');
      }
    });

    return () => unsubscribe();
  }, [router]);

  const loadInitialData = async (dealerId: string) => {
    await loadBiddings();
    await loadDealerData(dealerId);
  };

  const loadBiddings = async () => {
    setLoadingBids(true);
    const result = await getAllBiddings();
    if (result.success) {
      setBiddings(result.biddings || []);
    }
    setLoadingBids(false);
  };

  const loadDealerData = async (dealerId: string) => {
    setLoadingProducts(true);
    const purchasesResult = await getDealerPurchases(dealerId);

    if (purchasesResult.success) {
      const allPurchases = purchasesResult.purchases || [];
      // Separate pending and confirmed purchases
      setPendingPurchases(allPurchases.filter(p => p.status === 'pending'));
      setConfirmedPurchases(allPurchases.filter(p => p.status === 'confirmed'));
    }

    const productsResult = await getDealerProducts(dealerId);
    if (productsResult.success) {
      setProducts(productsResult.products || []);
    }
    setLoadingProducts(false);
  };

  const handleSignOut = async () => {
    const result = await signOut();
    if (result.success) {
      router.push('/');
    }
  };

  const handleBuyCrop = async () => {
    if (!selectedBid || !buyingPrice) {
      setBuyingError('Please select a bid and enter a buying price');
      return;
    }

    const price = parseFloat(buyingPrice);
    if (isNaN(price)) {
      setBuyingError('Invalid price');
      return;
    }

    setBuyingError('');
    setBuyingSuccess('');

    const result = await buyCrop({
      dealerId: user!.uid,
      dealerName: dealerName,
      bidId: selectedBid.bidId,
      farmerUid: selectedBid.uid,
      farmerName: selectedBid.farmerName,
      cropName: selectedBid.cropName,
      quantityKg: selectedBid.quantityKg,
      priceRangeMin: selectedBid.priceRangeMin,
      priceRangeMax: selectedBid.priceRangeMax,
      buyingPrice: price,
    });

    if (result.success) {
      setBuyingSuccess(`Successfully purchased ${selectedBid.cropName} for ₹${price}/kg`);
      setSelectedBid(null);
      setBuyingPrice('');
      await loadDealerData(user!.uid);
      setTimeout(() => setBuyingSuccess(''), 3000);
    } else {
      setBuyingError(result.error || 'Failed to buy crop');
    }
  };

  const handleCreateProduct = async () => {
    if (!newProduct.purchaseId || !newProduct.quantityKg || !newProduct.pricePerKg) {
      setProductError('Please fill all fields');
      return;
    }

    const purchase = confirmedPurchases.find((p) => p.purchaseId === newProduct.purchaseId);
    if (!purchase) {
      setProductError('Purchase not found');
      return;
    }

    const quantity = parseFloat(newProduct.quantityKg);
    const price = parseFloat(newProduct.pricePerKg);

    if (isNaN(quantity) || isNaN(price)) {
      setProductError('Invalid quantity or price');
      return;
    }

    setProductError('');
    setProductSuccess('');

    const result = await createDealerProduct({
      dealerId: user!.uid,
      purchaseId: newProduct.purchaseId,
      cropName: purchase.cropName,
      boughtQuantityKg: purchase.quantityKg,
      quantityKg: quantity,
      pricePerKg: price,
    });

    if (result.success) {
      setProductSuccess(`Product created successfully!`);
      setNewProduct({ purchaseId: '', quantityKg: '', pricePerKg: '' });
      await loadDealerData(user!.uid);
      setTimeout(() => setProductSuccess(''), 3000);
    } else {
      setProductError(result.error || 'Failed to create product');
    }
  };

  const handleUpdateProduct = async (
    productId: string,
    updates: { quantityKg?: number; pricePerKg?: number; stockAvailable?: number }
  ) => {
    const result = await updateDealerProduct(productId, updates);
    if (result.success) {
      await loadDealerData(user!.uid);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const result = await deleteDealerProduct(productId);
    if (result.success) {
      await loadDealerData(user!.uid);
    }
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
          <h1 className="text-2xl font-bold text-blue-600">Dealer Dashboard</h1>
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
          <h2 className="text-lg font-semibold text-gray-900">Welcome, {dealerName}</h2>
          <p className="text-sm text-gray-600">{user?.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-8">
          <button
            onClick={() => setActiveTab('view-bids')}
            className={`py-4 px-2 border-b-2 font-medium text-sm ${
              activeTab === 'view-bids'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            👨‍🌾 View Farmer Biddings
          </button>
          <button
            onClick={() => setActiveTab('buy-crop')}
            className={`py-4 px-2 border-b-2 font-medium text-sm ${
              activeTab === 'buy-crop'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            💰 Buy Crop
          </button>
          <button
            onClick={() => setActiveTab('sell-products')}
            className={`py-4 px-2 border-b-2 font-medium text-sm ${
              activeTab === 'sell-products'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            🛒 Sell to Consumers
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* View Farmer Biddings Tab */}
        {activeTab === 'view-bids' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Farmer Biddings</h2>
            {loadingBids ? (
              <p className="text-gray-600">Loading biddings...</p>
            ) : biddings.length === 0 ? (
              <p className="text-gray-600">No biddings available</p>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {biddings.map((bid) => (
                  <div key={bid.bidId} className="bg-white rounded-lg shadow p-6">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Farmer Name</p>
                        <p className="text-lg font-semibold text-gray-900">{bid.farmerName || 'Unknown'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Crop</p>
                        <p className="text-lg font-semibold text-gray-900">{bid.cropName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Quantity</p>
                        <p className="text-lg font-semibold text-gray-900">{bid.quantityKg} kg</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Price Range</p>
                        <p className="text-lg font-semibold text-gray-900">
                          ₹{bid.priceRangeMin} - ₹{bid.priceRangeMax}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Location</p>
                        <p className="text-lg font-semibold text-gray-900">{bid.pinCode}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedBid(bid);
                        setActiveTab('buy-crop');
                      }}
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Buy This Crop
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Buy Crop Tab */}
        {activeTab === 'buy-crop' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Buy Crop</h2>

            {selectedBid ? (
              <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {selectedBid.cropName} from {selectedBid.farmerName}
                  </h3>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded">
                      <p className="text-sm text-gray-600">Quantity Available</p>
                      <p className="text-2xl font-semibold text-gray-900">{selectedBid.quantityKg} kg</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded">
                      <p className="text-sm text-gray-600">Price Range</p>
                      <p className="text-2xl font-semibold text-gray-900">
                        ₹{selectedBid.priceRangeMin} - ₹{selectedBid.priceRangeMax}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Buying Price per kg (₹)
                    </label>
                    <input
                      type="number"
                      value={buyingPrice}
                      onChange={(e) => setBuyingPrice(e.target.value)}
                      placeholder={`between ${selectedBid.priceRangeMin} and ${selectedBid.priceRangeMax}`}
                      min={selectedBid.priceRangeMin}
                      max={selectedBid.priceRangeMax}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {buyingError && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
                      {buyingError}
                    </div>
                  )}

                  {buyingSuccess && (
                    <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
                      ✅ {buyingSuccess}
                      <p className="text-sm mt-2">Waiting for farmer's response...</p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={handleBuyCrop}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Confirm Purchase
                    </button>
                    <button
                      onClick={() => {
                        setSelectedBid(null);
                        setActiveTab('view-bids');
                      }}
                      className="px-4 py-2 bg-gray-300 text-gray-900 rounded hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <p className="text-blue-900">
                  Select a bidding from the "View Farmer Biddings" tab to purchase crops.
                </p>
              </div>
            )}

            {/* Pending Purchases Status */}
            {pendingPurchases.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">⏳ Pending Approvals</h3>
                <div className="grid grid-cols-1 gap-4">
                  {pendingPurchases.map((purchase) => (
                    <div key={purchase.purchaseId} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div>
                          <p className="text-sm text-gray-600">Farmer</p>
                          <p className="font-semibold text-gray-900">{purchase.farmerName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Crop</p>
                          <p className="font-semibold text-gray-900">{purchase.cropName} ({purchase.quantityKg} kg)</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Price Offered</p>
                          <p className="font-semibold text-gray-900">₹{purchase.buyingPrice}/kg</p>
                        </div>
                      </div>
                      <p className="text-sm text-yellow-700">Status: Waiting for farmer's response</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Confirmed Purchases Status */}
            {confirmedPurchases.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">✅ Confirmed Purchases</h3>
                <div className="grid grid-cols-1 gap-4">
                  {confirmedPurchases.map((purchase) => (
                    <div key={purchase.purchaseId} className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div>
                          <p className="text-sm text-gray-600">Farmer</p>
                          <p className="font-semibold text-gray-900">{purchase.farmerName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Crop</p>
                          <p className="font-semibold text-gray-900">{purchase.cropName} ({purchase.quantityKg} kg)</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Price Confirmed</p>
                          <p className="font-semibold text-gray-900">₹{purchase.buyingPrice}/kg</p>
                        </div>
                      </div>
                      <p className="text-sm text-green-700">Status: Ready to list for consumers</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sell to Consumers Tab */}
        {activeTab === 'sell-products' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Sell to Consumers</h2>

            {loadingProducts ? (
              <p className="text-gray-600">Loading...</p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Create Product Form */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Product</h3>

                    {confirmedPurchases.length === 0 ? (
                      <p className="text-gray-600 mb-4">No confirmed purchases yet. Wait for farmer approval first.</p>
                    ) : (
                      <>
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-900 mb-2">
                            Select Confirmed Crop
                          </label>
                          <select
                            value={newProduct.purchaseId}
                            onChange={(e) =>
                              setNewProduct({ ...newProduct, purchaseId: e.target.value })
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          >
                            <option value="">-- Select Crop --</option>
                            {confirmedPurchases.map((purchase) => (
                              <option key={purchase.purchaseId} value={purchase.purchaseId}>
                                {purchase.cropName} ({purchase.quantityKg} kg)
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-900 mb-2">
                            Quantity to Sell (kg)
                          </label>
                          <input
                            type="number"
                            value={newProduct.quantityKg}
                            onChange={(e) =>
                              setNewProduct({ ...newProduct, quantityKg: e.target.value })
                            }
                            placeholder="Enter quantity"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          />
                        </div>

                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-900 mb-2">
                            Price per kg (₹)
                          </label>
                          <input
                            type="number"
                            value={newProduct.pricePerKg}
                            onChange={(e) =>
                              setNewProduct({ ...newProduct, pricePerKg: e.target.value })
                            }
                            placeholder="Enter price"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          />
                        </div>

                        {productError && (
                          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                            {productError}
                          </div>
                        )}

                        {productSuccess && (
                          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded text-green-800 text-sm">
                            {productSuccess}
                          </div>
                        )}

                        <button
                          onClick={handleCreateProduct}
                          className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          Create Product
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Products List */}
                <div className="lg:col-span-2">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">My Products</h3>
                  {products.length === 0 ? (
                    <p className="text-gray-600">No products created yet</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {products.map((product) => (
                        <div key={product.productId} className="bg-white rounded-lg shadow p-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div>
                              <p className="text-sm text-gray-600">Crop Name</p>
                              <p className="font-semibold text-gray-900">{product.cropName}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Quantity (kg)</p>
                              <p className="font-semibold text-gray-900">{product.quantityKg}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Price per kg</p>
                              <p className="font-semibold text-gray-900">₹{product.pricePerKg}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Stock Available</p>
                              <p className="font-semibold text-gray-900">{product.stockAvailable} kg</p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteProduct(product.productId)}
                            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                          >
                            Remove Product
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
