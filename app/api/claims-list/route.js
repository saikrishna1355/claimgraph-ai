import { runQuery } from "@/lib/neo4j";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const records = await runQuery(
      `MATCH (c:Claim)
       OPTIONAL MATCH (c)-[:FILED_BY]->(cust:Customer)
       RETURN c.id AS id, c.amount AS amount, c.type AS type,
              c.status AS status, c.date AS date,
              cust.name AS customerName
       ORDER BY c.date DESC LIMIT 20`
    );

    const claims = records.map((r) => ({
      id: r.get("id"),
      amount: r.get("amount"),
      type: r.get("type"),
      status: r.get("status"),
      date: r.get("date"),
      customerName: r.get("customerName"),
    }));

    return NextResponse.json({ claims });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database unreachable" }, { status: 503 });
  }
}
