'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { onAuthStateChanged, User } from 'firebase/auth';
import { ref, get, child } from 'firebase/database';

import { auth, db } from '@/lib/firebase';
import {
  createBid,
  updateBid,
  getFarmerBids,
  deleteBid,
} from '@/lib/farmer-actions';

/* ================= TYPES ================= */

interface Bid {
  id: string;
  cropName: string;
  quantityKg: number;
  priceRangeMin: number;
  priceRangeMax: number;
  pinCode: string;
  createdAt: number;
  status: 'active' | 'inactive';
}

interface UserProfile {
  username: string;
  email: string;
  pinCode: string;
  role: 'farmer' | 'dealer' | 'consumer';
}

/* ================= PAGE ================= */

export default function BidsPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    cropName: '',
    quantityKg: '',
    priceRangeMin: '',
    priceRangeMax: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  /* ================= AUTH + DATA ================= */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push('/auth/login?role=farmer');
        return;
      }

      setUser(currentUser);

      // 🔹 Fetch user profile from Realtime DB
      const snapshot = await get(child(ref(db), `users/${currentUser.uid}`));
      if (snapshot.exists()) {
        setUserProfile(snapshot.val() as UserProfile);
      }

      // 🔹 Fetch bids
      const result = await getFarmerBids(currentUser.uid);
      if (result.success) {
        setBids(result.bids as Bid[]);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  /* ================= VALIDATION ================= */

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.cropName.trim()) {
      newErrors.cropName = 'Crop name is required';
    }

    if (!formData.quantityKg || Number(formData.quantityKg) <= 0) {
      newErrors.quantityKg = 'Quantity must be greater than 0';
    }

    if (!formData.priceRangeMin) {
      newErrors.priceRangeMin = 'Minimum price is required';
    }

    if (!formData.priceRangeMax) {
      newErrors.priceRangeMax = 'Maximum price is required';
    }

    if (
      formData.priceRangeMin &&
      formData.priceRangeMax &&
      Number(formData.priceRangeMin) > Number(formData.priceRangeMax)
    ) {
      newErrors.priceRangeMax = 'Max price must be greater than min price';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm() || !user || !userProfile?.pinCode) {
      alert('Profile not loaded. Please refresh.');
      return;
    }

    setSubmitting(true);

    const payload = {
      uid: user.uid,
      cropName: formData.cropName,
      quantityKg: Number(formData.quantityKg),
      priceRangeMin: Number(formData.priceRangeMin),
      priceRangeMax: Number(formData.priceRangeMax),
      pinCode: userProfile.pinCode,
    };

    const result = editingId
      ? await updateBid({ ...payload, bidId: editingId })
      : await createBid(payload);

    if (result.success) {
      const refresh = await getFarmerBids(user.uid);
      if (refresh.success) {
        setBids(refresh.bids as Bid[]);
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({
        cropName: '',
        quantityKg: '',
        priceRangeMin: '',
        priceRangeMax: '',
      });
      setErrors({});
    }

    setSubmitting(false);
  };

  /* ================= DELETE ================= */

  const handleDelete = async (bidId: string) => {
    if (!user) return;

    if (confirm('Delete this bid?')) {
      setSubmitting(true);
      const result = await deleteBid(user.uid, bidId);
      if (result.success) {
        const refresh = await getFarmerBids(user.uid);
        if (refresh.success) {
          setBids(refresh.bids as Bid[]);
        }
      } else {
        alert(`Failed to delete bid: ${result.error || 'Unknown error'}`);
      }
      setSubmitting(false);
    }
  };

  /* ================= UI ================= */

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow px-6 py-4 flex justify-between">
        <Link href="/farmer/dashboard">← Dashboard</Link>
        <h1 className="text-xl font-bold text-green-600">My Crop Bids</h1>
      </nav>

      <div className="max-w-6xl mx-auto p-6">
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
          }}
          className="mb-6 bg-green-600 text-white px-4 py-2 rounded"
        >
          + New Bid
        </button>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 rounded shadow space-y-4 mb-8"
          >
            {Object.values(errors).length > 0 && (
              <div className="text-red-600 text-sm">
                {Object.values(errors).map((err) => (
                  <p key={err}>{err}</p>
                ))}
              </div>
            )}

            {(['cropName', 'quantityKg', 'priceRangeMin', 'priceRangeMax'] as const).map(
              (field) => (
                <input
                  key={field}
                  value={formData[field]}
                  onChange={(e) =>
                    setFormData({ ...formData, [field]: e.target.value })
                  }
                  placeholder={field}
                  className="w-full border px-3 py-2 rounded"
                />
              )
            )}

            <button
              type="submit"
              disabled={submitting}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              {submitting ? 'Saving...' : editingId ? 'Update Bid' : 'Save Bid'}
            </button>
          </form>
        )}

        {bids.map((bid) => (
          <div key={bid.id} className="bg-white p-4 rounded shadow mb-4">
            <h3 className="font-semibold">{bid.cropName}</h3>
            <p>{bid.quantityKg} kg</p>
            <p>
              ₹{bid.priceRangeMin} – ₹{bid.priceRangeMax}
            </p>

            <div className="mt-2 flex gap-4">
              <button
                onClick={() => {
                  setEditingId(bid.id);
                  setFormData({
                    cropName: bid.cropName,
                    quantityKg: String(bid.quantityKg),
                    priceRangeMin: String(bid.priceRangeMin),
                    priceRangeMax: String(bid.priceRangeMax),
                  });
                  setShowForm(true);
                }}
                className="text-blue-600"
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(bid.id)}
                className="text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}