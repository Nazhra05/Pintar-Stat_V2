import "dotenv/config";
import { closeDb, db } from "@/infrastructure/db/client";
import {
  DEV_STATES,
  seedCoreData,
  seedDevProgress,
  seedServerData,
  type DevState,
} from "@/infrastructure/db/seed-data";

async function main() {
  const state = process.argv[2] ?? "new";
  if (state === "server") {
    try {
      console.log("Server data ready:", JSON.stringify(await seedServerData(db)));
    } finally {
      await closeDb();
    }
    return;
  }
  if (!(DEV_STATES as readonly string[]).includes(state)) {
    console.error(`Unknown dev state "${state}". Use one of: ${DEV_STATES.join(", ")}`);
    process.exit(1);
  }
  const email = process.argv[3]?.toLowerCase();
  try {
    const summary = await seedCoreData(db);
    const progress = await seedDevProgress(db, state as DevState, email);
    console.log("Seed completed:", JSON.stringify({ ...summary, ...progress }));
  } finally {
    await closeDb();
  }
}

main().catch((error) => {
  console.error("Failed to seed core database:", error);
  process.exit(1);
});
