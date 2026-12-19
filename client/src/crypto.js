const KEY = "keysmith-vault-key",
  VAULT = "keysmith-vault-id";
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
const un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export function getVaultId() {
  let id = localStorage.getItem(VAULT);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VAULT, id);
  }
  return id;
}
async function getKey() {
  let raw = localStorage.getItem(KEY);
  if (!raw) {
    raw = b64(crypto.getRandomValues(new Uint8Array(32)));
    localStorage.setItem(KEY, raw);
  }
  return crypto.subtle.importKey("raw", un64(raw), "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}
export async function encryptPassword(value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await getKey(),
    new TextEncoder().encode(value),
  );
  return { encryptedPassword: b64(cipher), iv: b64(iv) };
}
export async function decryptPassword(item) {
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: un64(item.iv) },
    await getKey(),
    un64(item.encryptedPassword),
  );
  return new TextDecoder().decode(plain);
}
