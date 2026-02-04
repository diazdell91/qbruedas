import { prisma } from '../src';

async function main() {
    // 1. Warehouses
    const warehouses = [
        { name: 'Warehouse East', code: 'WH-EAST' },
        { name: 'Warehouse Central', code: 'WH-CENTER' },
        { name: 'Warehouse West', code: 'WH-WEST' },
    ];

    for (const wh of warehouses) {
        await prisma.warehouse.upsert({
            where: { code: wh.code },
            update: {},
            create: wh,
        });
    }
    console.log('Warehouses seeded');

    // 2. Categories
    const domains = ['AUTO', 'MOTO', 'BIKE'] as const;
    const categoriesData = [
        { name: 'Tires', slug: 'tires' },
        { name: 'Brakes', slug: 'brakes' },
        { name: 'Batteries', slug: 'batteries' },
        { name: 'Oil & Fluids', slug: 'oil-fluids' },
    ];

    // Map to store category IDs for product assigning
    const categoryMap: Record<string, string> = {};

    for (const domain of domains) {
        for (const cat of categoriesData) {
            const slug = cat.slug; // simple slug
            const created = await prisma.category.upsert({
                where: { domain_slug: { domain, slug } },
                update: {},
                create: {
                    name: `${domain} ${cat.name}`,
                    slug,
                    domain,
                    isActive: true
                }
            });
            categoryMap[`${domain}:${slug}`] = created.id;
        }
    }
    console.log('Categories seeded');

    // 3. Brands
    const brandsData = ['Michelin', 'Bosch', 'Shimano', 'Castrol', 'Brembo'];
    const brandMap: Record<string, string> = {};

    for (const bName of brandsData) {
        const slug = bName.toLowerCase();
        const created = await prisma.brand.upsert({
            where: { slug },
            update: {},
            create: { name: bName, slug, isActive: true }
        });
        brandMap[bName] = created.id;
    }
    console.log('Brands seeded');

    // 4. Products (10 demo products)
    // We'll distribute them across domains/brands
    const productsData = [
        { title: 'Pilot Sport 4S', brand: 'Michelin', domain: 'AUTO', cat: 'tires', price: 25000 },
        { title: 'Road 6', brand: 'Michelin', domain: 'MOTO', cat: 'tires', price: 18000 },
        { title: 'Dura-Ace Brake Caliper', brand: 'Shimano', domain: 'BIKE', cat: 'brakes', price: 30000 },
        { title: 'XTR Disc Rotor', brand: 'Shimano', domain: 'BIKE', cat: 'brakes', price: 8000 },
        { title: 'Edge Battery', brand: 'Bosch', domain: 'AUTO', cat: 'batteries', price: 15000 },
        { title: 'PowerPack 500', brand: 'Bosch', domain: 'BIKE', cat: 'batteries', price: 60000 },
        { title: 'GTX Magnatec', brand: 'Castrol', domain: 'AUTO', cat: 'oil-fluids', price: 4500 },
        { title: 'Red Brake Pads', brand: 'Brembo', domain: 'AUTO', cat: 'brakes', price: 12000 },
        { title: 'Moto GP Pads', brand: 'Brembo', domain: 'MOTO', cat: 'brakes', price: 9000 },
        { title: 'City Grip 2', brand: 'Michelin', domain: 'MOTO', cat: 'tires', price: 8500 },
    ];

    for (const [i, p] of productsData.entries()) {
        const slug = `${p.title.toLowerCase().replace(/ /g, '-')}-${p.domain.toLowerCase()}`;
        const sku = `SKU-${p.domain.substring(0, 1)}-${1000 + i}`;

        await prisma.product.upsert({
            where: { slug },
            update: {},
            create: {
                title: p.title,
                slug,
                description: `High quality ${p.title} for your ${p.domain}`,
                status: 'ACTIVE',
                condition: 'NEW',
                brandId: brandMap[p.brand],
                categoryId: categoryMap[`${p.domain}:${p.cat}`],
                variants: {
                    create: {
                        sku,
                        priceCents: p.price,
                        currency: 'USD',
                        status: 'ACTIVE',
                        attributes: { color: 'Black', size: 'Standard' }
                    }
                },
                images: {
                    create: {
                        url: `https://via.placeholder.com/400x400?text=${encodeURIComponent(p.title)}`,
                        sortOrder: 0
                    }
                }
            }
        });
    }
    console.log('Products seeded');


    // 5. Inventory
    // Fetch fresh data
    const allWarehouses = await prisma.warehouse.findMany();
    const allVariants = await prisma.productVariant.findMany();

    const stockLevels: Record<string, number> = {
        'WH-EAST': 100,
        'WH-CENTER': 50,
        'WH-WEST': 10,
    };

    for (const variant of allVariants) {
        for (const wh of allWarehouses) {
            const qty = stockLevels[wh.code] || 0;

            // Upsert Inventory Iterm
            await prisma.inventoryItem.upsert({
                where: { warehouseId_variantId: { warehouseId: wh.id, variantId: variant.id } },
                update: {}, // Don't reset if exists
                create: {
                    warehouseId: wh.id,
                    variantId: variant.id,
                    qtyOnHand: qty,
                    qtyReserved: 0
                }
            });

            // Log movement (Idempotency check: simplified for seed, usually check if exists)
            // For this seed, we'll just create if inventory was just created (approx). 
            // Actually, better to just log it if we want audit, but repeated runs might spam movements.
            // Let's check if movement 'SEED' exists for this combo.
            const existingSeedMove = await prisma.stockMovement.findFirst({
                where: {
                    warehouseId: wh.id,
                    variantId: variant.id,
                    type: 'IN',
                    referenceType: 'SEED'
                }
            });

            if (!existingSeedMove) {
                await prisma.stockMovement.create({
                    data: {
                        warehouseId: wh.id,
                        variantId: variant.id,
                        type: 'IN',
                        qty: qty,
                        referenceType: 'SEED',
                        note: 'Initial Seed'
                    }
                });
            }
        }
    }
    console.log('Inventory seeded');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
