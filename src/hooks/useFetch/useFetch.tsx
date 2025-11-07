import { useState, useCallback } from "react";

type FetchMethod = "GET" | "POST" | "PUT" | "DELETE";
type RequestOptions = {
    method?: FetchMethod;
    body?: unknown;
    headers?: Record<string, string>;
};

export default function useFetch<T = unknown>() {
    const [data, setData] = useState<T | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const request = useCallback(
        async (url: string, options: RequestOptions = {}) => {
            const { method = "GET", body, headers = {} } = options;

            setIsLoading(true);
            setError(null);

            try {
                const res = await fetch(url, {
                    method,
                    headers: {
                        "Content-Type": "application/json",
                        ...headers,
                    },
                    body: body ? JSON.stringify(body) : undefined,
                });

                // --- БЛОК ОБРОБКИ ПОМИЛОК (res.ok === false) ---
                if (!res.ok) {
                    let errorMessage = `Помилка: ${res.status} ${res.statusText}`;
                    try {
                        // Supabase *зазвичай* повертає JSON з деталями помилки
                        const errorBody = await res.json();
                        errorMessage = errorBody.message || errorMessage;
                    } catch (e) {
                        // Якщо тіло помилки було порожнє,
                        // просто використовуємо статус (напр. "404 Not Found")
                    }
                    throw new Error(errorMessage);
                }

                // --- БЛОК ОБРОБКИ УСПІХУ (res.ok === true) ---

                // 💡💡💡 ОСЬ ВИПРАВЛЕННЯ 💡💡💡
                // 201 (Created) (від POST) та 204 (No Content) (від DELETE)
                // часто повертаються з порожнім тілом.
                if (res.status === 201 || res.status === 204) {
                    setData(null); // Успіх, але тіла немає
                    return null;
                }

                // Для всіх інших успішних відповідей (напр. 200 OK з GET)
                // очікуємо отримати JSON.
                const json = (await res.json()) as T;
                setData(json);
                return json;

            } catch (e) {
                setError(e as Error);
                throw e; // Прокидаємо помилку, щоб її зловив .catch() в onSubmit
            } finally {
                setIsLoading(false);
            }
        },
        []
    );

    return { data, isLoading, error, request };
}