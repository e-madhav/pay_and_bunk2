'use server';

import { firestore } from '@/lib/firebase';
import {
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  query as fsQuery,
  where,
} from 'firebase/firestore';

/* ================= TYPES ================= */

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

export interface CartItem {
  productId: string;
  dealerId: string;
  cropName: string;
  pricePerKg: number;
  quantity: number;
  totalPrice: number;
}

export interface ConsumerOrder {
  orderId: string;
  consumerId: string;
  consumerEmail: string;
  items: Array<{
    productId: string;
    dealerId: string;
    cropName: string;
    quantityKg: number;
    pricePerKg: number;
    subtotal: number;
  }>;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'delivered';
  orderDate: number;
  deliveredAt?: number;
}

/* ================= MARKETPLACE ================= */

/**
 * Get all available dealer products
 */
export async function getAllProducts() {
  try {
    const querySnapshot = await getDocs(collection(firestore, 'dealerProducts'));

    const products: DealerProduct[] = querySnapshot.docs
      .map((doc) => ({
        ...doc.data(),
        productId: doc.id,
      } as DealerProduct))
      .filter((product) => product.stockAvailable > 0);

    return { success: true, products };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch products';
    return { success: false, error: errorMessage, products: [] };
  }
}

/**
 * Search products by crop name
 */
export async function searchProducts(searchTerm: string) {
  try {
    const querySnapshot = await getDocs(collection(firestore, 'dealerProducts'));

    const products: DealerProduct[] = querySnapshot.docs
      .map((doc) => ({
        ...doc.data(),
        productId: doc.id,
      } as DealerProduct))
      .filter(
        (product) =>
          product.stockAvailable > 0 &&
          product.cropName.toLowerCase().includes(searchTerm.toLowerCase())
      );

    return { success: true, products };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to search products';
    return { success: false, error: errorMessage, products: [] };
  }
}

/**
 * Get a single product details
 */
export async function getProductDetails(productId: string) {
  try {
    const docSnapshot = await getDocs(
      fsQuery(collection(firestore, 'dealerProducts'), where('productId', '==', productId))
    );

    if (docSnapshot.empty) {
      return { success: false, error: 'Product not found' };
    }

    const product = docSnapshot.docs[0].data() as DealerProduct;
    return { success: true, product };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch product details';
    return { success: false, error: errorMessage };
  }
}

/* ================= CHECKOUT & ORDERS ================= */

interface CheckoutData {
  consumerId: string;
  consumerEmail: string;
  items: CartItem[];
}

/**
 * Create a consumer order and reduce dealer stock
 */
export async function createOrder(data: CheckoutData) {
  try {
    if (!data.items || data.items.length === 0) {
      return { success: false, error: 'Cart is empty' };
    }

    const orderId = `order_${data.consumerId}_${Date.now()}`;
    const timestamp = Date.now();
    let totalAmount = 0;

    // Prepare order items and calculate total
    const orderItems = data.items.map((item) => {
      const itemTotal = item.quantity * item.pricePerKg;
      totalAmount += itemTotal;

      return {
        productId: item.productId,
        dealerId: item.dealerId,
        cropName: item.cropName,
        quantityKg: item.quantity,
        pricePerKg: item.pricePerKg,
        subtotal: itemTotal,
      };
    });

    // Create consumer order
    const consumerOrder: ConsumerOrder = {
      orderId,
      consumerId: data.consumerId,
      consumerEmail: data.consumerEmail,
      items: orderItems,
      totalAmount,
      status: 'pending',
      orderDate: timestamp,
    };

    await setDoc(doc(firestore, 'consumerOrders', orderId), consumerOrder);

    // Update dealer stock for each product
    for (const item of data.items) {
      try {
        // Find the product document
        const productQuery = fsQuery(
          collection(firestore, 'dealerProducts'),
          where('productId', '==', item.productId)
        );
        const productSnapshot = await getDocs(productQuery);

        if (!productSnapshot.empty) {
          const productDoc = productSnapshot.docs[0];
          const currentStock = productDoc.data().stockAvailable || 0;
          const newStock = Math.max(0, currentStock - item.quantity);

          await updateDoc(doc(firestore, 'dealerProducts', productDoc.id), {
            stockAvailable: newStock,
            updatedAt: timestamp,
          });
        }
      } catch (err) {
        console.error(`Failed to update stock for product ${item.productId}:`, err);
      }
    }

    return { success: true, orderId, totalAmount };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to create order';
    return { success: false, error: errorMessage };
  }
}

/**
 * Get consumer's order history
 */
export async function getConsumerOrders(consumerId: string) {
  try {
    const q = fsQuery(
      collection(firestore, 'consumerOrders'),
      where('consumerId', '==', consumerId)
    );

    const querySnapshot = await getDocs(q);

    const orders: ConsumerOrder[] = querySnapshot.docs
      .map((doc) => ({
        ...doc.data(),
        orderId: doc.id,
      } as ConsumerOrder))
      .sort((a, b) => b.orderDate - a.orderDate);

    return { success: true, orders };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch orders';
    return { success: false, error: errorMessage, orders: [] };
  }
}

/**
 * Get order details by ID
 */
export async function getOrderDetails(orderId: string) {
  try {
    const docSnapshot = await getDocs(
      fsQuery(collection(firestore, 'consumerOrders'), where('orderId', '==', orderId))
    );

    if (docSnapshot.empty) {
      return { success: false, error: 'Order not found' };
    }

    const order = docSnapshot.docs[0].data() as ConsumerOrder;
    return { success: true, order };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch order details';
    return { success: false, error: errorMessage };
  }
}
