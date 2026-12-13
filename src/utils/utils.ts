import { AccountInfo, SilentRequest, AuthenticationResult } from "@azure/msal-browser";

export const rawImageContentType = (name: string): string | undefined => {
    if (/\.cr2$/i.test(name)) return "image/x-canon-cr2";
    if (/\.rw2$/i.test(name)) return "image/x-panasonic-rw2";
    return undefined;
};

export const getAccessToken = (instance: any, accounts: AccountInfo[], tokenRequest: SilentRequest, setToken: (token: string) => void): void => {
    instance.acquireTokenSilent({
        ...tokenRequest
    })
        .then((response: AuthenticationResult) => {
            setToken(response.accessToken);
        })
        .catch((error: any) => {
            console.log("error while getting access token: " + error);
        });
}