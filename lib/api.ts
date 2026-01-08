const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://transporte-expreso-backend.onrender.com/api';

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Error de conexión' }));
        throw new Error(error.error || 'Error del servidor');
    }

    return response.json();
}

export const authService = {
    async login(phone: string, password: string) {
        const data = await fetchWithAuth('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ phone, password }),
        });
        if (data.user.role !== 'ADMIN') {
            throw new Error('Esta cuenta no es de administrador');
        }
        localStorage.setItem('admin_token', data.token);
        return data;
    },

    logout() {
        localStorage.removeItem('admin_token');
    },

    async getMe() {
        return fetchWithAuth('/auth/me');
    },
};

export const adminService = {
    async getDashboard() {
        return fetchWithAuth('/admin/dashboard');
    },

    async getBuckets() {
        return fetchWithAuth('/admin/buckets');
    },

    async getDelegations() {
        return fetchWithAuth('/admin/delegations');
    },

    async createDelegation(name: string, zone: string) {
        return fetchWithAuth('/admin/delegations', {
            method: 'POST',
            body: JSON.stringify({ name, zone }),
        });
    },

    async createCorridor(name: string, type: string, delegationId: string) {
        return fetchWithAuth('/admin/corridors', {
            method: 'POST',
            body: JSON.stringify({ name, type, delegationId }),
        });
    },

    async createStop(name: string, order: number, latitude: number, longitude: number, corridorId: string) {
        return fetchWithAuth('/admin/stops', {
            method: 'POST',
            body: JSON.stringify({ name, order, latitude, longitude, corridorId }),
        });
    },

    async getDrivers() {
        return fetchWithAuth('/admin/drivers');
    },

    async updateSubscription(driverId: string, active: boolean, expiryDays?: number) {
        return fetchWithAuth(`/admin/drivers/${driverId}/subscription`, {
            method: 'POST',
            body: JSON.stringify({ active, expiryDays }),
        });
    },

    async getRules() {
        return fetchWithAuth('/admin/rules');
    },

    async updateRules(rules: any) {
        return fetchWithAuth('/admin/rules', {
            method: 'PUT',
            body: JSON.stringify(rules),
        });
    },
};
