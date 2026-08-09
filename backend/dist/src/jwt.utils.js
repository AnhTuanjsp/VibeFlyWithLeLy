"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.base64url = base64url;
exports.base64urlDecode = base64urlDecode;
exports.signJwt = signJwt;
exports.verifyJwt = verifyJwt;
const crypto = __importStar(require("crypto"));
const JWT_SECRET = process.env.JWT_SECRET || 'baycunglely-secret-key-12345!';
function base64url(str) {
    const buf = typeof str === 'string' ? Buffer.from(str) : str;
    return buf.toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
}
function base64urlDecode(str) {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
        base64 += '=';
    }
    return Buffer.from(base64, 'base64').toString('utf8');
}
function signJwt(payload, expiresInSeconds = 86400) {
    const header = { alg: 'HS256', typ: 'JWT' };
    const headerStr = base64url(JSON.stringify(header));
    const payloadWithExp = {
        ...payload,
        exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
    };
    const payloadStr = base64url(JSON.stringify(payloadWithExp));
    const dataToSign = `${headerStr}.${payloadStr}`;
    const signature = crypto.createHmac('sha256', JWT_SECRET)
        .update(dataToSign)
        .digest();
    const signatureStr = base64url(signature);
    return `${dataToSign}.${signatureStr}`;
}
function verifyJwt(token) {
    try {
        const parts = token.split('.');
        if (parts.length !== 3)
            return null;
        const [headerStr, payloadStr, signatureStr] = parts;
        const dataToSign = `${headerStr}.${payloadStr}`;
        const expectedSignature = crypto.createHmac('sha256', JWT_SECRET)
            .update(dataToSign)
            .digest();
        const expectedSignatureStr = base64url(expectedSignature);
        if (signatureStr !== expectedSignatureStr) {
            return null;
        }
        const payload = JSON.parse(base64urlDecode(payloadStr));
        if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }
        return payload;
    }
    catch (e) {
        return null;
    }
}
//# sourceMappingURL=jwt.utils.js.map