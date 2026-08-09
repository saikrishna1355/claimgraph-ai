import { runQuery } from "@/lib/neo4j";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const records = await runQuery(
      `MATCH (c:Claim {id: $id})-[:FILED_BY]->(start:Customer)
       MATCH path = (start)
         -[:USES_PHONE|LIVES_AT|HAS_ACCOUNT|REPAIRED_AT*1..4]-
         (connected:Customer)
       WHERE start <> connected
       WITH connected, length(path) AS depth
       ORDER BY depth
       MATCH (connected)<-[:FILED_BY]-(relatedClaim:Claim)
       RETURN DISTINCT connected.id AS customerId,
              connected.name AS customerName,
              depth,
              collect(relatedClaim.id) AS relatedClaims`,
      { id }
    );

    const ring = records.map((r) => ({
      customerId: r.get("customerId"),
      customerName: r.get("customerName"),
      depth: r.get("depth"),
      relatedClaims: r.get("relatedClaims"),
    }));

    return NextResponse.json({
      detected: ring.length > 0,
      members: ring,
      size: ring.length,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database unreachable" }, { status: 503 });
  }
}
