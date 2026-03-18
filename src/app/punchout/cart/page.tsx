import { redirect } from 'next/navigation';
import { getPunchOutSID } from '@/lib/punchout';
import { query } from '@/lib/vendure/api';
import { graphql } from '@/graphql';
import { TransferCartButton } from './transfer-cart-button';

const PunchOutCartQuery = graphql(`
    query PunchOutCart($activeOrderInput: ActiveOrderInput) {
        activeOrder(activeOrderInput: $activeOrderInput) {
            id
            code
            totalWithTax
            totalQuantity
            lines {
                id
                quantity
                unitPriceWithTax
                linePriceWithTax
                productVariant {
                    id
                    name
                    sku
                    product {
                        name
                        featuredAsset { preview }
                    }
                }
            }
        }
    }
`);

export default async function PunchOutCartPage() {
    const sID = await getPunchOutSID();
    if (!sID) {
        redirect('/');
    }

    const result = await query(PunchOutCartQuery, {
        activeOrderInput: { punchout: { sID } },
    }, { useAuthToken: true });

    const order = result.data.activeOrder;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="space-y-2 mb-8">
                <h1 className="text-3xl font-bold">PunchOut Cart</h1>
                <p className="text-muted-foreground">
                    Review your items and transfer the cart back to your procurement system.
                </p>
            </div>

            {!order || order.lines.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-muted-foreground text-lg">Your cart is empty.</p>
                    <a href="/" className="text-primary underline mt-2 inline-block">
                        Continue shopping
                    </a>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="border rounded-lg divide-y">
                        {order.lines.map((line) => (
                            <div key={line.id} className="flex items-center gap-4 p-4">
                                {line.productVariant.product.featuredAsset?.preview && (
                                    <img
                                        src={line.productVariant.product.featuredAsset.preview + '?preset=thumb'}
                                        alt={line.productVariant.name}
                                        className="w-16 h-16 object-cover rounded"
                                    />
                                )}
                                <div className="flex-1">
                                    <p className="font-medium">{line.productVariant.product.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {line.productVariant.name} &middot; SKU: {line.productVariant.sku}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-medium">
                                        {(line.linePriceWithTax / 100).toFixed(2)}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Qty: {line.quantity} &times; {(line.unitPriceWithTax / 100).toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-between items-center border-t pt-4">
                        <div>
                            <p className="text-lg font-bold">
                                Total: {(order.totalWithTax / 100).toFixed(2)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {order.totalQuantity} item{order.totalQuantity !== 1 ? 's' : ''}
                            </p>
                        </div>
                        <TransferCartButton />
                    </div>
                </div>
            )}
        </div>
    );
}
