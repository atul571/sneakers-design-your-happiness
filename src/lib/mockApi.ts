import bcrypt from "bcryptjs";

const STORAGE_KEYS = {
  users: "sneaker-studio-users",
  designs: "sneaker-studio-designs",
  token: "sneaker-studio-token",
};

const SECRET = "sneaker-studio-secret";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

interface StoredUser {
  id: string;
  email: string;
  password: string;
}

export type MockDesign = {
  id: string;
  user_id: string;
  product_id: string;
  name: string;
  customizations: Record<string, { color?: string; material?: string }>;
  custom_text?: string;
  tags: string[];
  preview_image?: string;
  created_at: string;
};

export type MockProduct = {
  id: string;
  name: string;
  base_image: string;
  customizable_parts: string[];
  options: {
    colors: string[];
    materials: string[];
  };
};

export type MockColor = {
  id: string;
  name: string;
  hex_code: string;
  category: string;
};

export type MockMaterial = {
  id: string;
  name: string;
  type: string;
  description: string;
};

interface TokenPayload {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

const isBrowser = typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const createId = () => {
  if (typeof globalThis !== "undefined" && typeof globalThis.crypto !== "undefined" && "randomUUID" in globalThis.crypto) {
    return globalThis.crypto.randomUUID();
  }
  return `id-${Math.random().toString(36).slice(2, 10)}-${Date.now()}`;
};

const safeBtoa = (value: string) => {
  if (typeof globalThis !== "undefined" && typeof globalThis.btoa === "function") {
    return globalThis.btoa(value);
  }
  if (typeof Buffer !== "undefined") {
    return Buffer.from(value, "utf-8").toString("base64");
  }
  throw new Error("Base64 encoding not supported in this environment");
};

const safeAtob = (value: string) => {
  if (typeof globalThis !== "undefined" && typeof globalThis.atob === "function") {
    return globalThis.atob(value);
  }
  if (typeof Buffer !== "undefined") {
    return Buffer.from(value, "base64").toString("utf-8");
  }
  throw new Error("Base64 decoding not supported in this environment");
};

const base64UrlEncode = (input: string) =>
  safeBtoa(input).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const base64UrlDecode = (input: string) => {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4;
  const normalized = pad ? padded + "=".repeat(4 - pad) : padded;
  return safeAtob(normalized);
};

const createToken = (payload: Omit<TokenPayload, "iat" | "exp">) => {
  const header = { alg: "HS256", typ: "JWT" };
  const issuedAt = Date.now();
  const tokenPayload: TokenPayload = {
    ...payload,
    iat: issuedAt,
    exp: issuedAt + TOKEN_TTL_MS,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(tokenPayload));
  const signature = base64UrlEncode(`${encodedHeader}.${encodedPayload}.${SECRET}`);

  return `${encodedHeader}.${encodedPayload}.${signature}`;
};

const decodeToken = (token: string): TokenPayload | null => {
  try {
    const [encodedHeader, encodedPayload, signature] = token.split(".");
    if (!encodedHeader || !encodedPayload || !signature) {
      return null;
    }

    const expectedSignature = base64UrlEncode(`${encodedHeader}.${encodedPayload}.${SECRET}`);
    if (signature !== expectedSignature) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload));
    if (payload.exp && Date.now() > payload.exp) {
      return null;
    }

    return payload as TokenPayload;
  } catch (error) {
    console.error("Failed to decode token", error);
    return null;
  }
};

