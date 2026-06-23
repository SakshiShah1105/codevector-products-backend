const pool = require("./db");

const categories = [
  "Electronics",
  "Fashion",
  "Books",
  "Sports",
  "Home",
  "Beauty",
  "Toys",
  "Grocery",
];

async function seedProducts() {
  try {
    console.log("Seeding started...");

    const totalProducts = 200000;
    const batchSize = 5000;

    for (let start = 0; start < totalProducts; start += batchSize) {
      const values = [];
      const placeholders = [];

      for (let i = 0; i < batchSize; i++) {
        const index = start + i + 1;

        const name = `Product ${index}`;
        const category =
          categories[Math.floor(Math.random() * categories.length)];

        const price = (Math.random() * 5000 + 100).toFixed(2);

        const createdAt = new Date(
          Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)
        );

        const updatedAt = createdAt;

        const p = i * 5;

        placeholders.push(
          `($${p + 1},$${p + 2},$${p + 3},$${p + 4},$${p + 5})`
        );

        values.push(
          name,
          category,
          price,
          createdAt,
          updatedAt
        );
      }

      await pool.query(
        `
        INSERT INTO products
        (name, category, price, created_at, updated_at)
        VALUES ${placeholders.join(",")}
        `,
        values
      );

      console.log(
        `Inserted ${Math.min(
          start + batchSize,
          totalProducts
        )} products`
      );
    }

    console.log("Done!");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedProducts();