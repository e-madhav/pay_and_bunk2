'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { auth } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

import {
  bookCropAdvisory,
  getCropAdvisories,
  updateCropAdvisoryDecision,
  type CropAdvisoryDoc,
  type CropSuggestion,
} from '@/lib/farmer-actions';

/* ================= TYPES ================= */

/* ================= COMPONENT ================= */

export default function AdvisoryPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [userFullName, setUserFullName] = useState<string>('');
  const [advisories, setAdvisories] = useState<CropAdvisoryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showBookForm, setShowBookForm] = useState(false);
  const [formData, setFormData] = useState({
    landSize: '',
    waterAvailability: 'medium' as 'low' | 'medium' | 'high',
    previousCrop: '',
    pinCode: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submitSuccess, setSubmitSuccess] = useState<string>('');

  // Centralized fetch function to load advisories and update state
  async function fetchAdvisories(
    farmerUid: string
  ): Promise<{ success: boolean; advisories?: CropAdvisoryDoc[]; error?: string }> {
    try {
      const refresh = await getCropAdvisories(farmerUid);
      if (refresh.success && refresh.advisories) {
        setAdvisories(refresh.advisories);
      }
      return refresh as { success: boolean; advisories?: CropAdvisoryDoc[]; error?: string };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }
  }

  /* ================= AUTH + DATA LOAD ================= */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push('/auth/login?role=farmer');
        return;
      }

      setUser(currentUser);
      
      // Get farmer's full name from display name or email
      const name = currentUser.displayName || currentUser.email?.split('@')[0] || 'Farmer';
      setUserFullName(name);

      // Fetch all advisories for this farmer
      await fetchAdvisories(currentUser.uid);

      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  /* ================= HELPERS ================= */

  const validateForm = () => {
    const errs: Record<string, string> = {};

    if (!formData.landSize || Number(formData.landSize) <= 0) {
      errs.landSize = 'Land size must be greater than 0';
    }

    if (!formData.pinCode.trim()) {
      errs.pinCode = 'Pin code is required';
    }

    if (!formData.previousCrop.trim()) {
      errs.previousCrop = 'Previous crop is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };
  
    /* ================= ACTIONS ================= */

  /* ================= ACTIONS ================= */

  const handleBookAdvisory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !user) return;

    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const res = await bookCropAdvisory({
        farmerId: user.uid,
        farmerName: userFullName,
        pinCode: formData.pinCode,
        landSize: Number(formData.landSize),
        waterAvailability: formData.waterAvailability,
        previousCrop: formData.previousCrop,
      });

      if (!res.success) {
        setSubmitError('Failed to book advisory: ' + (res.error || 'Unknown error'));
        setSubmitting(false);
        return;
      }

      const resTyped = res as { success: boolean; advisoryId?: string; error?: string };

      // Show success message
      setSubmitSuccess('Advisory booked successfully! Soil testing has started.');

      // Wait for Firestore to sync
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Fetch updated list using centralized helper
      const refresh = await fetchAdvisories(user.uid);

      // If the newly created advisory is not present yet due to eventual consistency,
      // add an optimistic advisory so the user sees it immediately.
      const advisoryId = resTyped.advisoryId;
      const alreadyExists =
        refresh && refresh.success && Array.isArray(refresh.advisories)
          ? refresh.advisories.some((a: CropAdvisoryDoc) => a.id === advisoryId)
          : false;

      if (advisoryId && !alreadyExists) {
        const now = Date.now();
        const optimistic = {
          id: advisoryId,
          farmerId: user.uid,
          farmerName: userFullName,
          pinCode: formData.pinCode,
          landSize: Number(formData.landSize),
          waterAvailability: formData.waterAvailability,
          previousCrop: formData.previousCrop,
          status: 'testing',
          suggestions: [],
          farmerDecision: 'pending',
          createdAt: now,
          updatedAt: now,
        } as CropAdvisoryDoc;

        setAdvisories((prev) => [optimistic, ...prev]);
      }

      // Close form and reset states
      setShowBookForm(false);
      setFormData({
        landSize: '',
        waterAvailability: 'medium',
        previousCrop: '',
        pinCode: '',
      });
      setSubmitSuccess('');
      setSubmitting(false);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      setSubmitError('Error: ' + errorMsg);
      console.error('Advisory booking error:', error);
      setSubmitting(false);
    }
  };

  const handleDecision = async (
    advisoryId: string,
    decision: 'accepted' | 'rejected' | 'pending'
  ) => {
    const res = await updateCropAdvisoryDecision(advisoryId, decision);
    if (res.success && user) {
      await fetchAdvisories(user.uid);
    }
  };

  /* ================= UI ================= */

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* NAV */}
      <nav className="bg-white shadow px-6 py-4 flex justify-between">
        <Link href="/farmer/dashboard" className="text-gray-600 hover:text-gray-900">
          ← Dashboard
        </Link>
        <h1 className="text-xl font-bold text-green-600">AI Crop Advisory</h1>
      </nav>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* SUCCESS MESSAGE */}
        {submitSuccess && (
          <div className="bg-green-50 border border-green-200 p-4 rounded">
            <p className="text-green-700 font-medium">✓ {submitSuccess}</p>
          </div>
        )}

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">AI-Based Crop Recommendations</h2>
            <p className="text-gray-600">Get expert AI recommendations for your farm</p>
          </div>
          {!showBookForm && (
            <button
              onClick={() => setShowBookForm(true)}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
            >
              + Book Advisory
            </button>
          )}
        </div>

        {/* BOOK FORM */}
        {showBookForm && (
          <form onSubmit={handleBookAdvisory} className="bg-white p-6 rounded shadow space-y-4">
            <h3 className="font-semibold text-lg">Book Soil Testing Service</h3>

            {submitError && (
              <div className="bg-red-50 border border-red-200 p-3 rounded">
                <p className="text-red-700 text-sm">{submitError}</p>
              </div>
            )}

            <div>
              <label className="block font-medium mb-2">Land Size (Acres)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="w-full border p-2 rounded"
                placeholder="e.g., 2.5"
                value={formData.landSize}
                onChange={(e) => setFormData({ ...formData, landSize: e.target.value })}
              />
              {errors.landSize && <p className="text-red-500 text-sm">{errors.landSize}</p>}
            </div>

            <div>
              <label className="block font-medium mb-2">Pin Code</label>
              <input
                type="text"
                className="w-full border p-2 rounded"
                placeholder="e.g., 560034"
                value={formData.pinCode}
                onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
              />
              {errors.pinCode && <p className="text-red-500 text-sm">{errors.pinCode}</p>}
            </div>

            <div>
              <label className="block font-medium mb-2">Water Availability</label>
              <select
                className="w-full border p-2 rounded"
                value={formData.waterAvailability}
                onChange={(e) =>
                  setFormData({ ...formData, waterAvailability: e.target.value as 'low' | 'medium' | 'high' })
                }
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block font-medium mb-2">Previous Crop</label>
              <input
                type="text"
                className="w-full border p-2 rounded"
                placeholder="e.g., Rice"
                value={formData.previousCrop}
                onChange={(e) => setFormData({ ...formData, previousCrop: e.target.value })}
              />
              {errors.previousCrop && (
                <p className="text-red-500 text-sm">{errors.previousCrop}</p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {submitting ? 'Booking... Please wait' : 'Submit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBookForm(false);
                  setSubmitError('');
                  setSubmitSuccess('');
                }}
                disabled={submitting}
                className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* ADVISORIES LIST */}
        {advisories.length === 0 ? (
          <div className="bg-white p-8 rounded shadow text-center">
            <p className="text-gray-600 mb-4">No advisory requests yet.</p>
            <p className="text-gray-500">Start your soil testing journey to get AI-powered crop recommendations.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {advisories.map((adv) => (
              <div key={adv.id} className="bg-white p-6 rounded shadow space-y-4">
                {/* HEADER */}
                <div className="flex justify-between items-start border-b pb-4">
                  <div>
                    <h3 className="font-semibold text-lg">Previous Crop: {adv.previousCrop}</h3>
                    <div className="text-sm text-gray-600 mt-1">
                      <p>Land Size: {adv.landSize} acres</p>
                      <p>Water Availability: {adv.waterAvailability}</p>
                      <p>Pin Code: {adv.pinCode}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded text-sm font-medium ${
                      adv.status === 'testing'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {adv.status === 'testing' ? 'Testing In Progress' : 'Testing Complete'}
                    </span>
                  </div>
                </div>

                {/* STATUS MESSAGE */}
                {adv.status === 'testing' && (
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
                    <p className="text-yellow-800 font-medium">Soil testing in process...</p>
                    <p className="text-sm text-yellow-700 mt-1">
                      We&apos;re analyzing your soil samples. AI recommendations will appear here shortly.
                    </p>
                  </div>
                )}

                {/* SUGGESTIONS */}
                {adv.status === 'completed' && adv.suggestions.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-semibold text-green-700">Recommended Crops</h4>
                    {adv.suggestions.map((suggestion: CropSuggestion, idx: number) => (
                      <div key={idx} className="bg-green-50 border border-green-200 p-4 rounded">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Crop</p>
                            <p className="font-semibold text-lg">{suggestion.crops}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Estimated Yield</p>
                            <p className="font-semibold text-lg">{suggestion.estimatedYield} kg</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Estimated Profit</p>
                            <p className="font-semibold text-lg text-green-600">₹{suggestion.estimatedProfit.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Harvest Time</p>
                            <p className="font-semibold">{suggestion.harvestTime}</p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-sm text-gray-600">Soil Fertility Plan</p>
                            <p className="text-sm text-gray-700 mt-1">{suggestion.soilFertilityImprovement}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* DECISION BUTTONS */}
                {adv.status === 'completed' && adv.farmerDecision === 'pending' && (
                  <div className="bg-blue-50 p-4 rounded border border-blue-200">
                    <p className="text-sm font-medium text-blue-900 mb-3">What would you like to do?</p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleDecision(adv.id!, 'accepted')}
                        className="flex-1 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition font-medium"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleDecision(adv.id!, 'rejected')}
                        className="flex-1 px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition font-medium"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleDecision(adv.id!, 'pending')}
                        className="flex-1 px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition font-medium"
                      >
                        Decide Later
                      </button>
                    </div>
                  </div>
                )}

                {/* DECISION STATUS */}
                {adv.farmerDecision !== 'pending' && (
                  <div className={`p-3 rounded text-sm font-medium ${
                    adv.farmerDecision === 'accepted'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    You have {adv.farmerDecision} this recommendation.
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}