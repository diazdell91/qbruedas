"use client";

import { useQuery } from "@apollo/client";
import { gql } from "@/gql";

const GET_ADMIN_CATEGORIES = gql(`
  query GetAdminCategories {
    categories {
      id
      name
      slug
      domain
      isActive
    }
  }
`);

export default function AdminCategoriesPage() {
    const { loading, error, data } = useQuery(GET_ADMIN_CATEGORIES as any);

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Categories</h2>
                <button className="bg-black text-white px-4 py-2 rounded">Create Category</button>
            </div>
            <div className="bg-white rounded shadow text-sm p-4">
                <ul>
                    {data?.categories.map((c: any) => (
                        <li key={c.id} className="p-3 border-b last:border-0 flex justify-between">
                            <div>
                                <span className="font-semibold">{c.name}</span>
                                <span className="ml-2 text-gray-400 text-xs">({c.domain})</span>
                            </div>
                            <span className={c.isActive ? 'text-green-600' : 'text-red-600'}>
                                {c.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