const readStorage = <T>(key: string, fallback: T): T => {
  if (!isBrowser) return fallback;
  const raw = window.localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const writeStorage = <T>(key: string, value: T) => {
  if (!isBrowser) return;
  window.localStorage.setItem(key, JSON.stringify(value));
};

const seedStorage = () => {
  if (!isBrowser) return;

  const existingUsers = readStorage<StoredUser[]>(STORAGE_KEYS.users, []);
  if (existingUsers.length === 0) {
    const seededUsers: StoredUser[] = [
      {
        id: createId(),
        email: "test@example.com",
        password: bcrypt.hashSync("Test1234!", 10),
      },
    ];
    writeStorage(STORAGE_KEYS.users, seededUsers);
  }

  const existingDesigns = readStorage<MockDesign[]>(STORAGE_KEYS.designs, []);
  if (existingDesigns.length === 0) {
    writeStorage(STORAGE_KEYS.designs, []);
  }
};

if (isBrowser) {
  seedStorage();
}

const products: MockProduct[] = [
  {
    id: "air-max-90",
    name: "Air Max 90",
    base_image: "/images/air-max-90.svg",
    customizable_parts: ["upper", "sole", "laces", "swoosh"],
    options: {
      colors: ["#ef4444", "#3b82f6", "#10b981", "#1f2937"],
      materials: ["leather", "canvas"],
    },
  },
  {
    id: "jordan-1",
    name: "Jordan 1",
    base_image: "/images/jordan-1.svg",
    customizable_parts: ["upper", "toe", "heel", "laces"],
    options: {
      colors: ["#f97316", "#a855f7", "#facc15", "#111827"],
      materials: ["leather", "suede"],
    },
  },
  {
    id: "dunk-low",
    name: "Dunk Low",
    base_image: "/images/dunk-low.svg",
    customizable_parts: ["upper", "sole", "swoosh", "laces"],
    options: {
      colors: ["#f472b6", "#22d3ee", "#34d399", "#4b5563"],
      materials: ["canvas", "mesh"],
    },
  },
];

const colors: MockColor[] = [
  { id: "fire-red", name: "Fire Red", hex_code: "#ef4444", category: "warm" },
  { id: "ocean-blue", name: "Ocean Blue", hex_code: "#3b82f6", category: "cool" },
  { id: "forest-green", name: "Forest Green", hex_code: "#10b981", category: "earth" },
  { id: "sunset-orange", name: "Sunset Orange", hex_code: "#f97316", category: "warm" },
  { id: "royal-purple", name: "Royal Purple", hex_code: "#a855f7", category: "bold" },
  { id: "lemon-twist", name: "Lemon Twist", hex_code: "#facc15", category: "bright" },
  { id: "neutral-gray", name: "Neutral Gray", hex_code: "#4b5563", category: "neutral" },
  { id: "midnight", name: "Midnight", hex_code: "#111827", category: "dark" },
  { id: "cotton-white", name: "Cotton White", hex_code: "#f9fafb", category: "neutral" },
  { id: "bubblegum", name: "Bubblegum", hex_code: "#f472b6", category: "bright" },
  { id: "aqua-glow", name: "Aqua Glow", hex_code: "#22d3ee", category: "cool" },
  { id: "electric-lime", name: "Electric Lime", hex_code: "#34d399", category: "bright" },
];

const materials: MockMaterial[] = [
  { id: "leather", name: "Leather", type: "premium", description: "Smooth finish with durable feel." },
  { id: "canvas", name: "Canvas", type: "lightweight", description: "Breathable and flexible fabric." },
  { id: "suede", name: "Suede", type: "luxury", description: "Soft touch with rich texture." },
  { id: "mesh", name: "Mesh", type: "athletic", description: "Performance material with airflow." },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
  async signup(email: string, password: string) {
    await delay(400);
    const normalizedEmail = email.trim().toLowerCase();

    const users = readStorage<StoredUser[]>(STORAGE_KEYS.users, []);
    const existingUser = users.find((user) => user.email === normalizedEmail);
    if (existingUser) {
      throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser: StoredUser = {
      id: createId(),
      email: normalizedEmail,
      password: hashedPassword,
    };

    const updatedUsers = [...users, newUser];
    writeStorage(STORAGE_KEYS.users, updatedUsers);

    const token = createToken({ sub: newUser.id, email: newUser.email });
    if (isBrowser) {
      window.localStorage.setItem(STORAGE_KEYS.token, token);
    }

    return {
      token,
      user: { id: newUser.id, email: newUser.email },
    };
  },

  async login(email: string, password: string) {
    await delay(300);
    const normalizedEmail = email.trim().toLowerCase();

    const users = readStorage<StoredUser[]>(STORAGE_KEYS.users, []);
    const existingUser = users.find((user) => user.email === normalizedEmail);
    if (!existingUser) {
      throw new Error("No account found with that email");
    }

    const isValidPassword = await bcrypt.compare(password, existingUser.password);
    if (!isValidPassword) {
      throw new Error("Incorrect password");
    }

    const token = createToken({ sub: existingUser.id, email: existingUser.email });
    if (isBrowser) {
      window.localStorage.setItem(STORAGE_KEYS.token, token);
    }

    return {
      token,
      user: { id: existingUser.id, email: existingUser.email },
    };
  },

  async logout() {
    await delay(100);
    if (isBrowser) {
      window.localStorage.removeItem(STORAGE_KEYS.token);
    }
  },

  async getCurrentUser() {
    if (!isBrowser) return null;
    const token = window.localStorage.getItem(STORAGE_KEYS.token);
    if (!token) return null;

    const payload = decodeToken(token);
    if (!payload) {
      window.localStorage.removeItem(STORAGE_KEYS.token);
      return null;
    }

    const users = readStorage<StoredUser[]>(STORAGE_KEYS.users, []);
    const existingUser = users.find((user) => user.id === payload.sub);
    if (!existingUser) {
      window.localStorage.removeItem(STORAGE_KEYS.token);
      return null;
    }

    return { id: existingUser.id, email: existingUser.email, token };
  },

  async getProducts(): Promise<MockProduct[]> {
    await delay(250);
    return products;
  },

  async getColors(): Promise<MockColor[]> {
    await delay(200);
    return colors;
  },

  async getMaterials(): Promise<MockMaterial[]> {
    await delay(200);
    return materials;
  },

  async getDesigns(userId: string): Promise<MockDesign[]> {
    await delay(250);
    const designs = readStorage<MockDesign[]>(STORAGE_KEYS.designs, []);
    return designs
      .filter((design) => design.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async saveDesign(payload: {
    userId: string;
    productId: string;
    name: string;
    customizations: Record<string, { color?: string; material?: string }>;
    customText?: string;
    tags: string[];
    previewImage?: string;
  }): Promise<MockDesign> {
    await delay(300);
    const designs = readStorage<MockDesign[]>(STORAGE_KEYS.designs, []);
    const newDesign: MockDesign = {
      id: createId(),
      user_id: payload.userId,
      product_id: payload.productId,
      name: payload.name,
      customizations: payload.customizations,
      custom_text: payload.customText,
      tags: payload.tags,
      preview_image: payload.previewImage,
      created_at: new Date().toISOString(),
    };

    const updatedDesigns = [newDesign, ...designs];
    writeStorage(STORAGE_KEYS.designs, updatedDesigns);
    return newDesign;
  },

  async updateDesign(designId: string, updates: Partial<MockDesign>) {
    await delay(300);
    const designs = readStorage<MockDesign[]>(STORAGE_KEYS.designs, []);
    const updatedDesigns = designs.map((design) =>
      design.id === designId ? { ...design, ...updates, updated_at: new Date().toISOString() } : design
    );
    writeStorage(STORAGE_KEYS.designs, updatedDesigns);
    return updatedDesigns.find((design) => design.id === designId) ?? null;
  },

  async deleteDesign(designId: string) {
    await delay(200);
    const designs = readStorage<MockDesign[]>(STORAGE_KEYS.designs, []);
    const filtered = designs.filter((design) => design.id !== designId);
    writeStorage(STORAGE_KEYS.designs, filtered);
  },

  async getToken() {
    if (!isBrowser) return null;
    return window.localStorage.getItem(STORAGE_KEYS.token);
  },
};

export const mockAuthTokenKey = STORAGE_KEYS.token;
