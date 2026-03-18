'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { transferCart } from './actions';

export function TransferCartButton() {
    const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const router = useRouter();

    async function handleTransfer() {
        setStatus('loading');
        const result = await transferCart();
        if (result.success) {
            router.push('/punchout/transferred');
        } else {
            setStatus('error');
            setMessage(result.message || 'Transfer failed');
        }
    }

    return (
        <div className="w-full space-y-2">
            <Button
                size="lg"
                className="w-full"
                onClick={handleTransfer}
                disabled={status === 'loading'}
            >
                {status === 'loading' ? 'Transferring...' : 'Transfer to Procurement System'}
            </Button>
            {status === 'error' && (
                <p className="text-destructive text-sm text-center">{message}</p>
            )}
        </div>
    );
}
