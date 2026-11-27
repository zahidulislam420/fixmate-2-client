import { config } from "dotenv";
import { MongoClient } from "mongodb";

config({ path: ".env.local" });

type DemoRole = "customer" | "technician" | "admin";

const accounts: Array<{
  email: string;
  name: string;
  role: DemoRole;
  passwordKey: string;
  phone: string;
  area: string;
  bio: string;
}> = [
  {
    email: "tasnim@fixmate.test",
    name: "Tasnim Ahmed",
    role: "technician",
    passwordKey: "DEMO_TECHNICIAN_ONE_PASSWORD",
    phone: "+1 555 010 1001",
    area: "Mirpur, Dhaka",
    bio: "Appliance and smartphone repair specialist.",
  },
  {
    email: "nayeem@fixmate.test",
    name: "Nayeem Rahman",
    role: "technician",
    passwordKey: "DEMO_TECHNICIAN_TWO_PASSWORD",
    phone: "+1 555 010 1002",
    area: "Dhanmondi, Dhaka",
    bio: "Experienced laptop, TV, and home appliance technician.",
  },
  {
    email: "customer@fixmate.test",
    name: "Alex Morgan",
    role: "customer",
    passwordKey: "DEMO_CUSTOMER_PASSWORD",
    phone: "+1 555 010 1003",
    area: "Mirpur, Dhaka",
    bio: "",
  },
  {
    email: "admin@fixmate.test",
    name: "FixMate Admin",
    role: "admin",
    passwordKey: "DEMO_ADMIN_PASSWORD",
    phone: "",
    area: "",
    bio: "",
  },
];

async function seedAccounts() {
  if (process.env.NODE_ENV === "production" || process.env.FIXMATE_SEED_DEMO_DATA !== "true") {
    throw new Error("Demo seeding is disabled. Set FIXMATE_SEED_DEMO_DATA=true only for a safe development database.");
  }

  const missingPasswords = accounts.filter((account) => {
    const password = process.env[account.passwordKey];
    return !password || password.length < 8;
  });
  if (missingPasswords.length) {
    throw new Error(`Set private passwords of at least 8 characters for: ${missingPasswords.map((account) => account.passwordKey).join(", ")}`);
  }

  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fixmate";
  const client = new MongoClient(uri);
  let closeAuthDatabase: (() => Promise<void>) | undefined;

  try {
    await client.connect();
    const database = client.db();
    const users = database.collection("user");
    const { auth, closeAuthDatabase: closeAuthConnection } = await import("../src/lib/auth-server");
    closeAuthDatabase = closeAuthConnection;

    for (const account of accounts) {
      const email = account.email.toLowerCase();
      const password = process.env[account.passwordKey];
      if (!password || password.length < 8) {
        throw new Error(`Missing a valid private password for ${account.passwordKey}.`);
      }
      const existing = await users.findOne({ email });
      if (!existing) {
        await auth.api.signUpEmail({
          body: {
            email,
            name: account.name,
            password,
            role: account.role === "admin" ? "customer" : account.role,
            phone: account.phone,
            area: account.area,
            bio: account.bio,
          },
        });
      }

      await users.updateOne(
        { email },
        { $set: { name: account.name, role: account.role, phone: account.phone, area: account.area, bio: account.bio } },
      );
      console.log(`Demo account ready: ${email} (${account.role})`);
    }
    console.log("Passwords were read from .env.local and were not printed.");
  } finally {
    await client.close();
    if (closeAuthDatabase) await closeAuthDatabase();
  }
}

seedAccounts().catch((error: unknown) => {
  console.error("Demo account seeding failed:", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
});
