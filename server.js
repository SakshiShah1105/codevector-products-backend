const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.get("/", (req, res) => {
  res.json({
    message: "CodeVector Product API Running",
    endpoints: {
      products: "/products",
      example: "/products?limit=20&category=Electronics",
    },
  });
});

// GET /products?limit=20&category=Electronics&cursor=created_at|id
app.get("/products", async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const category = req.query.category || null;
    const cursor = req.query.cursor || null;

    const values = [];
    const conditions = [];

    if (category) {
      values.push(category);
      conditions.push(`category = $${values.length}`);
    }

    if (cursor) {
      const [cursorCreatedAt, cursorId] = cursor.split("|");

      if (!cursorCreatedAt || !cursorId) {
        return res.status(400).json({
          error: "Invalid cursor format",
        });
      }

      values.push(cursorCreatedAt);
      values.push(cursorId);

      conditions.push(
        `(created_at, id) < ($${values.length - 1}, $${values.length})`
      );
    }

    values.push(limit + 1);

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const query = `
      SELECT id, name, category, price, created_at, updated_at
      FROM products
      ${whereClause}
      ORDER BY created_at DESC, id DESC
      LIMIT $${values.length}
    `;

    const result = await pool.query(query, values);

    const hasMore = result.rows.length > limit;
    const products = result.rows.slice(0, limit);

    const lastProduct = products[products.length - 1];

    const nextCursor =
      hasMore && lastProduct
        ? `${lastProduct.created_at.toISOString()}|${lastProduct.id}`
        : null;

    res.json({
      data: products,
      pagination: {
        limit,
        hasMore,
        nextCursor,
      },
      filter: {
        category,
      },
    });
  } catch (err) {
    console.error("Products API Error:", err);
    res.status(500).json({
      error: "Something went wrong while fetching products",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});