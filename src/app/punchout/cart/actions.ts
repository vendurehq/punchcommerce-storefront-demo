'use server';

import { punchOutTransferCart } from '@/lib/punchout';
import { updateTag } from 'next/cache';

export async function transferCart() {
    const result = await punchOutTransferCart();
    if (result.success) {
        updateTag('cart');
        updateTag('active-order');
    }
    return result;
}
