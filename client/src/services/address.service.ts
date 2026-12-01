import { toArray, unwrapEnvelope } from "@/lib/api";
import { api } from "@/lib/axios";
import type { Address, AddressInput } from "@/types/address";

export const addressService = {
  async list(): Promise<Address[]> {
    const response = await api.get("/addresses");
    return toArray<Address>(response.data);
  },

  async create(input: AddressInput): Promise<Address> {
    const response = await api.post("/addresses", input);
    return unwrapEnvelope<Address>(response.data);
  },

  async update(id: string, input: AddressInput): Promise<Address> {
    const response = await api.patch(`/addresses/${id}`, input);
    return unwrapEnvelope<Address>(response.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/addresses/${id}`);
  },

  async setDefault(id: string): Promise<void> {
    await api.patch(`/addresses/${id}/default`);
  },
};
