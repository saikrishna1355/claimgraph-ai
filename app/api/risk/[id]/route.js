import { runQuery } from "@/lib/neo4j";
import { calculateRisk } from "@/lib/risk-engine";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const [phoneRes, addressRes, shopRes, vehicleRes, custClaimsRes, shopFlagRes, bankRes] =
      await Promise.all([
        // shared phone
        runQuery(
          `MATCH (c:Claim {id: $id})-[:FILED_BY]->(cust:Customer)-[:USES_PHONE]->(p:Phone)
           <-[:USES_PHONE]-(other:Customer)<-[:FILED_BY]-(c2:Claim)
           WHERE c <> c2
           RETURN count(DISTINCT other) AS count`,
          { id }
        ),
        // shared address
        runQuery(
          `MATCH (c:Claim {id: $id})-[:FILED_BY]->(cust:Customer)-[:LIVES_AT]->(a:Address)
           <-[:LIVES_AT]-(other:Customer)
           WHERE cust <> other
           RETURN count(DISTINCT other) AS count`,
          { id }
        ),
        // shared repair shop
        runQuery(
          `MATCH (c:Claim {id: $id})-[:REPAIRED_AT]->(shop:RepairShop)-[:SERVICED]->(other:Customer)
           MATCH (other)<-[:FILED_BY]-(c2:Claim)
           WHERE c <> c2
           RETURN count(DISTINCT other) AS count`,
          { id }
        ),
        // vehicle previous claims
        runQuery(
          `MATCH (c:Claim {id: $id})-[:INVOLVES_VEHICLE]->(v:Vehicle)
           <-[:INVOLVES_VEHICLE]-(prev:Claim)
           WHERE c <> prev
           RETURN count(prev) AS count`,
          { id }
        ),
        // customer previous claims
        runQuery(
          `MATCH (c:Claim {id: $id})-[:FILED_BY]->(cust:Customer)
           <-[:FILED_BY]-(prev:Claim)
           WHERE c <> prev
           RETURN count(prev) AS count`,
          { id }
        ),
        // flagged repair shop
        runQuery(
          `MATCH (c:Claim {id: $id})-[:REPAIRED_AT]->(shop:RepairShop)
           WHERE shop.flagged = true
           RETURN count(shop) AS count`,
          { id }
        ),
        // shared bank account
        runQuery(
          `MATCH (c:Claim {id: $id})-[:FILED_BY]->(cust:Customer)-[:HAS_ACCOUNT]->(b:BankAccount)
           <-[:HAS_ACCOUNT]-(other:Customer)
           WHERE cust <> other
           RETURN count(DISTINCT other) AS count`,
          { id }
        ),
      ]);

    const indicators = {
      sharedPhone: phoneRes[0]?.get("count") || 0,
      sharedAddress: addressRes[0]?.get("count") || 0,
      sharedRepairShop: shopRes[0]?.get("count") || 0,
      vehiclePreviousClaims: vehicleRes[0]?.get("count") || 0,
      customerPreviousClaims: custClaimsRes[0]?.get("count") || 0,
      flaggedRepairShop: (shopFlagRes[0]?.get("count") || 0) > 0,
      sharedBankAccount: bankRes[0]?.get("count") || 0,
      fraudRingDetected: false,
    };

    const risk = calculateRisk(indicators);
    return NextResponse.json({ indicators, risk });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database unreachable" }, { status: 503 });
  }
}
