export declare function base64url(str: string | Buffer): string;
export declare function base64urlDecode(str: string): string;
export declare function signJwt(payload: any, expiresInSeconds?: number): string;
export declare function verifyJwt(token: string): any;
