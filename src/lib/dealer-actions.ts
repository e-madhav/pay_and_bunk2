'use server';

import { db, firestore } from '@/lib/firebase';
import { ref, get } from 'firebase/database';
import {
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  query as fsQuery,
  where,
  QueryConstraint,
} from 'firebase/firestore';

/* ================= TYPES ================= */

export interface BiddingData {
  bidId: string;
  uid: string;
  farmerName: string;
  cropName: string;
  quantityKg: number;
  priceRangeMin: number;
  priceRangeMax: number;
  location: string;
  pinCode: string;
  status: string;
  createdAt: number;
}

export interface DealerPurchase {
  purchaseId: string;
  dealerId: string;
  dealerName: string;
  bidId: string;
  farmerUid: string;
  farmerName: string;
  cropName: string;
  quantityKg: number;
  buyingPrice: number;
  status: 'pending' | 'confirmed' | 'rejected';
  requestDate: number;
  respondedAt?: number;
}

export interface DealerProduct {
  productId: string;
  dealerId: string;
  purchaseId: string;
  cropName: string;
  quantityKg: number;
  pricePerKg: number;
  stockAvailable: number;
  createdAt: number;
  updatedAt: number;
}

/* ================= FARMER BIDDINGS ================= */

/**
 * Get ALL farmer biddings (no pin code filter for dealers)
 */
export async function getAllBiddings() {
  try {
    const snapshot = await get(ref(db, 'bids'));

    if (!snapshot.exists()) {
      return { success: true, biddings: [] };
    }

    const bidsData = snapshot.val();
    const biddings: BiddingData[] = Object.keys(bidsData)
      .map((bidId) => ({
        ...bidsData[bidId],
        id: bidId,
      }))
      .filter((bid) => bid.status === 'active');

    return { success: true, biddings };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch biddings';
    return { success: false, error: errorMessage, biddings: [] };
  }
}

/**
 * Get farmer info to display farmer name in bidding
 */
export async function getFarmerInfo(farmerUid: string) {
  try {
    const snapshot = await get(ref(db, `farmers/${farmerUid}`));

    if (!snapshot.exists()) {
      return { success: false, error: 'Farmer not found' };
    }

    return { success: true, farmerData: snapshot.val() };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch farmer info';
    return { success: false, error: errorMessage };
  }
}

/* ================= BUY CROP ================= */

interface BuyCropData {
  dealerId: string;
  dealerName: string;
  bidId: string;
  farmerUid: string;
  farmerName: string;
  cropName: string;
  quantityKg: number;
  priceRangeMin: number;
  priceRangeMax: number;
  buyingPrice: number;
}

/**
 * Dealer buys a crop from farmer
 * - Creates a purchase request in dealerPurchases collection with status "pending"
 * - Farmer must accept the request to confirm the purchase
 */
export async function buyCrop(data: BuyCropData) {
  try {
    // Validate buying price is within range
    if (data.buyingPrice < data.priceRangeMin || data.buyingPrice > data.priceRangeMax) {
      return {
        success: false,
        error: `Buying price must be between ${data.priceRangeMin} and ${data.priceRangeMax}`,
      };
    }

    // Fetch farmer name from database to ensure it's not undefined
    const farmerSnapshot = await get(ref(db, `farmers/${data.farmerUid}`));
    let farmerName = data.farmerName;

    if (farmerSnapshot.exists()) {
      const farmerData = farmerSnapshot.val();
      farmerName = farmerData.username || data.farmerName;
    }

    const purchaseId = `purchase_${data.dealerId}_${Date.now()}`;
    const timestamp = Date.now();

    // Create purchase request record in Firestore with status "pending"
    const purchaseData: DealerPurchase = {
      purchaseId,
      dealerId: data.dealerId,
      dealerName: data.dealerName,
      bidId: data.bidId,
      farmerUid: data.farmerUid,
      farmerName: farmerName,
      cropName: data.cropName,
      quantityKg: data.quantityKg,
      buyingPrice: data.buyingPrice,
      status: 'pending',
      requestDate: timestamp,
    };

    await setDoc(doc(firestore, 'dealerPurchases', purchaseId), purchaseData);

    return { success: true, purchaseId };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to buy crop';
    return { success: false, error: errorMessage };
  }
}

/**
 * Get all dealer purchases
 */
export async function getDealerPurchases(dealerId: string) {
  try {
    const queryConstraints: QueryConstraint[] = [
      where('dealerId', '==', dealerId),
    ];

    const q = fsQuery(collection(firestore, 'dealerPurchases'), ...queryConstraints);
    const querySnapshot = await getDocs(q);

    const purchases: DealerPurchase[] = querySnapshot.docs.map((d) => ({
      ...d.data(),
      purchaseId: d.id,
    } as DealerPurchase));

    return { success: true, purchases };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch purchases';
    return { success: false, error: errorMessage, purchases: [] };
  }
}

