// ──────────────────────────────────────────────────────────────
// src/swagger/config.ts
// Swagger JSDoc configuration for auto-generated API docs.
// Access the interactive docs at http://localhost:4000/api-docs
// ──────────────────────────────────────────────────────────────

import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Realtime Commerce API",
      version: "1.0.0",
      description:
        "REST API for product browsing, cart management, checkout, and realtime order tracking.",
    },
    servers: [
      {
        url: "http://localhost:4000",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    paths: {
      "/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "email", "password"],
                  properties: {
                    name: { type: "string", example: "Jane Doe" },
                    email: { type: "string", example: "jane@example.com" },
                    password: { type: "string", example: "password123" },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "User created with JWT" },
            409: { description: "Email already registered" },
          },
        },
      },
      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login and receive JWT",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string" },
                    password: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "JWT + user profile" },
            401: { description: "Invalid credentials" },
          },
        },
      },
      "/products": {
        get: {
          tags: ["Catalog"],
          summary: "List products (paginated)",
          parameters: [
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 12 } },
            { name: "category", in: "query", schema: { type: "string" } },
            { name: "search", in: "query", schema: { type: "string" } },
            { name: "sortBy", in: "query", schema: { type: "string", enum: ["price_asc", "price_desc", "newest"] } },
          ],
          responses: { 200: { description: "Paginated product list" } },
        },
      },
      "/products/{id}": {
        get: {
          tags: ["Catalog"],
          summary: "Get product detail",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { 200: { description: "Product" }, 404: { description: "Not found" } },
        },
      },
      "/cart": {
        get: {
          tags: ["Cart"],
          summary: "Get current user's cart",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Cart with items" } },
        },
      },
      "/cart/items": {
        post: {
          tags: ["Cart"],
          summary: "Add item to cart",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["productId", "quantity"],
                  properties: {
                    productId: { type: "string" },
                    quantity: { type: "integer", minimum: 1 },
                  },
                },
              },
            },
          },
          responses: { 201: { description: "Updated cart" } },
        },
      },
      "/checkout": {
        post: {
          tags: ["Orders"],
          summary: "Checkout — create order from cart",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["shippingAddress", "contactPhone"],
                  properties: {
                    shippingAddress: { type: "string" },
                    contactPhone: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Order created" },
            400: { description: "Cart empty" },
            409: { description: "Insufficient stock" },
          },
        },
      },
      "/orders": {
        get: {
          tags: ["Orders"],
          summary: "List user's orders",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Array of orders" } },
        },
      },
      "/orders/{id}": {
        get: {
          tags: ["Orders"],
          summary: "Get single order",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { 200: { description: "Order detail" } },
        },
      },
      "/admin/products": {
        post: {
          tags: ["Admin"],
          summary: "Create product (admin)",
          security: [{ bearerAuth: [] }],
          responses: { 201: { description: "Product created" } },
        },
      },
      "/admin/orders/{id}/status": {
        patch: {
          tags: ["Admin"],
          summary: "Force order status (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["status"],
                  properties: {
                    status: {
                      type: "string",
                      enum: ["PLACED", "PAID", "PACKED", "SHIPPED", "DELIVERED"],
                    },
                  },
                },
              },
            },
          },
          responses: { 200: { description: "Updated order" } },
        },
      },
    },
  },
  apis: [], // we define paths inline above
};

export const swaggerSpec = swaggerJsdoc(options);
