import { execSync } from "child_process";

const dbUrl = process.env.TEST_DATABASE_URL || "mysql://root:@localhost:3306/planetracker_test";
const url = new URL(dbUrl);
const dbName = url.pathname.slice(1);

try {
  execSync(`mysql -u root -e 'CREATE DATABASE IF NOT EXISTS \`${dbName}\`'`, { stdio: "pipe" });
  console.log(`Test database "${dbName}" ready`);

  execSync(`npx prisma migrate deploy`, {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: dbUrl },
  });
} catch (err) {
  console.error("Failed to set up test database:", err);
  process.exit(1);
}
