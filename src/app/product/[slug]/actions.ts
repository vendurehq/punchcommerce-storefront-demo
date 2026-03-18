'use server';

import { mutate } from '@/lib/vendure/api';
import { AddToCartMutation } from '@/lib/vendure/mutations';
import { updateTag } from 'next/cache';
import { setAuthToken } from '@/lib/auth';
import { getActiveOrderInput } from '@/lib/punchout';

export async function addToCart(variantId: string, quantity: number = 1) {
  try {
    const activeOrderInput = await getActiveOrderInput();
    const result = await mutate(AddToCartMutation, { variantId, quantity, activeOrderInput }, { useAuthToken: true });

    if (result.token) {
      await setAuthToken(result.token);
    }

    if (result.data.addItemToOrder.__typename === 'Order') {
      updateTag('cart');
      updateTag('active-order');
      return { success: true, order: result.data.addItemToOrder };
    } else {
      return { success: false, error: result.data.addItemToOrder.message };
    }
  } catch {
    return { success: false, error: 'Failed to add item to cart' };
  }
}
