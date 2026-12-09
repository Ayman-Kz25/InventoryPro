const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000/api";

export type AuthUser = {
  id: string;
  name: string;
  username: string;
  role: "admin" | "manager" | "salesman";
  requestedRole?: "manager" | "salesman";
  approvalStatus: "pending" | "approved" | "rejected";
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

let accessToken: string | null = null;
let refreshToken: string | null = null;

let persistTokens: ((tokens: AuthTokens | null) => Promise<void>) | null = null;

let refreshPromise: Promise<boolean> | null = null;

export function setTokenPersistenceHandler(
  handler: (tokens: AuthTokens | null) => Promise<void>,
) {
  persistTokens = handler;
}

export async function setAuthTokens(tokens: AuthTokens | null) {
  accessToken = tokens?.accessToken ?? null;
  refreshToken = tokens?.refreshToken ?? null;

  await persistTokens?.(tokens);
}

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshToken) return false;

  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.data?.accessToken) {
        accessToken = null;
        refreshToken = null;
        await persistTokens?.(null);
        return false;
      }

      const newTokens: AuthTokens = {
        accessToken: result.data.accessToken,
        refreshToken: result.data.refreshToken,
      };

      accessToken = newTokens.accessToken;
      refreshToken = newTokens.refreshToken;

      await persistTokens?.(newTokens);

      return true;
    } catch {
      return false;
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

export async function restoreAuthSession(
  savedRefreshToken: string,
): Promise<boolean> {
  accessToken = null;
  refreshToken = savedRefreshToken;

  return refreshAccessToken();
}

async function sendRequest(
  endpoint: string,
  options: RequestInit,
): Promise<Response> {
  return fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...options.headers,
    },
  });
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  let response = await sendRequest(endpoint, options);

  // Authentication endpoints must not trigger automatic refresh.
  if (response.status === 401 && !endpoint.startsWith("/auth/")) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      response = await sendRequest(endpoint, options);
    }
  }

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result as T;
}

export type ApiProduct = {
  _id?: string;
  id: number;
  name: string;
  category: "Newborn" | "Boys" | "Girls";
  price: number;
  variants: {
    id: number;
    size: string;
    color: string;
    quantity: number;
  }[];
};

export type ApiStockMovement = {
  _id: string;
  productId: number;
  variantId: number;
  productName: string;
  size: string;
  color: string;
  type: "addition" | "sale" | "adjustment" | "return";
  quantityChange: number;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  createdAt: string;
};
