import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcrypt";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash("Test1234", 12);

  const tenant = await prisma.tenant.create({
    data: { name: "Test Company" },
  });
  console.log("Created tenant:", tenant.id);

  const user1 = await prisma.user.create({
    data: {
      email: "john@example.com",
      password: hashedPassword,
      name: "John Doe",
      tenantId: tenant.id,
      role: "ADMIN",
    },
  });
  console.log("Created user:", user1.id);

  const user2 = await prisma.user.create({
    data: {
      email: "jane@example.com",
      password: hashedPassword,
      name: "Jane Smith",
      tenantId: tenant.id,
      role: "MEMBER",
    },
  });
  console.log("Created user:", user2.id);

  console.log("\n=== TEST DATA ===");
  console.log("Tenant ID:", tenant.id);
  console.log("User 1 ID:", user1.id);
  console.log("User 2 ID:", user2.id);
  console.log("Password: Test1234");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
