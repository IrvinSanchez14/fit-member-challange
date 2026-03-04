import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import knex, { type Knex } from "knex";
import app from "../src/app.js";
import http from "http";

const TEST_DB_URL = process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/fitness_db";

let db: Knex;
let server: http.Server;
let baseUrl: string;

async function request(path: string, options?: RequestInit) {
  const res = await fetch(`${baseUrl}/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const body = await res.json();
  return { status: res.status, body };
}

beforeAll(async () => {
  db = knex({ client: "pg", connection: TEST_DB_URL });

  // Run migrations
  await db.migrate.latest({ directory: "./migrations" });
  await db.seed.run({ directory: "./seeds" });

  server = await new Promise<http.Server>((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  baseUrl = `http://localhost:${port}`;
});

afterAll(async () => {
  server?.close();
  await db?.destroy();
});

beforeEach(async () => {
  // Clean up test data (order matters due to foreign keys)
  await db("check_ins").del();
  await db("memberships").del();
  await db("members").del();
});

describe("Membership Workflow", () => {
  it("should create a member, assign a plan, and check in", async () => {
    // Create a member
    const { status: createStatus, body: member } = await request("/members", {
      method: "POST",
      body: JSON.stringify({
        first_name: "John",
        last_name: "Doe",
        email: "john@test.com",
      }),
    });
    expect(createStatus).toBe(201);
    expect(member.id).toBeDefined();

    // Get plans
    const { body: plans } = await request("/plans");
    expect(plans.length).toBeGreaterThan(0);

    // Assign a membership
    const { status: assignStatus, body: membership } = await request(
      `/members/${member.id}/memberships`,
      {
        method: "POST",
        body: JSON.stringify({
          plan_id: plans[0].id,
          start_date: "2026-02-27",
        }),
      },
    );
    expect(assignStatus).toBe(201);
    expect(membership.status).toBe("active");

    // Check in
    const { status: checkInStatus, body: checkIn } = await request(
      `/members/${member.id}/check-ins`,
      { method: "POST" },
    );
    expect(checkInStatus).toBe(201);
    expect(checkIn.membership_id).toBe(membership.id);

    // Verify summary
    const { body: summary } = await request(`/members/${member.id}`);
    expect(summary.active_membership).not.toBeNull();
    expect(summary.active_membership.plan_name).toBe(plans[0].name);
    expect(summary.check_in_count_30d).toBe(1);
    expect(summary.last_check_in).not.toBeNull();
  });

  it("should reject a second active membership", async () => {
    // Create member
    const { body: member } = await request("/members", {
      method: "POST",
      body: JSON.stringify({
        first_name: "Jane",
        last_name: "Doe",
        email: "jane@test.com",
      }),
    });

    const { body: plans } = await request("/plans");

    // Assign first membership
    const { status: firstAssign } = await request(
      `/members/${member.id}/memberships`,
      {
        method: "POST",
        body: JSON.stringify({
          plan_id: plans[0].id,
          start_date: "2026-02-27",
        }),
      },
    );
    expect(firstAssign).toBe(201);

    // Try to assign second membership — should fail
    const { status: secondAssign, body: errorBody } = await request(
      `/members/${member.id}/memberships`,
      {
        method: "POST",
        body: JSON.stringify({
          plan_id: plans[1].id,
          start_date: "2026-02-27",
        }),
      },
    );
    expect(secondAssign).toBe(409);
    expect(errorBody.error).toContain("already has an active membership");
  });

  it("should reject check-in without active membership", async () => {
    // Create member with no membership
    const { body: member } = await request("/members", {
      method: "POST",
      body: JSON.stringify({
        first_name: "No",
        last_name: "Membership",
        email: "nomembership@test.com",
      }),
    });

    // Try to check in — should fail
    const { status, body } = await request(`/members/${member.id}/check-ins`, {
      method: "POST",
    });
    expect(status).toBe(403);
    expect(body.error).toContain("does not have an active membership");
  });

  it("should cancel a membership and block further check-ins", async () => {
    // Create member and assign plan
    const { body: member } = await request("/members", {
      method: "POST",
      body: JSON.stringify({
        first_name: "Cancel",
        last_name: "Test",
        email: "cancel@test.com",
      }),
    });

    const { body: plans } = await request("/plans");

    const { body: membership } = await request(
      `/members/${member.id}/memberships`,
      {
        method: "POST",
        body: JSON.stringify({
          plan_id: plans[0].id,
          start_date: "2026-02-27",
        }),
      },
    );

    // Cancel the membership
    const { status: cancelStatus, body: cancelled } = await request(
      `/members/${member.id}/memberships/${membership.id}/cancel`,
      { method: "PATCH" },
    );
    expect(cancelStatus).toBe(200);
    expect(cancelled.status).toBe("cancelled");

    // Check-in should now fail
    const { status: checkInStatus } = await request(
      `/members/${member.id}/check-ins`,
      { method: "POST" },
    );
    expect(checkInStatus).toBe(403);
  });
});
