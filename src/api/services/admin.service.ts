import { apiClient } from '../client';
import { type Paste } from '../../types/paste';

export const adminApi = {
    async fetchSuspiciousPastes(passphrase: string): Promise<Paste[]> {
        const response = await apiClient.get<Paste[]>('/paste/suspicious', {
            headers: { Authorization: `Bearer ${passphrase}` },
        });
        return response.data;
    },

    async deletePaste(id: number, passphrase: string): Promise<void> {
        await apiClient.delete(`/paste/${id}`, {
            headers: { Authorization: `Bearer ${passphrase}` },
        });
    },
};
