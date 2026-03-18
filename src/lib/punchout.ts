import { cookies } from 'next/headers';
import { setAuthToken } from './auth';
import { mutate } from './vendure/api';
import { graphql } from '@/graphql';

const PUNCHOUT_SID_COOKIE = 'punchout-sid';

export async function setPunchOutSID(sID: string) {
    const cookieStore = await cookies();
    cookieStore.set(PUNCHOUT_SID_COOKIE, sID, { httpOnly: true, sameSite: 'none', secure: true });
}

export async function getPunchOutSID(): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(PUNCHOUT_SID_COOKIE)?.value;
}

export async function clearPunchOutSID() {
    const cookieStore = await cookies();
    cookieStore.delete(PUNCHOUT_SID_COOKIE);
}

/**
 * Returns the activeOrderInput for PunchOut sessions, or undefined for normal shopping.
 */
export async function getActiveOrderInput() {
    const sID = await getPunchOutSID();
    return sID ? { punchout: { sID } } : undefined;
}

/**
 * Authenticate with PunchCommerce session.
 */
const PunchOutAuthenticateMutation = graphql(`
    mutation PunchOutAuthenticate($sID: String!, $uID: String!) {
        authenticate(input: { punchout: { sID: $sID, uID: $uID } }) {
            __typename
            ... on CurrentUser { id identifier }
            ... on InvalidCredentialsError { errorCode message }
        }
    }
`);

export async function punchOutAuthenticate(sID: string, uID: string) {
    const result = await mutate(PunchOutAuthenticateMutation, { sID, uID });

    const auth = result.data.authenticate;
    if (auth.__typename === 'CurrentUser') {
        if (result.token) {
            await setAuthToken(result.token);
        }
        await setPunchOutSID(sID);
        return { success: true as const };
    }

    return {
        success: false as const,
        error: auth.__typename === 'InvalidCredentialsError' ? auth.message : 'Authentication failed',
    };
}

/**
 * Transfer cart back to PunchCommerce.
 */
const TransferCartMutation = graphql(`
    mutation TransferPunchOutCart($sID: String!) {
        transferPunchOutCart(sID: $sID) { success message }
    }
`);

export async function punchOutTransferCart() {
    const sID = await getPunchOutSID();
    if (!sID) return { success: false, message: 'No PunchOut session' };

    const result = await mutate(TransferCartMutation, { sID }, { useAuthToken: true });
    return result.data.transferPunchOutCart;
}