/* ================= SELL TO CONSUMERS ================= */

interface CreateDealerProductData {
  dealerId: string;
  purchaseId: string;
  cropName: string;
  boughtQuantityKg: number;
  quantityKg: number;
  pricePerKg: number;
}

/**
 * Create a product for selling to consumers
 * - Product name auto-filled from purchased crops
 * - stockAvailable cannot exceed bought quantity
 */
export async function createDealerProduct(data: CreateDealerProductData) {
  try {
    // Validate stock doesn't exceed purchased quantity
    if (data.quantityKg > data.boughtQuantityKg) {
      return {
        success: false,
        error: `Cannot sell more than purchased quantity (${data.boughtQuantityKg} kg)`,
      };
    }

    const productId = `product_${data.dealerId}_${Date.now()}`;
    const timestamp = Date.now();

    const productData: DealerProduct = {
      productId,
      dealerId: data.dealerId,
      purchaseId: data.purchaseId,
      cropName: data.cropName,
      quantityKg: data.quantityKg,
      pricePerKg: data.pricePerKg,
      stockAvailable: data.quantityKg,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await setDoc(doc(firestore, 'dealerProducts', productId), productData);

    return { success: true, productId };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to create product';
    return { success: false, error: errorMessage };
  }
}

/**
 * Get all dealer products
 */
export async function getDealerProducts(dealerId: string) {
  try {
    const q = fsQuery(
      collection(firestore, 'dealerProducts'),
      where('dealerId', '==', dealerId)
    );

    const querySnapshot = await getDocs(q);

    const products: DealerProduct[] = querySnapshot.docs.map((d) => ({
      ...d.data(),
      productId: d.id,
    } as DealerProduct));

    return { success: true, products };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch products';
    return { success: false, error: errorMessage, products: [] };
  }
}

/**
 * Update dealer product (stock, price)
 */
export async function updateDealerProduct(
  productId: string,
  updates: Partial<{ quantityKg: number; pricePerKg: number; stockAvailable: number }>
) {
  try {
    const timestamp = Date.now();

    await updateDoc(doc(firestore, 'dealerProducts', productId), {
      ...updates,
      updatedAt: timestamp,
    });

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update product';
    return { success: false, error: errorMessage };
  }
}

/**
 * Delete dealer product
 */
export async function deleteDealerProduct(productId: string) {
  try {
    await updateDoc(doc(firestore, 'dealerProducts', productId), {
      stockAvailable: 0,
      updatedAt: Date.now(),
    });

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to delete product';
    return { success: false, error: errorMessage };
  }
}

/* ================= FARMER SIDE - PURCHASE REQUESTS ================= */

/**
 * Get all pending purchase requests for a farmer
 */
export async function getPurchaseRequests(farmerUid: string) {
  try {
    const q = fsQuery(
      collection(firestore, 'dealerPurchases'),
      where('farmerUid', '==', farmerUid),
      where('status', '==', 'pending')
    );

    const querySnapshot = await getDocs(q);

    const requests: DealerPurchase[] = querySnapshot.docs.map((d) => ({
      ...d.data(),
      purchaseId: d.id,
    } as DealerPurchase));

    return { success: true, requests };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch purchase requests';
    return { success: false, error: errorMessage, requests: [] };
  }
}

/**
 * Get all confirmed purchases for a farmer (completed sales)
 */
export async function getConfirmedPurchases(farmerUid: string) {
  try {
    const q = fsQuery(
      collection(firestore, 'dealerPurchases'),
      where('farmerUid', '==', farmerUid),
      where('status', '==', 'confirmed')
    );

    const querySnapshot = await getDocs(q);

    const purchases: DealerPurchase[] = querySnapshot.docs.map((d) => ({
      ...d.data(),
      purchaseId: d.id,
    } as DealerPurchase));

    return { success: true, purchases };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch confirmed purchases';
    return { success: false, error: errorMessage, purchases: [] };
  }
}

/**
 * Farmer accepts or rejects a purchase request from a dealer
 */
export async function respondToPurchaseRequest(
  purchaseId: string,
  response: 'confirmed' | 'rejected'
) {
  try {
    const timestamp = Date.now();

    await updateDoc(doc(firestore, 'dealerPurchases', purchaseId), {
      status: response,
      respondedAt: timestamp,
    });

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to respond to request';
    return { success: false, error: errorMessage };
  }
}
