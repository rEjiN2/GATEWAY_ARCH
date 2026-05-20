/**
 * Test script to debug RSA decryption issues
 * Run with: tsx test-rsa-decryption.ts
 */

import NodeRSA from "node-rsa";
import { getPrivateKey } from "./src/shared/utils/keyManager";
import { encryptionScheme } from "./src/config/crypto";

// Test data from the error log
const testAlphaXyz = "MXOa26tteehzXdeNdx1HLM4adQfJ3RKRGE5S0M4Ucptm2/9Z4yZYc2o5j3BaJfrgf8v5pqznRoDDC8xy5vikrl87CTj2kui/L0JoftIYBd6Q+eW5onjBnSA9c+ZiKPyBXBIDeI0h2zTz8dt8EVHyGU9g8EwtEEwN7Vy5G95h7iErAzJB3AgRD3I5ONZFMJhGubg3vNgJQvi1ONZBPRtrq6QFeF3q4guWAjIjvcNawDvkA+2/pdLd0L/tV0coGN+UwPUyvfLP0nynW9xXfIVyegDQyQA9EhuJbCzFylXJk9IK3Z5eGpFS0yIwRJM5TA7LgcDUFPp/qjUF5HRt/uyB1Q==";
const testSigmaBlt = "EUihuGmoND9lg2I6q0JpCXU0+X4gPiSdov/ixFgOD+xpVS3SAT7ve1bMnoMh3TCJd9K4M5pLshou9BNZ2Ax3DDTswj6Mfogo6vNcmU/I7LhsXwFQ9FErSQ8zkIHdNytHz+zwVqX8GCJDGypy8xdtDKiFr1afqyHWKy4v1uRkriabighuYk96G/Z8U+xfm9vUdfn+mDcRoiZkeSUqdizDwhoVaY/XPsdvrDu1rxecWAM/LCLaz3EoSARh1gcIH3aKgk02xvB/oM0YodsKht4/74r93ATwp7QNtikHoG9AXKiitsTFV6xA+tm1dfTzgHCk9ORx10K1aJoIwfh4I1IdKg==";

console.log("🧪 Starting RSA Decryption Test\n");

// Test 1: Load private key
console.log("Test 1: Loading private key...");
let privateKey: string;
try {
  privateKey = getPrivateKey();
  console.log("✅ Private key loaded successfully");
  console.log(`   Key length: ${privateKey.length} characters`);
  console.log(`   Key starts with: ${privateKey.substring(0, 30)}...`);
  console.log(`   Key ends with: ...${privateKey.substring(privateKey.length - 30)}`);
} catch (error) {
  console.error("❌ Failed to load private key:", error);
  process.exit(1);
}

// Test 2: Create RSA instance
console.log("\nTest 2: Creating RSA instance...");
let rsa: NodeRSA;
try {
  rsa = new NodeRSA(privateKey);
  console.log("✅ RSA instance created");
  console.log(`   Key size: ${rsa.getKeySize()} bits`);
  console.log(`   Is private: ${rsa.isPrivate()}`);
} catch (error) {
  console.error("❌ Failed to create RSA instance:", error);
  process.exit(1);
}

// Test 3: Set options
console.log("\nTest 3: Setting RSA options...");
try {
  rsa.setOptions({ environment: "browser" });
  rsa.setOptions({ encryptionScheme });
  console.log("✅ RSA options set");
  console.log(`   Encryption scheme: ${encryptionScheme}`);
  console.log(`   Environment: browser`);
} catch (error) {
  console.error("❌ Failed to set RSA options:", error);
  process.exit(1);
}

