import { runQuery } from "@/lib/neo4j";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const records = await runQuery(
      `MATCH (c:Claim {id: $id})
       OPTIONAL MATCH (c)-[:FILED_BY]->(cust:Customer)
       OPTIONAL MATCH (c)-[:INVOLVES_VEHICLE]->(v:Vehicle)
       OPTIONAL MATCH (c)-[:REPAIRED_AT]->(shop:RepairShop)
       RETURN c, cust, v, shop`,
      { id }
    );

    if (records.length === 0) {
      return NextResponse.json({ error: "Claim not found" }, { status: 404 });
    }

    const r = records[0];
    const claim = r.get("c").properties;
    const customer = r.get("cust")?.properties || null;
    const vehicle = r.get("v")?.properties || null;
    const shop = r.get("shop")?.properties || null;

    return NextResponse.json({ claim, customer, vehicle, shop });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database unreachable" }, { status: 503 });
  }
}
