import { prisma, Prisma } from '@repo/db';

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'secure-token';

function ensureAdmin(context: any) {
    const token = context.token;
    if (token !== ADMIN_TOKEN) {
        throw new Error('Unauthorized');
    }
}

import { redis, getReservedQuantity, KEY_PREFIX } from './lib/redis';
import { v4 as uuidv4 } from 'uuid';
import { authResolvers } from './resolvers/auth';

export const resolvers = {
    Query: {
        ...authResolvers.Query,
        health: () => ({ ok: true, version: '1.0.0' }),
        warehouses: () => prisma.warehouse.findMany(),

        categories: async (_: any, { domain, parentId }: { domain?: any, parentId?: string }) => {
            return prisma.category.findMany({
                where: {
                    domain: domain || undefined,
                    parentId: parentId || undefined, // undefined means ignore filter, null means find root.
                    // If parentId is explicitly null in GQL, context might depend. 
                    // For now let's assume if parentId is passed as null/undefined we fetch all match domain.
                    // Wait, if parentId is nullable, usually we want roots.
                    // Let's implement: if parentId provided, filter by it. If not, and domain absent, return all.
                    isActive: true,
                },
                orderBy: { sortOrder: 'asc' }
            });
        },

        brands: () => prisma.brand.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),

        products: async (_: any, { filters, paging, sort }: any) => {
            const page = paging?.page || 1;
            const pageSize = paging?.pageSize || 20;
            const skip = (page - 1) * pageSize;

            const where: Prisma.ProductWhereInput = {
                status: 'ACTIVE',
            };

            if (filters?.domain) where.category = { domain: filters.domain };
            if (filters?.categoryId) where.categoryId = filters.categoryId;
            if (filters?.brandId) where.brandId = filters.brandId;
            if (filters?.q) {
                where.OR = [
                    { title: { contains: filters.q, mode: 'insensitive' } },
                    { description: { contains: filters.q, mode: 'insensitive' } },
                ];
            }
            if (filters?.priceMin !== undefined || filters?.priceMax !== undefined) {
                where.variants = {
                    some: {
                        priceCents: {
                            gte: filters.priceMin,
                            lte: filters.priceMax
                        }
                    }
                };
            }

            const [items, total] = await Promise.all([
                prisma.product.findMany({
                    where,
                    include: { brand: true, category: true, variants: true, images: { orderBy: { sortOrder: 'asc' } } },
                    skip,
                    take: pageSize,
                    orderBy: { createdAt: 'desc' }, // Simple default sort
                }),
                prisma.product.count({ where }),
            ]);

            return { items, total, page, pageSize };
        },

        productBySlug: (_: any, { slug }: { slug: string }) => {
            return prisma.product.findUnique({
                where: { slug },
                include: { brand: true, category: true, variants: true, images: { orderBy: { sortOrder: 'asc' } } }
            });
        },

        variantBySku: (_: any, { sku }: { sku: string }) => {
            return prisma.productVariant.findUnique({
                where: { sku }
            });
        },

        inventoryByVariant: async (_: any, { variantId }: { variantId: string }) => {
            const inventory = await prisma.inventoryItem.findMany({
                where: { variantId },
                include: { warehouse: true, variant: true }
            });

            // Calculate availability with Redis
            return await Promise.all(inventory.map(async (item) => {
                const reserved = await getReservedQuantity(item.warehouseId, item.variantId);
                return {
                    ...item,
                    available: Math.max(0, item.qtyOnHand - item.qtyReserved - reserved)
                };
            }));
        },


        productAvailability: async (_: any, { productId }: { productId: string }) => {
            const variants = await prisma.productVariant.findMany({
                where: { productId },
                include: { inventoryItems: { include: { warehouse: true } } }
            });

            const byWarehouseMap: Record<string, { warehouseId: string, warehouseName: string, qty: number }> = {};

            for (const v of variants) {
                for (const item of v.inventoryItems) {
                    const reserved = await getReservedQuantity(item.warehouseId, item.variantId);
                    const avail = Math.max(0, item.qtyOnHand - item.qtyReserved - reserved);

                    if (!byWarehouseMap[item.warehouseId]) {
                        byWarehouseMap[item.warehouseId] = {
                            warehouseId: item.warehouseId,
                            warehouseName: item.warehouse.name,
                            qty: 0
                        };
                    }
                    byWarehouseMap[item.warehouseId].qty += avail;
                }
            }

            const byWarehouse = Object.values(byWarehouseMap);
            const totalAvailable = byWarehouse.reduce((sum, w) => sum + w.qty, 0);

            return {
                totalAvailable,
                inStock: totalAvailable > 0,
                byWarehouse
            };
        },

        myCart: async (_: any, __: any, context: any) => {
            const guestId = context.guestSessionId;
            if (!guestId) return null;
            const cart = await prisma.cart.findUnique({ where: { guestSessionId: guestId } });
            if (!cart) return null;
            return getCartResponse(cart.id);
        },

        checkoutSession: async (_: any, __: any, context: any) => {
            const guestId = context.guestSessionId;
            if (!guestId) return null;
            const cart = await prisma.cart.findUnique({
                where: { guestSessionId: guestId },
                include: { checkoutSession: true }
            });
            if (!cart?.checkoutSession) return null;
            return getCheckoutResponse(cart.checkoutSession.id);
        },

        order: async (_: any, { id }: any, context: any) => {
            const order = await prisma.order.findUnique({
                where: { id },
                include: { items: true }
            });
            return order;
        }
    },

    Mutation: {
        ...authResolvers.Mutation,
        adminUpsertCategory: async (_: any, { input }: any, context: any) => {
            ensureAdmin(context);
            const { id, ...data } = input;
            if (id) {
                return prisma.category.update({ where: { id }, data });
            }
            return prisma.category.create({ data: { ...data, isActive: true } });
        },

        adminUpsertBrand: async (_: any, { input }: any, context: any) => {
            ensureAdmin(context);
            const { id, ...data } = input;
            if (id) {
                return prisma.brand.update({ where: { id }, data });
            }
            return prisma.brand.create({ data: { ...data, isActive: true } });
        },

        adminUpsertProduct: async (_: any, { input }: any, context: any) => {
            ensureAdmin(context);
            const { id, variants, images, ...data } = input;

            // Simple logic: Create/Update product, then handle variants/images
            // For sprint 1 simplifiction: direct create or basics

            let product;
            if (id) {
                product = await prisma.product.update({ where: { id }, data });
            } else {
                product = await prisma.product.create({ data });
            }

            // Sync variants (very basic: create new ones, update existing by SKU not handled deeply for sync here)
            // Usually would verify SKU. For now, let's just create provided ones if not exist.
            // Or wipe and replace? Too destructive.
            // Let's iterate.
            for (const v of variants) {
                if (v.id) {
                    await prisma.productVariant.update({ where: { id: v.id }, data: { ...v } });
                } else {
                    await prisma.productVariant.create({
                        data: { ...v, productId: product.id, currency: 'USD' }
                    });
                }
            }

            // Images
            if (images && images.length > 0) {
                // Just add them
                for (const [i, url] of images.entries()) {
                    await prisma.productImage.create({
                        data: { productId: product.id, url, sortOrder: i }
                    });
                }
            }

            return prisma.product.findUnique({
                where: { id: product.id },
                include: { brand: true, category: true, variants: true, images: true }
            });
        },

        adminAddProductImage: async (_: any, { productId, url, sortOrder }: any, context: any) => {
            ensureAdmin(context);
            return prisma.productImage.create({
                data: { productId, url, sortOrder: sortOrder || 0 }
            });
        },

        adminDeleteProductImage: async (_: any, { id }: any, context: any) => {
            ensureAdmin(context);
            await prisma.productImage.delete({ where: { id } });
            return true;
        },

        adminAdjustStock: async (_: any, { warehouseId, variantId, delta, note }: any, context: any) => {
            ensureAdmin(context);

            return await prisma.$transaction(async (tx) => {
                const item = await tx.inventoryItem.findUnique({
                    where: { warehouseId_variantId: { warehouseId, variantId } }
                });

                // Create if not exists (upsert logic basically) or fail? Inventory should exist via seed or product creation.
                // Let's assume it exists for now or create.
                if (!item) {
                    if (delta < 0) throw new Error("Cannot decrease stock of non-existent item");
                    await tx.inventoryItem.create({
                        data: { warehouseId, variantId, qtyOnHand: delta }
                    });
                } else {
                    if (item.qtyOnHand + delta < 0) throw new Error("Insufficient stock");
                    await tx.inventoryItem.update({
                        where: { id: item.id },
                        data: { qtyOnHand: { increment: delta } }
                    });
                }

                await tx.stockMovement.create({
                    data: {
                        warehouseId, variantId, qty: Math.abs(delta),
                        type: delta > 0 ? 'ADJUST' : 'ADJUST', // Could match IN/OUT but user requested ADJUST.
                        referenceType: 'MANUAL',
                        note: note || 'Admin Adjustment'
                    }
                });

                return true;
            });
        },

        adminTransferStock: async (_: any, { fromWarehouseId, toWarehouseId, variantId, qty }: any, context: any) => {
            ensureAdmin(context);
            if (qty <= 0) throw new Error("Quantity must be positive");

            return await prisma.$transaction(async (tx) => {
                const fromItem = await tx.inventoryItem.findUnique({
                    where: { warehouseId_variantId: { warehouseId: fromWarehouseId, variantId } }
                });

                if (!fromItem || fromItem.qtyOnHand < qty) throw new Error("Insufficient source stock");

                await tx.inventoryItem.update({
                    where: { id: fromItem.id },
                    data: { qtyOnHand: { decrement: qty } }
                });

                await tx.stockMovement.create({
                    data: {
                        warehouseId: fromWarehouseId, variantId, qty,
                        type: 'TRANSFER_OUT', referenceType: 'TRANSFER'
                    }
                });

                await tx.inventoryItem.upsert({
                    where: { warehouseId_variantId: { warehouseId: toWarehouseId, variantId } },
                    update: { qtyOnHand: { increment: qty } },
                    create: { warehouseId: toWarehouseId, variantId, qtyOnHand: qty }
                });

                await tx.stockMovement.create({
                    data: {
                        warehouseId: toWarehouseId, variantId, qty,
                        type: 'TRANSFER_IN', referenceType: 'TRANSFER'
                    }
                });

                return true;
            });
        },


        reserveInventory: async (_: any, { input }: any) => {
            const { cartId, warehouseId, items } = input;
            const reservationId = uuidv4();
            const ttlSeconds = 60 * 15; // 15 mins

            // Naive check and set. For strict safety, use LUA script.
            // For this sprint, we'll check SQL available + Redis available.

            for (const item of items) {
                const dbItem = await prisma.inventoryItem.findUnique({
                    where: { warehouseId_variantId: { warehouseId, variantId: item.variantId } }
                });
                if (!dbItem) throw new Error(`Item not found in warehouse`);

                const currentRedisReserved = await getReservedQuantity(warehouseId, item.variantId);
                const available = dbItem.qtyOnHand - dbItem.qtyReserved - currentRedisReserved;

                if (available < item.qty) {
                    throw new Error(`Insufficient stock for variant ${item.variantId}`);
                }

                // Reserve in Redis (optional in dev)
                try {
                    const key = `${KEY_PREFIX}${warehouseId}:${item.variantId}:${reservationId}`;
                    await redis.setex(key, ttlSeconds, item.qty.toString());
                } catch (error) {
                    console.warn('⚠️  Redis not available, skipping reservation (dev mode)');
                }
            }

            return {
                success: true,
                reservationId,
                expiresAt: new Date(Date.now() + ttlSeconds * 1000).toISOString()
            };
        },

        // Cart Mutations
        addToCart: async (_: any, { variantId, qty }: any, context: any) => {
            const guestId = context.guestSessionId;
            if (!guestId) throw new Error("Guest session ID required");

            const variant = await prisma.productVariant.findUnique({
                where: { id: variantId },
                include: { product: true }
            });
            if (!variant) throw new Error("Variant not found");

            // Ensure Cart
            let cart = await prisma.cart.findUnique({ where: { guestSessionId: guestId } });
            if (!cart) {
                cart = await prisma.cart.create({
                    data: { guestSessionId: guestId, currency: 'USD', status: 'ACTIVE' }
                });
            }

            // Check if item exists
            const existingItem = await prisma.cartItem.findUnique({
                where: { cartId_variantId: { cartId: cart.id, variantId } }
            });

            if (existingItem) {
                await prisma.cartItem.update({
                    where: { id: existingItem.id },
                    data: { qty: { increment: qty } }
                });
            } else {
                await prisma.cartItem.create({
                    data: {
                        cartId: cart.id,
                        variantId,
                        qty,
                        unitPriceCentsSnapshot: variant.priceCents,
                        titleSnapshot: variant.product.title,
                        skuSnapshot: variant.sku
                    }
                });
            }

            return getCartResponse(cart.id);
        },

        updateCartItem: async (_: any, { cartItemId, qty }: any, context: any) => {
            const guestId = context.guestSessionId;
            // Basic ownership check: find item, check cart's guestId
            const item = await prisma.cartItem.findUnique({
                where: { id: cartItemId },
                include: { cart: true }
            });

            if (!item || item.cart.guestSessionId !== guestId) throw new Error("Item not found or access denied");

            if (qty <= 0) {
                await prisma.cartItem.delete({ where: { id: cartItemId } });
            } else {
                await prisma.cartItem.update({
                    where: { id: cartItemId },
                    data: { qty }
                });
            }

            return getCartResponse(item.cart.id);
        },

        removeCartItem: async (_: any, { cartItemId }: any, context: any) => {
            const guestId = context.guestSessionId;
            const item = await prisma.cartItem.findUnique({
                where: { id: cartItemId },
                include: { cart: true }
            });

            if (!item || item.cart.guestSessionId !== guestId) throw new Error("Item not found or access denied");

            await prisma.cartItem.delete({ where: { id: cartItemId } });
            return getCartResponse(item.cart.id);
        },

        clearCart: async (_: any, __: any, context: any) => {
            const guestId = context.guestSessionId;
            if (!guestId) return false;

            const cart = await prisma.cart.findUnique({ where: { guestSessionId: guestId } });
            if (cart) {
                await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
            }
            return true;
        },

        // Checkout Mutations
        startCheckout: async (_: any, __: any, context: any) => {
            const guestId = context.guestSessionId;
            if (!guestId) throw new Error("Session required");

            const cart = await prisma.cart.findUnique({ where: { guestSessionId: guestId } });
            if (!cart) throw new Error("Cart empty"); // Or create, but typically checkout needs items.

            let session = await prisma.checkoutSession.findUnique({ where: { cartId: cart.id } });
            if (!session) {
                session = await prisma.checkoutSession.create({
                    data: {
                        cartId: cart.id,
                        step: 'BENEFICIARY',
                        expiresAt: new Date(Date.now() + 1000 * 60 * 60) // 1 hour
                    }
                });
            }
            return getCheckoutResponse(session.id);
        },

        setBeneficiary: async (_: any, { input }: any, context: any) => {
            // Create beneficiary linked to nothing mostly, or link to session?
            // Model: Beneficiary (userId?).
            // Let's create a beneficiary and return it.
            // We can link it to the cart indirectly or just return ID.
            const beneficiary = await prisma.beneficiary.create({
                data: {
                    fullName: input.fullName,
                    phone: input.phone,
                    phoneAlt: input.phoneAlt,
                    notes: input.notes,
                    isDefault: true // First one
                }
            });
            return beneficiary;
        },

        addAddress: async (_: any, { input }: any, context: any) => {
            const address = await prisma.address.create({
                data: {
                    beneficiaryId: input.beneficiaryId,
                    country: input.country || 'USA',
                    state: input.state,
                    city: input.city,
                    addressLine1: input.addressLine1,
                    postalCode: input.postalCode
                }
            });
            return address;
        },

        selectBeneficiary: async (_: any, { beneficiaryId, addressId }: any, context: any) => {
            const guestId = context.guestSessionId;
            const cart = await prisma.cart.findUnique({ where: { guestSessionId: guestId } });
            if (!cart) throw new Error("No cart");

            await prisma.checkoutSession.upsert({
                where: { cartId: cart.id },
                update: { selectedBeneficiaryId: beneficiaryId, selectedAddressId: addressId, step: 'FULFILLMENT' },
                create: { cartId: cart.id, selectedBeneficiaryId: beneficiaryId, selectedAddressId: addressId, step: 'FULFILLMENT' }
            });

            const session = await prisma.checkoutSession.findUnique({ where: { cartId: cart.id } });
            return getCheckoutResponse(session!.id);
        },

        setFulfillment: async (_: any, { method, warehouseId }: any, context: any) => {
            const guestId = context.guestSessionId;
            const cart = await prisma.cart.findUnique({ where: { guestSessionId: guestId } });
            if (!cart) throw new Error("No cart");

            // Validation
            if (method === 'PICKUP' && !warehouseId) throw new Error("Warehouse required for pickup");

            // If delivery, auto-select a warehouse (e.g. Central) if not provided
            // For Sprint 3 simplify: Delivery = Central
            let finalWhId = warehouseId;
            if (method === 'DELIVERY' && !finalWhId) {
                const central = await prisma.warehouse.findFirst({ where: { code: 'WH-CENTER' } });
                finalWhId = central?.id;
            }

            await prisma.checkoutSession.update({
                where: { cartId: cart.id },
                data: {
                    deliveryMethod: method,
                    selectedWarehouseId: finalWhId,
                    step: 'REVIEW'
                }
            });

            const session = await prisma.checkoutSession.findUnique({ where: { cartId: cart.id } });
            return getCheckoutResponse(session!.id);
        },

        reserveForCheckout: async (_: any, __: any, context: any) => {
            const guestId = context.guestSessionId;
            const cart = await prisma.cart.findUnique({
                where: { guestSessionId: guestId },
                include: { items: true, checkoutSession: true }
            });
            if (!cart || !cart.checkoutSession) throw new Error("Invalid session");

            const session = cart.checkoutSession;
            if (!session.selectedWarehouseId) throw new Error("Warehouse not selected");

            // Reuse logic via internal call or duplicated logic
            // Let's duplicate for clarity and specific behavior (linking reservationId to session)

            const reservationId = uuidv4();
            const ttlSeconds = 60 * 15;

            for (const item of cart.items) {
                const key = `${KEY_PREFIX}${session.selectedWarehouseId}:${item.variantId}:${reservationId}`;

                // Check avail
                const dbItem = await prisma.inventoryItem.findUnique({
                    where: { warehouseId_variantId: { warehouseId: session.selectedWarehouseId, variantId: item.variantId } }
                });
                if (!dbItem) throw new Error(`Item ${item.skuSnapshot} not available at selected warehouse`);

                const reserved = await getReservedQuantity(session.selectedWarehouseId, item.variantId);
                const available = dbItem.qtyOnHand - dbItem.qtyReserved - reserved;

                if (available < item.qty) throw new Error(`Insufficient stock for ${item.titleSnapshot}`);

                await redis.setex(key, ttlSeconds, item.qty.toString());
            }

            // Update session
            await prisma.checkoutSession.update({
                where: { id: session.id },
                data: {
                    reservationId: reservationId,
                    step: 'PAYMENT'
                }
            });

            return getCheckoutResponse(session.id);
        },

        cancelCheckout: async (_: any, __: any, context: any) => {
            const guestId = context.guestSessionId;
            const cart = await prisma.cart.findUnique({
                where: { guestSessionId: guestId },
                include: { checkoutSession: true }
            });

            if (cart?.checkoutSession?.reservationId) {
                // Release Redis logic: Pattern `inv:resv:*:*:reservationId`
                // Using KEYS is slow in prod, better if we stored keys in a Set.
                // For Sprint 2/3 dev: keys scan is acceptable or we assume we know the warehouse/items?
                // We know the warehouse and items if we didn't wipe them.
                // Ideally we stored keys in a set `resv:{id}:keys`.
                // Let's do a KEYS scan for now (dev/demo).
                const pattern = `${KEY_PREFIX}*:*:${cart.checkoutSession.reservationId}`;
                const keys = await redis.keys(pattern);
                if (keys.length > 0) await redis.del(...keys);

                await prisma.checkoutSession.update({
                    where: { id: cart.checkoutSession.id },
                    data: { reservationId: null, step: 'REVIEW' } // Go back to review
                });
            }
            return true;
        },

        createOrderFromCheckout: async (_: any, __: any, context: any) => {
            const guestId = context.guestSessionId;
            const cart = await prisma.cart.findUnique({
                where: { guestSessionId: guestId },
                include: {
                    items: { include: { variant: { include: { product: true } } } },
                    checkoutSession: true
                }
            });

            if (!cart || !cart.checkoutSession) throw new Error("No active checkout session");
            const session = cart.checkoutSession;

            if (!session.reservationId) throw new Error("Inventory not reserved");
            if (!session.selectedBeneficiaryId || !session.selectedAddressId) throw new Error("Incomplete checkout info");

            // Check if order already exists for this reservation (Idempotency)
            const existingOrder = await prisma.order.findUnique({ where: { reservationId: session.reservationId } });
            if (existingOrder) return existingOrder;

            // Calculate totals again strictly
            const subtotal = cart.items.reduce((sum, item) => sum + (item.unitPriceCentsSnapshot * item.qty), 0);
            const shipping = 0; // Free for now
            const tax = 0;
            const total = subtotal + shipping + tax;

            // Create Order Transaction
            // Note: We don't delete cart yet, we keep it until PAID.
            const order = await prisma.order.create({
                data: {
                    orderNumber: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    cartId: cart.id,
                    reservationId: session.reservationId,
                    deliveryMethod: session.deliveryMethod!,
                    warehouseId: session.selectedWarehouseId,
                    beneficiaryId: session.selectedBeneficiaryId,
                    addressId: session.selectedAddressId,
                    status: 'PENDING_PAYMENT',
                    subtotalCents: subtotal,
                    shippingCents: shipping,
                    taxCents: tax,
                    totalCents: total,
                    items: {
                        create: cart.items.map(item => ({
                            variantId: item.variantId,
                            qty: item.qty,
                            unitPriceCentsSnapshot: item.unitPriceCentsSnapshot,
                            titleSnapshot: item.titleSnapshot,
                            skuSnapshot: item.skuSnapshot
                        }))
                    }
                },
                include: { items: true }
            });

            return order;
        },



        createStripePaymentIntent: async (_: any, { orderId }: any, context: any) => {
            const order = await prisma.order.findUnique({ where: { id: orderId } });
            if (!order) throw new Error("Order not found");

            // Check if "Paid"
            if (order.status === 'PAID') throw new Error("Order already paid");

            // Create or Get Payment
            // Idempotency key: pi:orderId:total
            const idempotencyKey = `pi:${orderId}:${order.totalCents}`;

            let payment = await prisma.payment.findUnique({ where: { idempotencyKey } });

            // Mock Stripe logic if no secret
            const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY;
            let clientSecret = 'mock_client_secret_' + order.id;
            let providerRef = 'pi_mock_' + order.id;

            if (!payment) {
                payment = await prisma.payment.create({
                    data: {
                        orderId: order.id,
                        provider: 'STRIPE',
                        status: 'INITIATED',
                        amountCents: order.totalCents,
                        idempotencyKey,
                        providerRef
                    }
                });
            } else {
                providerRef = payment.providerRef!;
            }

            return {
                clientSecret,
                providerRef
            };
        }
    },

    Order: {
        items: (parent: any) => prisma.orderItem.findMany({ where: { orderId: parent.id } })
    },

    OrderItem: {
        unitPrice: (parent: any) => parent.unitPriceCentsSnapshot,
        totalPrice: (parent: any) => parent.unitPriceCentsSnapshot * parent.qty
    }
};

async function getCheckoutResponse(sessionId: string) {
    return prisma.checkoutSession.findUnique({
        where: { id: sessionId },
        include: {
            cart: { include: { items: { include: { variant: true } } } },
            selectedWarehouse: true,
            selectedBeneficiary: { include: { addresses: true } },
            selectedAddress: true
        }
    });
}

async function getCartResponse(cartId: string) {
    const cart = await prisma.cart.findUnique({
        where: { id: cartId },
        include: { items: { include: { variant: { include: { product: { include: { images: true } } } } } }, checkoutSession: true }
    });

    if (!cart) return null;

    const subtotal = cart.items.reduce((sum, item) => sum + (item.unitPriceCentsSnapshot * item.qty), 0);
    const itemsCount = cart.items.reduce((sum, item) => sum + item.qty, 0);

    return {
        ...cart,
        items: cart.items.map(item => ({
            ...item,
            unitPrice: item.unitPriceCentsSnapshot,
            totalPrice: item.unitPriceCentsSnapshot * item.qty,
            title: item.titleSnapshot || item.variant?.product?.title || 'Unknown Product',
            sku: item.skuSnapshot || item.variant?.sku || 'N/A'
        })),
        totals: {
            subtotal,
            itemsCount
        }
    };
}
