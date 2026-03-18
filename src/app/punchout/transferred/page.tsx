import { CheckCircle2 } from 'lucide-react';

export default function PunchOutTransferredPage() {
    return (
        <div className="flex min-h-[60vh] items-center justify-center px-4">
            <div className="text-center space-y-6 max-w-md">
                <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
                <h1 className="text-3xl font-bold">Cart Transferred</h1>
                <p className="text-muted-foreground text-lg">
                    Your shopping cart has been successfully transferred to your procurement system.
                </p>
                <p className="text-muted-foreground">
                    You can close this window now.
                </p>
            </div>
        </div>
    );
}
