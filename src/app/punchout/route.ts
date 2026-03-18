import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';

const VENDURE_API_URL = process.env.VENDURE_SHOP_API_URL || process.env.NEXT_PUBLIC_VENDURE_SHOP_API_URL;
const AUTH_TOKEN_COOKIE = process.env.VENDURE_AUTH_TOKEN_COOKIE || 'vendure-auth-token';
const PUNCHOUT_SID_COOKIE = 'punchout-sid';

/**
 * Route Handler for PunchOut authentication.
 * PunchCommerce redirects here: GET /punchout?sID=...&uID=...
 */
export async function GET(request: NextRequest) {
    const sID = request.nextUrl.searchParams.get('sID');
    const uID = request.nextUrl.searchParams.get('uID');

    if (!sID || !uID) {
        return NextResponse.json({ error: 'Missing sID or uID parameter' }, { status: 400 });
    }

    // Authenticate with Vendure
    const res = await fetch(VENDURE_API_URL!, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query: `
                mutation PunchOutLogin($sID: String!, $uID: String!) {
                    authenticate(input: { punchout: { sID: $sID, uID: $uID } }) {
                        __typename
                        ... on CurrentUser { id identifier }
                        ... on InvalidCredentialsError { message }
                    }
                }
            `,
            variables: { sID, uID },
        }),
    });

    const json = await res.json();
    const auth = json.data?.authenticate;

    if (auth?.__typename !== 'CurrentUser') {
        const message = auth?.message || 'Authentication failed';
        return NextResponse.json({ error: message }, { status: 401 });
    }

    const vendureToken = res.headers.get('vendure-auth-token');

    // Create an empty order for this PunchOut session so the cart is ready immediately.
    // Without this, the order is only created when the buyer adds the first item.
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (vendureToken) {
        headers['Authorization'] = `Bearer ${vendureToken}`;
    }
    await fetch(VENDURE_API_URL!, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            query: `mutation InitPunchOutCart($activeOrderInput: ActiveOrderInput) {
                setOrderCustomFields(input: {}, activeOrderInput: $activeOrderInput) {
                    __typename
                    ... on Order { id }
                    ... on NoActiveOrderError { message }
                }
            }`,
            variables: { activeOrderInput: { punchout: { sID } } },
        }),
    });

    // Set cookies and redirect to homepage
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
    const response = NextResponse.redirect(new URL('/', baseUrl));

    if (vendureToken) {
        response.cookies.set(AUTH_TOKEN_COOKIE, vendureToken);
    }
    response.cookies.set(PUNCHOUT_SID_COOKIE, sID);

    // Revalidate cart cache so stale data from previous sessions is cleared
    revalidateTag('cart');
    revalidateTag('active-order');

    return response;
}
