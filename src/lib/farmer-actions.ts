'use server';

import { db, firestore } from '@/lib/firebase';
import { ref, set, update, get, child, query, orderByChild, equalTo } from 'firebase/database';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  query as fsQuery,
  where,
} from 'firebase/firestore';

interface CreateBidData {
  uid: string;
  cropName: string;
  quantityKg: number;
  priceRangeMin: number;
  priceRangeMax: number;
  pinCode: string;
}

interface UpdateBidData extends CreateBidData {
  bidId: string;
}

interface BookAdvisoryData {
  uid: string;
  landSizeAcres: number;
  waterAvailability: 'low' | 'medium' | 'high';
  previousCrop: string;
}

interface AdvisoryDecisionData {
  advisoryRequestId: string;
  decision: 'accepted' | 'rejected' | 'pending';
}

/* ================= CROP ADVISORY TYPES (Firestore) ================= */

export interface CropSuggestion {
  crops: string;
  estimatedYield: number;
  estimatedProfit: number;
  soilFertilityImprovement: string;
  harvestTime: string;
}

export interface BookCropAdvisoryData {
  farmerId: string;
  farmerName: string;
  pinCode: string;
  landSize: number;
  waterAvailability: 'low' | 'medium' | 'high';
  previousCrop: string;
}

export interface CropAdvisoryDoc {
  id?: string;
  farmerId: string;
  farmerName: string;
  pinCode: string;
  landSize: number;
  waterAvailability: 'low' | 'medium' | 'high';
  previousCrop: string;
  status: 'testing' | 'completed';
  suggestions: CropSuggestion[];
  farmerDecision: 'accepted' | 'rejected' | 'pending';
  createdAt?: number;
  updatedAt?: number;
}

// Bid Your Crop Functions

export async function createBid(data: CreateBidData) {
  try {
    const bidId = `bid_${data.uid}_${Date.now()}`;
    const timestamp = Date.now();

    await set(ref(db, `farmers/${data.uid}/bids/${bidId}`), {
      bidId,
      uid: data.uid,
      cropName: data.cropName,
      quantityKg: data.quantityKg,
      priceRangeMin: data.priceRangeMin,
      priceRangeMax: data.priceRangeMax,
      pinCode: data.pinCode,
      createdAt: timestamp,
      updatedAt: timestamp,
      status: 'active',
    });

    // Also store in a global biddings index for dealer/consumer search
    await set(ref(db, `bids/${bidId}`), {
      bidId,
      uid: data.uid,
      cropName: data.cropName,
      quantityKg: data.quantityKg,
      priceRangeMin: data.priceRangeMin,
      priceRangeMax: data.priceRangeMax,
      pinCode: data.pinCode,
      createdAt: timestamp,
      updatedAt: timestamp,
      status: 'active',
    });

    return { success: true, bidId };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to create bid';
    return { success: false, error: errorMessage };
  }
}

export async function updateBid(data: UpdateBidData) {
  try {
    const timestamp = Date.now();

    // Update in farmer's bids
    await update(ref(db, `farmers/${data.uid}/bids/${data.bidId}`), {
      cropName: data.cropName,
      quantityKg: data.quantityKg,
      priceRangeMin: data.priceRangeMin,
      priceRangeMax: data.priceRangeMax,
      updatedAt: timestamp,
    });

    // Update in global index
    await update(ref(db, `bids/${data.bidId}`), {
      cropName: data.cropName,
      quantityKg: data.quantityKg,
      priceRangeMin: data.priceRangeMin,
      priceRangeMax: data.priceRangeMax,
      updatedAt: timestamp,
    });

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update bid';
    return { success: false, error: errorMessage };
  }
}

export async function getFarmerBids(uid: string) {
  try {
    const snapshot = await get(ref(db, `farmers/${uid}/bids`));

    if (!snapshot.exists()) {
      return { success: true, bids: [] };
    }

    const bidsData = snapshot.val();
    const bids = Object.keys(bidsData)
      .map((bidId) => ({
        ...bidsData[bidId],
        id: bidId,
      }))
      .filter((bid) => bid.status === 'active');

    return { success: true, bids };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch bids';
    return { success: false, error: errorMessage };
  }
}

export async function deleteBid(uid: string, bidId: string) {
  try {
    const timestamp = Date.now();

    // Update in farmer's bids
    await update(ref(db, `farmers/${uid}/bids/${bidId}`), {
      status: 'inactive',
      updatedAt: timestamp,
    });

    // Update in global index
    await update(ref(db, `bids/${bidId}`), {
      status: 'inactive',
      updatedAt: timestamp,
    });

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to delete bid';
    return { success: false, error: errorMessage };
  }
}

// AI-Based Crop Advisory Functions

export async function bookAdvisory(data: BookAdvisoryData) {
  try {
    const advisoryId = `advisory_${data.uid}_${Date.now()}`;
    const timestamp = Date.now();

    await set(ref(db, `farmers/${data.uid}/advisories/${advisoryId}`), {
      advisoryId,
      uid: data.uid,
      landSizeAcres: data.landSizeAcres,
      waterAvailability: data.waterAvailability,
      previousCrop: data.previousCrop,
      createdAt: timestamp,
      status: 'testing',
      decision: 'pending',
    });

    // Also store in global advisories index
    await set(ref(db, `advisories/${advisoryId}`), {
      advisoryId,
      uid: data.uid,
      landSizeAcres: data.landSizeAcres,
      waterAvailability: data.waterAvailability,
      previousCrop: data.previousCrop,
      createdAt: timestamp,
      status: 'testing',
      decision: 'pending',
    });

    return { success: true, advisoryId };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to book advisory';
    return { success: false, error: errorMessage };
  }
}

