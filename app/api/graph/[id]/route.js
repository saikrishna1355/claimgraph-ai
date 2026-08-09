import { runQuery } from "@/lib/neo4j";
import { NextResponse } from "next/server";

function nid(node) {
  return node.elementId.toString();
}

function addNode(map, node) {
  const id = nid(node);
  if (!map.has(id)) {
    map.set(id, { id, label: node.labels[0], properties: node.properties });
  }
  return id;
}

function addEdge(map, rel, sourceId, targetId) {
  const id = rel.elementId.toString();
  if (!map.has(id)) {
    map.set(id, { id, source: sourceId, target: targetId, type: rel.type });
  }
}

export async function GET(request, { params }) {
  const { id } = await params;
  const nodesMap = new Map();
  const edgesMap = new Map();

  try {
    // Hop 1: Claim → Customer
    for (const rec of await runQuery(`MATCH (a:Claim {id:$id})-[r:FILED_BY]->(b:Customer) RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), aid, bid);
    }

    // Hop 1: Claim → Vehicle
    for (const rec of await runQuery(`MATCH (a:Claim {id:$id})-[r:INVOLVES_VEHICLE]->(b:Vehicle) RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), aid, bid);
    }

    // Hop 1: Claim → RepairShop
    for (const rec of await runQuery(`MATCH (a:Claim {id:$id})-[r:REPAIRED_AT]->(b:RepairShop) RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), aid, bid);
    }

    // Hop 2: Customer → Phone
    for (const rec of await runQuery(`MATCH (c:Claim {id:$id})-[:FILED_BY]->(a:Customer)-[r:USES_PHONE]->(b:Phone) RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), aid, bid);
    }

    // Hop 2: Customer → Address
    for (const rec of await runQuery(`MATCH (c:Claim {id:$id})-[:FILED_BY]->(a:Customer)-[r:LIVES_AT]->(b:Address) RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), aid, bid);
    }

    // Hop 2: Customer → BankAccount
    for (const rec of await runQuery(`MATCH (c:Claim {id:$id})-[:FILED_BY]->(a:Customer)-[r:HAS_ACCOUNT]->(b:BankAccount) RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), aid, bid);
    }

    // Hop 3: Shared Phone → other Customers
    for (const rec of await runQuery(
      `MATCH (c:Claim {id:$id})-[:FILED_BY]->(cust:Customer)-[:USES_PHONE]->(a:Phone)<-[r:USES_PHONE]-(b:Customer)
       WHERE cust <> b RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), bid, aid);
    }

    // Hop 3: Shared Address → other Customers
    for (const rec of await runQuery(
      `MATCH (c:Claim {id:$id})-[:FILED_BY]->(cust:Customer)-[:LIVES_AT]->(a:Address)<-[r:LIVES_AT]-(b:Customer)
       WHERE cust <> b RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), bid, aid);
    }

    // Hop 3: Shared BankAccount → other Customers
    for (const rec of await runQuery(
      `MATCH (c:Claim {id:$id})-[:FILED_BY]->(cust:Customer)-[:HAS_ACCOUNT]->(a:BankAccount)<-[r:HAS_ACCOUNT]-(b:Customer)
       WHERE cust <> b RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), bid, aid);
    }

    // Hop 3: RepairShop → Serviced Customers
    for (const rec of await runQuery(
      `MATCH (c:Claim {id:$id})-[:REPAIRED_AT]->(a:RepairShop)-[r:SERVICED]->(b:Customer) RETURN a,r,b`, { id })) {
      const aid = addNode(nodesMap, rec.get("a"));
      const bid = addNode(nodesMap, rec.get("b"));
      addEdge(edgesMap, rec.get("r"), aid, bid);
    }

    return NextResponse.json({
      nodes: Array.from(nodesMap.values()),
      edges: Array.from(edgesMap.values()),
    });
  } catch (err) {
    console.error("Graph query error:", err);
    return NextResponse.json({ nodes: [], edges: [], error: err.message });
  }
}
