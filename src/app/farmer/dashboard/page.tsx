'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { signOut } from '@/lib/auth-actions';
import Link from 'next/link';
import { getPurchaseRequests, getConfirmedPurchases, respondToPurchaseRequest, DealerPurchase } from '@/lib/dealer-actions';

type Tab = 'overview' | 'requests' | 'bids' | 'advisory';

export default function FarmerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [farmerId, setFarmerId] = useState('');

  // Purchase Requests States
  const [purchaseRequests, setPurchaseRequests] = useState<DealerPurchase[]>([]);
  const [confirmedPurchases, setConfirmedPurchases] = useState<DealerPurchase[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setFarmerId(currentUser.uid);
        setLoading(false);
        loadPurchaseRequests(currentUser.uid);
      } else {
        router.push('/auth/login');
      }
    });

    return () => unsubscribe();
  }, [router]);

  const loadPurchaseRequests = async (farmerUid: string) => {
    setLoadingRequests(true);
    const requests = await getPurchaseRequests(farmerUid);
    const confirmed = await getConfirmedPurchases(farmerUid);

    if (requests.success) {
      setPurchaseRequests(requests.requests || []);
    }
    if (confirmed.success) {
      setConfirmedPurchases(confirmed.purchases || []);
    }
    setLoadingRequests(false);
  };

  const handleSignOut = async () => {
    const result = await signOut();
    if (result.success) {
      router.push('/');
    }
  };

  const handleRespondToRequest = async (purchaseId: string, response: 'confirmed' | 'rejected') => {
    setResponseMessage('');
    const result = await respondToPurchaseRequest(purchaseId, response);
    
    if (result.success) {
      setResponseMessage(`Request ${response === 'confirmed' ? 'accepted' : 'rejected'} successfully!`);
      await loadPurchaseRequests(farmerId);
      setTimeout(() => setResponseMessage(''), 3000);
    } else {
      setResponseMessage(`Error: ${result.error || 'Failed to respond'}`);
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
          <h1 className="text-2xl font-bold text-green-600">🌾 Farmer Dashboard</h1>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-green-600 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'requests'
                ? 'border-green-600 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📨 Purchase Requests
            {purchaseRequests.length > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                {purchaseRequests.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('bids')}
            className={`py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'bids'
                ? 'border-green-600 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            🌾 Bid Your Crop
          </button>
          <button
            onClick={() => setActiveTab('advisory')}
            className={`py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap ${
              activeTab === 'advisory'
                ? 'border-green-600 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            🤖 AI Advisory
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h2>
            <p className="text-gray-600 mb-8">Choose an option below to get started</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Purchase Requests */}
              <div
                onClick={() => setActiveTab('requests')}
                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer h-full"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">📨</div>
                  {purchaseRequests.length > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold rounded-full px-3 py-1">
                      {purchaseRequests.length} New
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Purchase Requests</h3>
                <p className="text-gray-600 mb-4">
                  View and respond to crop purchase requests from dealers with their offered prices.
                </p>
                <div className="flex items-center text-green-600 font-semibold">
                  View Requests →
                </div>
              </div>

              {/* Bid Your Crop Card */}
              <div
                onClick={() => setActiveTab('bids')}
                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer h-full"
              >
                <div className="text-4xl mb-4">🌾</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Bid Your Crop</h3>
                <p className="text-gray-600 mb-4">
                  Create and manage crop bids. Set your desired price range and quantity for dealers.
                </p>
                <div className="flex items-center text-green-600 font-semibold">
                  Manage Bids →
                </div>
              </div>

              {/* AI Crop Advisory Card */}
              <div
                onClick={() => setActiveTab('advisory')}
                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer h-full"
              >
                <div className="text-4xl mb-4">🤖</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Crop Advisory</h3>
                <p className="text-gray-600 mb-4">
                  Get expert recommendations through AI analysis for optimal crop selection.
                </p>
                <div className="flex items-center text-green-600 font-semibold">
                  View Advisory →
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Purchase Requests Tab */}
        {activeTab === 'requests' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">📨 Purchase Requests</h2>

            {responseMessage && (
              <div className={`mb-6 p-4 rounded-lg ${
                responseMessage.includes('Error')
                  ? 'bg-red-50 text-red-800 border border-red-200'
                  : 'bg-green-50 text-green-800 border border-green-200'
              }`}>
                {responseMessage}
              </div>
            )}

            {loadingRequests ? (
              <p className="text-gray-600">Loading requests...</p>
            ) : purchaseRequests.length === 0 ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <p className="text-blue-900">No pending purchase requests at the moment.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  ⏳ Pending Requests ({purchaseRequests.length})
                </h3>
                {purchaseRequests.map((request) => (
                  <div key={request.purchaseId} className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600 font-medium">Dealer Name</p>
                        <p className="text-lg font-semibold text-gray-900">{request.dealerName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 font-medium">Crop</p>
                        <p className="text-lg font-semibold text-gray-900">{request.cropName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 font-medium">Quantity</p>
                        <p className="text-lg font-semibold text-gray-900">{request.quantityKg} kg</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 font-medium">Offered Price</p>
                        <p className="text-lg font-semibold text-green-600">₹{request.buyingPrice}/kg</p>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => handleRespondToRequest(request.purchaseId, 'confirmed')}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-medium"
                      >
                        ✅ Accept
                      </button>
                      <button
                        onClick={() => handleRespondToRequest(request.purchaseId, 'rejected')}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-medium"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Confirmed Purchases */}
            {confirmedPurchases.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">✅ Confirmed Sales ({confirmedPurchases.length})</h3>
                <div className="space-y-4">
                  {confirmedPurchases.map((purchase) => (
                    <div key={purchase.purchaseId} className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Dealer Name</p>
                          <p className="text-lg font-semibold text-gray-900">{purchase.dealerName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Crop</p>
                          <p className="text-lg font-semibold text-gray-900">{purchase.cropName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Quantity</p>
                          <p className="text-lg font-semibold text-gray-900">{purchase.quantityKg} kg</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Confirmed Price</p>
                          <p className="text-lg font-semibold text-green-600">₹{purchase.buyingPrice}/kg</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bid Your Crop Tab */}
        {activeTab === 'bids' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">🌾 Bid Your Crop</h2>
            <Link href="/farmer/bids">
              <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer">
                <p className="text-gray-600 mb-4">
                  Create and manage crop bids. Set your desired price range and quantity for dealers to bid on.
                </p>
                <div className="flex items-center text-green-600 font-semibold">
                  Go to Bid Management →
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* AI Advisory Tab */}
        {activeTab === 'advisory' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">🤖 AI Crop Advisory</h2>
            <Link href="/farmer/advisory">
              <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer">
                <p className="text-gray-600 mb-4">
                  Get expert recommendations through AI analysis. Learn about optimal crops, yield estimates, and soil improvements.
                </p>
                <div className="flex items-center text-green-600 font-semibold">
                  Go to Advisory →
                </div>
              </div>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