export async function getAdvisoryRequests(uid: string) {
  try {
    const snapshot = await get(ref(db, `farmers/${uid}/advisories`));

    if (!snapshot.exists()) {
      return { success: true, advisories: [] };
    }

    const advisoriesData = snapshot.val();
    const advisories = Object.keys(advisoriesData).map((advisoryId) => ({
      ...advisoriesData[advisoryId],
      id: advisoryId,
    }));

    return { success: true, advisories };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch advisories';
    return { success: false, error: errorMessage };
  }
}

export async function submitAdvisoryDecision(data: AdvisoryDecisionData) {
  try {
    const timestamp = Date.now();

    // We need to know the uid, so we'll fetch it from global advisories
    const advisorySnapshot = await get(ref(db, `advisories/${data.advisoryRequestId}`));
    if (!advisorySnapshot.exists()) {
      return { success: false, error: 'Advisory not found' };
    }

    const uid = advisorySnapshot.val().uid;

    // Update in farmer's advisories
    await update(ref(db, `farmers/${uid}/advisories/${data.advisoryRequestId}`), {
      decision: data.decision,
      decisionSubmittedAt: timestamp,
    });

    // Update in global index
    await update(ref(db, `advisories/${data.advisoryRequestId}`), {
      decision: data.decision,
      decisionSubmittedAt: timestamp,
    });

    // Store decision separately for history
    await set(ref(db, `advisoryDecisions/${data.advisoryRequestId}`), {
      advisoryRequestId: data.advisoryRequestId,
      uid: uid,
      decision: data.decision,
      submittedAt: timestamp,
    });

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to submit decision';
    return { success: false, error: errorMessage };
  }
}

export async function getAdvisoryWithDecision(advisoryId: string) {
  try {
    const advisorySnapshot = await get(ref(db, `advisories/${advisoryId}`));

    if (!advisorySnapshot.exists()) {
      return { success: false, error: 'Advisory not found' };
    }

    const advisory = advisorySnapshot.val();

    const decisionSnapshot = await get(ref(db, `advisoryDecisions/${advisoryId}`));
    const decision = decisionSnapshot.exists() ? decisionSnapshot.val() : null;

    return { success: true, advisory: { ...advisory, id: advisoryId }, decision };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch advisory';
    return { success: false, error: errorMessage };
  }
}

/* ================= CROP ADVISORY FUNCTIONS (Firestore) ================= */

/**
 * Book a new crop advisory request
 * Creates a document with status='testing', empty suggestions, and farmerDecision='pending'
 */
export async function bookCropAdvisory(data: BookCropAdvisoryData) {
  try {
    const advisoryId = `advisory_${data.farmerId}_${Date.now()}`;
    const timestamp = Date.now();

    const advisoryData: CropAdvisoryDoc = {
      farmerId: data.farmerId,
      farmerName: data.farmerName,
      pinCode: data.pinCode,
      landSize: data.landSize,
      waterAvailability: data.waterAvailability,
      previousCrop: data.previousCrop,
      status: 'testing',
      suggestions: [],
      farmerDecision: 'pending',
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await setDoc(doc(firestore, 'cropAdvisories', advisoryId), advisoryData);

    return { success: true, advisoryId };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to book advisory';
    return { success: false, error: errorMessage };
  }
}

/**
 * Get all crop advisories for a farmer
 */
export async function getCropAdvisories(farmerId: string) {
  try {
    const q = fsQuery(
      collection(firestore, 'cropAdvisories'),
      where('farmerId', '==', farmerId)
    );

    const querySnapshot = await getDocs(q);
    const advisories: CropAdvisoryDoc[] = [];

    querySnapshot.forEach((doc) => {
      advisories.push({
        id: doc.id,
        ...doc.data() as Omit<CropAdvisoryDoc, 'id'>,
      });
    });

    return { success: true, advisories };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch advisories';
    return { success: false, error: errorMessage };
  }
}

/**
 * Update farmer's decision on an advisory
 * Valid decisions: 'accepted', 'rejected', 'pending'
 */
export async function updateCropAdvisoryDecision(
  advisoryId: string,
  decision: 'accepted' | 'rejected' | 'pending'
) {
  try {
    const timestamp = Date.now();

    await updateDoc(doc(firestore, 'cropAdvisories', advisoryId), {
      farmerDecision: decision,
      updatedAt: timestamp,
    });

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update decision';
    return { success: false, error: errorMessage };
  }
}

/**
 * Get a single crop advisory by ID
 */
export async function getCropAdvisoryById(advisoryId: string) {
  try {
    const docSnap = await getDoc(doc(firestore, 'cropAdvisories', advisoryId));

    if (!docSnap.exists()) {
      return { success: false, error: 'Advisory not found' };
    }

    return { success: true, advisory: { id: docSnap.id, ...docSnap.data() } as CropAdvisoryDoc };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch advisory';
    return { success: false, error: errorMessage };
  }
}
