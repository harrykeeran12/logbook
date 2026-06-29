import type { PrismaClient, Owner } from "@prisma/client";

export function createOwnerRepo(prisma: PrismaClient) {
  return {
    async getAll(): Promise<Owner[]> {
      return prisma.owner.findMany({ orderBy: { ownerName: "asc" } });
    },

    async getById(id: string): Promise<Owner | null> {
      return prisma.owner.findUnique({ where: { ownerID: id } });
    },

    async create(data: {
      ownerName: string;
      address: string;
      billingAddress: string;
      telephoneNumber: string;
      emailAddress: string;
      mobileNumber: string;
      accountNumber: string;
    }): Promise<Owner> {
      return prisma.owner.create({ data });
    },

    async update(
      id: string,
      data: {
        ownerName?: string;
        address?: string;
        billingAddress?: string;
        telephoneNumber?: string;
        emailAddress?: string;
        mobileNumber?: string;
        accountNumber?: string;
      },
    ): Promise<Owner> {
      return prisma.owner.update({ where: { ownerID: id }, data });
    },

    async delete(id: string): Promise<Owner> {
      return prisma.owner.delete({ where: { ownerID: id } });
    },
  };
}
