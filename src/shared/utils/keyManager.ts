import fs from "fs";
import path from "path";
import NodeRSA from "node-rsa";
import {
  shouldInitializeCryptoKeys,
  rsaKeySize,
  keysDirectory,
} from "../../config/crypto";

// Define paths
const keysDir = path.join(__dirname, "..", "..", keysDirectory || "keys");
const privateKeyPath = path.join(keysDir, "private.pem");
const publicKeyPath = path.join(keysDir, "public.pem");

/**
 * Create a new RSA instance with Node.js 22 compatibility
 * @param keySize - RSA key size (default: 2048)
 * @returns Configured NodeRSA instance
 */
function createRSAInstance(keySize: number = 2048): NodeRSA {
  const key = new NodeRSA({ b: keySize });
  key.setOptions({
    encryptionScheme: "pkcs1",
    environment: "browser", // Node.js 22 compatibility
  });
  return key;
}

/**
 * Ensure keys directory exists
 */
function ensureKeysDirectory(): void {
  if (!fs.existsSync(keysDir)) {
    fs.mkdirSync(keysDir, { recursive: true });
    console.log(`✅ Created keys directory: ${keysDir}`);
  }
}

/**
 * Generate RSA key pair and save to files
 */
function generateKeyPair(): { privateKey: string; publicKey: string } {
  try {
    console.log("🔑 Generating RSA key pair...");
    const key = createRSAInstance(rsaKeySize || 2048);

    const privateKey = key.exportKey("private");
    const publicKey = key.exportKey("public");

    fs.writeFileSync(privateKeyPath, privateKey, "utf8");
    fs.writeFileSync(publicKeyPath, publicKey, "utf8");

    console.log("✅ RSA keys generated and saved successfully");
    console.log(`   Private key: ${privateKeyPath}`);
    console.log(`   Public key: ${publicKeyPath}`);

    return { privateKey, publicKey };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("❌ Failed to generate RSA keys:", errorMessage);
    throw error;
  }
}

/**
 * Initialize keys if they don't exist
 */
function initializeKeys(): void {
  ensureKeysDirectory();

  const privateExists = fs.existsSync(privateKeyPath);
  const publicExists = fs.existsSync(publicKeyPath);

  if (!privateExists || !publicExists) {
    if (privateExists || publicExists) {
      console.warn("⚠️  Only one key file exists. Regenerating both keys...");
    }
    generateKeyPair();
  } else {
    console.log("✅ RSA keys already exist");
  }
}

/**
 * Get private key from file
 * @returns Private key content
 */
function getPrivateKey(): string {
  try {
    if (!fs.existsSync(privateKeyPath)) {
      throw new Error(
        `Private key file not found at ${privateKeyPath}. Run initializeKeys() first.`
      );
    }
    const key = fs.readFileSync(privateKeyPath, "utf8");
    
    if (!key || key.trim() === "") {
      throw new Error("Private key file is empty");
    }
    
    return key;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("❌ Failed to read private key:", errorMessage);
    throw error;
  }
}

/**
 * Get public key from file
 * @returns Public key content
 */
function getPublicKey(): string {
  try {
    if (!fs.existsSync(publicKeyPath)) {
      throw new Error(
        `Public key file not found at ${publicKeyPath}. Run initializeKeys() first.`
      );
    }
    const key = fs.readFileSync(publicKeyPath, "utf8");
    
    if (!key || key.trim() === "") {
      throw new Error("Public key file is empty");
    }
    
    return key;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("❌ Failed to read public key:", errorMessage);
    throw error;
  }
}

/**
 * Create RSA instance from private key with Node.js 22 compatibility
 * @returns RSA instance loaded with private key
 */
function getRSAPrivateInstance(): NodeRSA {
  const privateKey = getPrivateKey();
  const rsa = new NodeRSA(privateKey);
  rsa.setOptions({ 
    encryptionScheme: "pkcs1",
    environment: "browser" // Node.js 22 fix
  });
  return rsa;
}

/**
 * Create RSA instance from public key with Node.js 22 compatibility
 * @returns RSA instance loaded with public key
 */
function getRSAPublicInstance(): NodeRSA {
  const publicKey = getPublicKey();
  const rsa = new NodeRSA(publicKey);
  rsa.setOptions({ 
    encryptionScheme: "pkcs1",
    environment: "browser" // Node.js 22 fix
  });
  return rsa;
}

// Auto-initialize keys if configured
if (shouldInitializeCryptoKeys) {
  initializeKeys();
}

export {
  initializeKeys,
  getPrivateKey,
  getPublicKey,
  generateKeyPair,
  createRSAInstance,
  getRSAPrivateInstance,
  getRSAPublicInstance,
};