// Test 4: Verify key components
console.log("\nTest 4: Verifying RSA key components...");
try {
  const keyComponents = rsa.exportKey("components");
  console.log("✅ Key components exported");
  console.log(`   n (modulus) exists: ${!!keyComponents.n}`);
  console.log(`   e (public exponent) exists: ${!!keyComponents.e}`);
  console.log(`   d (private exponent) exists: ${!!keyComponents.d}`);
  console.log(`   p exists: ${!!keyComponents.p}`);
  console.log(`   q exists: ${!!keyComponents.q}`);
  
  if (keyComponents.n) {
    console.log(`   n length: ${keyComponents.n.toString().length}`);
  }
  if (keyComponents.d) {
    console.log(`   d length: ${keyComponents.d.toString().length}`);
  }
} catch (error) {
  console.error("❌ Failed to export key components:", error);
  console.error("   This might indicate the key is not properly loaded");
}

// Test 5: Test decryption with test data
console.log("\nTest 5: Testing decryption with provided encrypted data...");
console.log(`   alphaXyz length: ${testAlphaXyz.length}`);
console.log(`   sigmaBlt length: ${testSigmaBlt.length}`);

// Test alphaXyz
console.log("\n   Testing alphaXyz decryption...");
try {
  const decryptedKey = rsa.decrypt(testAlphaXyz, "utf8");
  console.log("   ✅ alphaXyz decrypted successfully");
  console.log(`   Decrypted length: ${decryptedKey.length}`);
  console.log(`   Decrypted value: ${decryptedKey.substring(0, 50)}...`);
} catch (error) {
  console.error("   ❌ Failed to decrypt alphaXyz:", error);
  if (error instanceof Error) {
    console.error("   Error message:", error.message);
    console.error("   Error stack:", error.stack?.substring(0, 500));
  }
}

// Test sigmaBlt
console.log("\n   Testing sigmaBlt decryption...");
try {
  const decryptedIv = rsa.decrypt(testSigmaBlt, "utf8");
  console.log("   ✅ sigmaBlt decrypted successfully");
  console.log(`   Decrypted length: ${decryptedIv.length}`);
  console.log(`   Decrypted value: ${decryptedIv.substring(0, 50)}...`);
} catch (error) {
  console.error("   ❌ Failed to decrypt sigmaBlt:", error);
  if (error instanceof Error) {
    console.error("   Error message:", error.message);
    console.error("   Error stack:", error.stack?.substring(0, 500));
  }
}

// Test 6: Try creating multiple instances
console.log("\nTest 6: Testing multiple RSA instance creation...");
try {
  for (let i = 0; i < 3; i++) {
    const testRsa = new NodeRSA(privateKey);
    testRsa.setOptions({ environment: "browser", encryptionScheme });
    console.log(`   Instance ${i + 1}: Created successfully`);
    
    try {
      const testDecrypt = testRsa.decrypt(testAlphaXyz, "utf8");
      console.log(`   Instance ${i + 1}: Decryption successful`);
    } catch (e) {
      console.error(`   Instance ${i + 1}: Decryption failed:`, e instanceof Error ? e.message : e);
    }
  }
} catch (error) {
  console.error("   ❌ Failed to create multiple instances:", error);
}

// Test 7: Try different decryption methods
console.log("\nTest 7: Testing different decryption approaches...");

// Method 1: Direct string
console.log("   Method 1: Direct string decryption...");
try {
  const result1 = rsa.decrypt(testAlphaXyz, "utf8");
  console.log("   ✅ Method 1 succeeded");
} catch (e) {
  console.error("   ❌ Method 1 failed:", e instanceof Error ? e.message : e);
}

// Method 2: Buffer from base64
console.log("   Method 2: Buffer from base64...");
try {
  const buffer = Buffer.from(testAlphaXyz, "base64");
  const result2 = rsa.decrypt(buffer, "utf8");
  console.log("   ✅ Method 2 succeeded");
} catch (e) {
  console.error("   ❌ Method 2 failed:", e instanceof Error ? e.message : e);
}

// Method 3: Try with different encoding
console.log("   Method 3: Try with buffer output...");
try {
  const result3 = rsa.decrypt(testAlphaXyz, "buffer");
  console.log("   ✅ Method 3 succeeded, length:", result3.length);
} catch (e) {
  console.error("   ❌ Method 3 failed:", e instanceof Error ? e.message : e);
}

console.log("\n✅ Test script completed");

