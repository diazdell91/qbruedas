import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { prisma } from '@repo/db';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';

dotenv.config();

import { typeDefs } from './schema';
import { resolvers } from './resolvers';

const app = express();
const port = 4000;

// Setup Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

async function main() {
  await server.start();

  // Middleware
  // Note: Stripe webhook needs raw body, so we apply JSON parser globally but maybe handle raw later if needed?
  // Actually, expressMiddleware expects json.
  // For Stripe, we usually add a route BEFORE body-parser json, or use verify on json.
  // For this sprint (Mock Stripe / Simple), we'll stick to JSON for GraphQL and BodyParser for now.
  // If we need raw body for stripe signature, we use `express.raw({type: 'application/json'})` specific to that route.

  app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
  }));
  app.use(express.json());

  // GraphQL Endpoint
  app.use('/graphql', expressMiddleware(server, {
    context: async ({ req }) => {
      const token = req.headers['x-admin-token'] || '';
      let guestSessionId = req.headers['x-guest-session-id'] || '';

      if (!guestSessionId && req.headers.cookie) {
        const cookies = req.headers.cookie.split(';').reduce((acc: any, cookie: string) => {
          const [k, v] = cookie.trim().split('=');
          acc[k] = v;
          return acc;
        }, {});
        guestSessionId = cookies['guest-session-id'];
      }

      // Extract userId from Authorization header (Bearer token)
      let userId: string | null = null;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const accessToken = authHeader.substring(7);
        try {
          const { verifyAccessToken } = await import('./lib/jwt');
          const payload = verifyAccessToken(accessToken);
          if (payload) {
            userId = payload.userId;
          }
        } catch (error) {
          // Invalid token, ignore
        }
      }

      // Get IP address
      const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress || 'unknown';

      return { token, guestSessionId, userId, ip };
    },
  }));

  // Stripe Webhook Endpoint
  app.post('/stripe/webhook', async (req, res) => {
    const event = req.body;
    const eventId = event.id;
    const eventType = event.type;

    try {
      // Idempotency Check
      const existingEvent = await prisma.webhookEvent.findUnique({ where: { eventId } });
      if (existingEvent) {
        console.log(`Event ${eventId} already processed.`);
        // Need to return void or response? Express handler returns void usually but response methods.
        // Fix TS error: Handler returns void.
        res.status(200).send({ received: true });
        return;
      }

      // Persist Event Log
      await prisma.webhookEvent.create({
        data: {
          provider: 'STRIPE',
          eventId: eventId,
          type: eventType,
          payload: event // Store simplified? For now full body is fine if DB supports JSONB
        }
      });

      // Logic
      if (eventType === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        const providerRef = paymentIntent.id;

        // 1. Find Payment
        const payment = await prisma.payment.findUnique({ where: { providerRef } });
        if (payment && payment.status !== 'PAID') {
          // 2. Mark Payment PAID
          await prisma.payment.update({
            where: { id: payment.id },
            data: { status: 'PAID' }
          });

          // 3. Mark Order PAID
          const order = await prisma.order.update({
            where: { id: payment.orderId },
            data: { status: 'PAID' } // status defined twice? Just once 'PAID'
          });

          // 4. Commit Inventory (Integrate with previous logic if exists, or do DB commit)
          // For Sprint 4 simple flow: Using Prisma update on Order is enough to "capture" the state.
          // Inventory Reservation should be "committed" or "released". 
          // If we use Redis reservations, we might want to delete keys so they don't expire/release?
          // Or better: Use `StockMovement` to permanently deduct stock.
          if (order.reservationId) {
            // Optionally clear Redis key or let it expire (since we have hard record now)
            // Important: Record stock OUT
            const orderItems = await prisma.orderItem.findMany({ where: { orderId: order.id } });

            // Using transaction for stock movements
            await prisma.$transaction(
              orderItems.map(item => prisma.stockMovement.create({
                data: {
                  warehouseId: order.warehouseId || '', // Should have logic to get warehouse from reservation or order
                  variantId: item.variantId,
                  type: 'OUT',
                  qty: item.qty,
                  referenceType: 'ORDER',
                  referenceId: order.id
                }
              }))
            );

            // Update InventoryItem qtyOnHand
            // This loop is not efficient for many items but ok for sprint.
            for (const item of orderItems) {
              if (order.warehouseId)
                await prisma.inventoryItem.update({
                  where: { warehouseId_variantId: { warehouseId: order.warehouseId, variantId: item.variantId } },
                  data: { qtyOnHand: { decrement: item.qty } }
                });
            }
          }

          console.log(`Order ${order.orderNumber} PAID`);
        }
      }

      // Mark event as processed (optional update)
      await prisma.webhookEvent.update({
        where: { eventId },
        data: { processedAt: new Date() }
      });

      res.status(200).send({ received: true });
    } catch (err: any) {
      console.error(`Webhook Error: ${err.message}`);
      res.status(400).send(`Webhook Error: ${err.message}`);
    }
  });

  app.listen(port, () => {
    console.log(`🚀  Server ready at: http://localhost:${port}/graphql`);
    console.log(`💳  Webhook ready at: http://localhost:${port}/stripe/webhook`);
  });
}

main();
