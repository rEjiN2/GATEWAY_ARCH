import config from "./config";

export const shouldInitializeCryptoKeys = config.SHOULD_INITIALIZE_CRYPTO_KEYS;
export const rsaKeySize = 2048;
export const encryptionScheme: "pkcs1" = "pkcs1";
export const keysDirectory = "keys";

