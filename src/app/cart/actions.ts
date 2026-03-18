'use server';

import {mutate} from '@/lib/vendure/api';
import {
    RemoveFromCartMutation,
    AdjustCartItemMutation,
    ApplyPromotionCodeMutation,
    RemovePromotionCodeMutation
} from '@/lib/vendure/mutations';
import {updateTag} from 'next/cache';
import {getActiveOrderInput} from '@/lib/punchout';

export async function removeFromCart(lineId: string) {
    const activeOrderInput = await getActiveOrderInput();
    await mutate(RemoveFromCartMutation, {lineId, activeOrderInput}, {useAuthToken: true});
    updateTag('cart');
}

export async function adjustQuantity(lineId: string, quantity: number) {
    const activeOrderInput = await getActiveOrderInput();
    await mutate(AdjustCartItemMutation, {lineId, quantity, activeOrderInput}, {useAuthToken: true});
    updateTag('cart');
}

export async function applyPromotionCode(formData: FormData) {
    const code = formData.get('code') as string;
    if (!code) return;

    await mutate(ApplyPromotionCodeMutation, {couponCode: code}, {useAuthToken: true});
    updateTag('cart');
}

export async function removePromotionCode(formData: FormData) {
    const code = formData.get('code') as string;
    if (!code) return;

    await mutate(RemovePromotionCodeMutation, {couponCode: code}, {useAuthToken: true});
    updateTag('cart');
}
