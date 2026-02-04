"use client";

import { useQuery } from "@apollo/client";
import { gql } from "@/gql";

const GET_ADMIN_BRANDS = gql(`
  query GetAdminBrands {
    brands {
      id
      name
      slug
      isActive
    }
  }
`);

export default function AdminBrandsPage() {
    const { loading, error, data } = useQuery(GET_ADMIN_BRANDS as any);

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Brands</h2>
                <button className="bg-black text-white px-4 py-2 rounded">Create Brand</button>
            </div>
            <div className="bg-white rounded shadow text-sm p-4">
                <ul>
                    {data?.brands.map((b: any) => (
                        <li key={b.id} className="p-3 border-b last:border-0 flex justify-between">
                            <span className="font-semibold">{b.name}</span>
                            <span className={b.isActive ? 'text-green-600' : 'text-red-600'}>
                                {b.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
