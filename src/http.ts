export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

interface ApiError {
    error: string;
}

function isApiError(value: unknown): value is ApiError {
    return isRecord(value) && typeof value.error === "string";
}

export async function request<T>(
    url: URL,
    guard: (value: unknown) => value is T,
): Promise<T> {
    let response: Response;
    try {
        response = await fetch(url);
    } catch (error: unknown) {
        const detail = error instanceof Error ? `: ${error.message}` : "";
        throw new Error(`Failed to reach ${url.host}${detail}`);
    }

    let body: unknown;
    try {
        body = await response.json();
    } catch {
        throw new Error(`${url.host} returned invalid JSON (HTTP ${response.status}).`);
    }

    if (isApiError(body)) {
        throw new Error(body.error);
    }

    if (!response.ok) {
        throw new Error(`${url.host} returned HTTP ${response.status}.`);
    }

    if (!guard(body)) {
        throw new Error(`Unexpected response shape from ${url.host}.`);
    }

    return body;
}
