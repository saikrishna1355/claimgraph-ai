import { runQuery } from "@/lib/neo4j";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const records = await runQuery(
      `MATCH (c:Claim {id: "CLM-1008"})-[r:FILED_BY]->(cust:Customer) RETURN c, r, cust`
    );
    if (!records.length) return NextResponse.json({ error: "no records" });
    const rec = records[0];
    const node = rec.get("c");
    const rel  = rec.get("r");

    return NextResponse.json({
      node_keys: Object.keys(node),
      node_identity: JSON.stringify(node.identity),
      node_elementId: node.elementId,
      node_labels: node.labels,
      rel_keys: Object.keys(rel),
      rel_identity: JSON.stringify(rel.identity),
      rel_elementId: rel.elementId,
      rel_type: rel.type,
      rel_start_type: typeof rel.start,
      rel_start_raw: JSON.stringify(rel.start),
      rel_start_toString: rel.start ? rel.start.toString() : null,
      rel_start_toInt: rel.start && rel.start.toInt ? rel.start.toInt() : null,
      node_elementId_type: typeof node.elementId,
      node_elementId: node.elementId,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message });
  }
}
