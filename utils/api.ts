import { useAuthStore } from '@/store/auth';

const BASE_URL = 'http://192.168.1.43:8000/api';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function request<T>(method: HttpMethod, path: string, body?: object): Promise<T> {
	const token = useAuthStore.getState().token;

	const response = await fetch(`${BASE_URL}${path}`, {
		method,
		headers: {
			'Content-Type': 'application/json',
			'Accept': 'application/json',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
		body: body ? JSON.stringify(body) : undefined,
	});

	if (!response.ok) {
		const error = await response.json().catch(() => ({}));
		throw new Error(error.message ?? `Error ${response.status}`);
	}

	// 204 No Content no tiene body
	if (response.status === 204) return undefined as T;

	return response.json();
}

export const api = {
	get: <T>(path: string) => request<T>('GET', path),
	post: <T>(path: string, body: object) => request<T>('POST', path, body),
	put: <T>(path: string, body: object) => request<T>('PUT', path, body),
	delete: <T>(path: string) => request<T>('DELETE', path),
};
