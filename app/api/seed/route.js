import { runQuery } from "@/lib/neo4j";
import { NextResponse } from "next/server";

const SEED_QUERIES = [
  // Clear existing data
  `MATCH (n) DETACH DELETE n`,

  // Constraints
  `CREATE CONSTRAINT claim_id IF NOT EXISTS FOR (c:Claim) REQUIRE c.id IS UNIQUE`,
  `CREATE CONSTRAINT customer_id IF NOT EXISTS FOR (c:Customer) REQUIRE c.id IS UNIQUE`,
  `CREATE CONSTRAINT vehicle_id IF NOT EXISTS FOR (v:Vehicle) REQUIRE v.id IS UNIQUE`,
  `CREATE CONSTRAINT shop_id IF NOT EXISTS FOR (s:RepairShop) REQUIRE s.id IS UNIQUE`,

  // ── Phones ──────────────────────────────────────────────────────────────────
  `CREATE (:Phone {number: "9876543210"})`,
  `CREATE (:Phone {number: "9123456789"})`,
  `CREATE (:Phone {number: "9988776655"})`,
  `CREATE (:Phone {number: "9001122334"})`,
  `CREATE (:Phone {number: "9555000111"})`,

  // ── Addresses ───────────────────────────────────────────────────────────────
  `CREATE (:Address {street: "12 MG Road", city: "Mumbai", pincode: "400001"})`,
  `CREATE (:Address {street: "45 Park Street", city: "Kolkata", pincode: "700016"})`,
  `CREATE (:Address {street: "7 Anna Salai", city: "Chennai", pincode: "600002"})`,
  `CREATE (:Address {street: "88 Brigade Road", city: "Bangalore", pincode: "560001"})`,

  // ── Bank Accounts ────────────────────────────────────────────────────────────
  `CREATE (:BankAccount {account_number: "ACC-001", bank_name: "HDFC"})`,
  `CREATE (:BankAccount {account_number: "ACC-002", bank_name: "SBI"})`,
  `CREATE (:BankAccount {account_number: "ACC-003", bank_name: "ICICI"})`,
  `CREATE (:BankAccount {account_number: "ACC-SHARED", bank_name: "Axis"})`,

  // ── Repair Shops ─────────────────────────────────────────────────────────────
  `CREATE (:RepairShop {id: "SHOP-001", name: "Speedy Auto Works", location: "Mumbai", flagged: false})`,
  `CREATE (:RepairShop {id: "SHOP-002", name: "Garage Z", location: "Mumbai", flagged: true})`,
  `CREATE (:RepairShop {id: "SHOP-003", name: "City Motors", location: "Chennai", flagged: false})`,
  `CREATE (:RepairShop {id: "SHOP-004", name: "Quick Fix Auto", location: "Bangalore", flagged: true})`,

  // ── Vehicles ─────────────────────────────────────────────────────────────────
  `CREATE (:Vehicle {id: "VH-001", plate: "MH01AB1234", make: "Maruti", model: "Swift", year: 2019})`,
  `CREATE (:Vehicle {id: "VH-002", plate: "MH02CD5678", make: "Honda", model: "City", year: 2020})`,
  `CREATE (:Vehicle {id: "VH-003", plate: "TN03EF9012", make: "Hyundai", model: "i20", year: 2018})`,
  `CREATE (:Vehicle {id: "VH-004", plate: "KA04GH3456", make: "Toyota", model: "Innova", year: 2021})`,
  `CREATE (:Vehicle {id: "VH-REPEAT", plate: "MH05IJ7890", make: "Tata", model: "Nexon", year: 2017})`,

  // ── Customers ────────────────────────────────────────────────────────────────
  `CREATE (:Customer {id: "CUST-001", name: "Arjun Sharma", age: 34, risk_score: 0})`,
  `CREATE (:Customer {id: "CUST-002", name: "Priya Mehta", age: 29, risk_score: 0})`,
  `CREATE (:Customer {id: "CUST-003", name: "Ravi Kumar", age: 45, risk_score: 0})`,
  `CREATE (:Customer {id: "CUST-004", name: "Sunita Rao", age: 38, risk_score: 0})`,
  `CREATE (:Customer {id: "CUST-005", name: "Deepak Nair", age: 52, risk_score: 0})`,
  `CREATE (:Customer {id: "CUST-006", name: "Kavya Reddy", age: 27, risk_score: 0})`,
  `CREATE (:Customer {id: "CUST-007", name: "Mohan Das", age: 41, risk_score: 0})`,
  `CREATE (:Customer {id: "CUST-008", name: "Anita Singh", age: 33, risk_score: 0})`,

  // ── Claims ───────────────────────────────────────────────────────────────────
  `CREATE (:Claim {id: "CLM-1001", amount: 120000, type: "Vehicle", status: "Approved", date: "2024-01-15"})`,
  `CREATE (:Claim {id: "CLM-1002", amount: 480000, type: "Vehicle", status: "Under Review", date: "2024-03-22"})`,
  `CREATE (:Claim {id: "CLM-1003", amount: 95000,  type: "Vehicle", status: "Approved", date: "2024-02-10"})`,
  `CREATE (:Claim {id: "CLM-1004", amount: 310000, type: "Vehicle", status: "Under Review", date: "2024-04-05"})`,
  `CREATE (:Claim {id: "CLM-1005", amount: 75000,  type: "Vehicle", status: "Approved", date: "2024-01-28"})`,
  `CREATE (:Claim {id: "CLM-1006", amount: 560000, type: "Vehicle", status: "Flagged", date: "2024-05-11"})`,
  `CREATE (:Claim {id: "CLM-1007", amount: 230000, type: "Vehicle", status: "Under Review", date: "2024-05-18"})`,
  `CREATE (:Claim {id: "CLM-1008", amount: 410000, type: "Vehicle", status: "Flagged", date: "2024-06-01"})`,
  `CREATE (:Claim {id: "CLM-1042", amount: 480000, type: "Vehicle", status: "Under Review", date: "2024-06-15"})`,

  // ── Customer → Phone ─────────────────────────────────────────────────────────
  `MATCH (c:Customer {id:"CUST-001"}), (p:Phone {number:"9876543210"}) CREATE (c)-[:USES_PHONE]->(p)`,
  `MATCH (c:Customer {id:"CUST-002"}), (p:Phone {number:"9876543210"}) CREATE (c)-[:USES_PHONE]->(p)`, // shared!
  `MATCH (c:Customer {id:"CUST-003"}), (p:Phone {number:"9123456789"}) CREATE (c)-[:USES_PHONE]->(p)`,
  `MATCH (c:Customer {id:"CUST-004"}), (p:Phone {number:"9988776655"}) CREATE (c)-[:USES_PHONE]->(p)`,
  `MATCH (c:Customer {id:"CUST-005"}), (p:Phone {number:"9001122334"}) CREATE (c)-[:USES_PHONE]->(p)`,
  `MATCH (c:Customer {id:"CUST-006"}), (p:Phone {number:"9876543210"}) CREATE (c)-[:USES_PHONE]->(p)`, // shared!
  `MATCH (c:Customer {id:"CUST-007"}), (p:Phone {number:"9555000111"}) CREATE (c)-[:USES_PHONE]->(p)`,
  `MATCH (c:Customer {id:"CUST-008"}), (p:Phone {number:"9001122334"}) CREATE (c)-[:USES_PHONE]->(p)`, // shared!

  // ── Customer → Address ───────────────────────────────────────────────────────
  `MATCH (c:Customer {id:"CUST-001"}), (a:Address {pincode:"400001"}) CREATE (c)-[:LIVES_AT]->(a)`,
  `MATCH (c:Customer {id:"CUST-002"}), (a:Address {pincode:"400001"}) CREATE (c)-[:LIVES_AT]->(a)`, // shared!
  `MATCH (c:Customer {id:"CUST-003"}), (a:Address {pincode:"700016"}) CREATE (c)-[:LIVES_AT]->(a)`,
  `MATCH (c:Customer {id:"CUST-004"}), (a:Address {pincode:"600002"}) CREATE (c)-[:LIVES_AT]->(a)`,
  `MATCH (c:Customer {id:"CUST-005"}), (a:Address {pincode:"560001"}) CREATE (c)-[:LIVES_AT]->(a)`,
  `MATCH (c:Customer {id:"CUST-006"}), (a:Address {pincode:"400001"}) CREATE (c)-[:LIVES_AT]->(a)`, // shared!
  `MATCH (c:Customer {id:"CUST-007"}), (a:Address {pincode:"700016"}) CREATE (c)-[:LIVES_AT]->(a)`,
  `MATCH (c:Customer {id:"CUST-008"}), (a:Address {pincode:"560001"}) CREATE (c)-[:LIVES_AT]->(a)`,

  // ── Customer → BankAccount ───────────────────────────────────────────────────
  `MATCH (c:Customer {id:"CUST-001"}), (b:BankAccount {account_number:"ACC-001"}) CREATE (c)-[:HAS_ACCOUNT]->(b)`,
  `MATCH (c:Customer {id:"CUST-002"}), (b:BankAccount {account_number:"ACC-002"}) CREATE (c)-[:HAS_ACCOUNT]->(b)`,
  `MATCH (c:Customer {id:"CUST-003"}), (b:BankAccount {account_number:"ACC-003"}) CREATE (c)-[:HAS_ACCOUNT]->(b)`,
  `MATCH (c:Customer {id:"CUST-004"}), (b:BankAccount {account_number:"ACC-SHARED"}) CREATE (c)-[:HAS_ACCOUNT]->(b)`,
  `MATCH (c:Customer {id:"CUST-005"}), (b:BankAccount {account_number:"ACC-SHARED"}) CREATE (c)-[:HAS_ACCOUNT]->(b)`, // shared!
  `MATCH (c:Customer {id:"CUST-006"}), (b:BankAccount {account_number:"ACC-001"}) CREATE (c)-[:HAS_ACCOUNT]->(b)`,
  `MATCH (c:Customer {id:"CUST-007"}), (b:BankAccount {account_number:"ACC-002"}) CREATE (c)-[:HAS_ACCOUNT]->(b)`,
  `MATCH (c:Customer {id:"CUST-008"}), (b:BankAccount {account_number:"ACC-SHARED"}) CREATE (c)-[:HAS_ACCOUNT]->(b)`, // shared!

  // ── Claim → Customer (FILED_BY) ──────────────────────────────────────────────
  `MATCH (cl:Claim {id:"CLM-1001"}), (c:Customer {id:"CUST-001"}) CREATE (cl)-[:FILED_BY]->(c)`,
  `MATCH (cl:Claim {id:"CLM-1002"}), (c:Customer {id:"CUST-002"}) CREATE (cl)-[:FILED_BY]->(c)`,
  `MATCH (cl:Claim {id:"CLM-1003"}), (c:Customer {id:"CUST-003"}) CREATE (cl)-[:FILED_BY]->(c)`,
  `MATCH (cl:Claim {id:"CLM-1004"}), (c:Customer {id:"CUST-004"}) CREATE (cl)-[:FILED_BY]->(c)`,
  `MATCH (cl:Claim {id:"CLM-1005"}), (c:Customer {id:"CUST-005"}) CREATE (cl)-[:FILED_BY]->(c)`,
  `MATCH (cl:Claim {id:"CLM-1006"}), (c:Customer {id:"CUST-006"}) CREATE (cl)-[:FILED_BY]->(c)`,
  `MATCH (cl:Claim {id:"CLM-1007"}), (c:Customer {id:"CUST-007"}) CREATE (cl)-[:FILED_BY]->(c)`,
  `MATCH (cl:Claim {id:"CLM-1008"}), (c:Customer {id:"CUST-008"}) CREATE (cl)-[:FILED_BY]->(c)`,
  `MATCH (cl:Claim {id:"CLM-1042"}), (c:Customer {id:"CUST-001"}) CREATE (cl)-[:FILED_BY]->(c)`,

  // ── Claim → Vehicle ──────────────────────────────────────────────────────────
  `MATCH (cl:Claim {id:"CLM-1001"}), (v:Vehicle {id:"VH-001"}) CREATE (cl)-[:INVOLVES_VEHICLE]->(v)`,
  `MATCH (cl:Claim {id:"CLM-1002"}), (v:Vehicle {id:"VH-002"}) CREATE (cl)-[:INVOLVES_VEHICLE]->(v)`,
  `MATCH (cl:Claim {id:"CLM-1003"}), (v:Vehicle {id:"VH-003"}) CREATE (cl)-[:INVOLVES_VEHICLE]->(v)`,
  `MATCH (cl:Claim {id:"CLM-1004"}), (v:Vehicle {id:"VH-004"}) CREATE (cl)-[:INVOLVES_VEHICLE]->(v)`,
  `MATCH (cl:Claim {id:"CLM-1005"}), (v:Vehicle {id:"VH-REPEAT"}) CREATE (cl)-[:INVOLVES_VEHICLE]->(v)`,
  `MATCH (cl:Claim {id:"CLM-1006"}), (v:Vehicle {id:"VH-REPEAT"}) CREATE (cl)-[:INVOLVES_VEHICLE]->(v)`, // repeat vehicle!
  `MATCH (cl:Claim {id:"CLM-1007"}), (v:Vehicle {id:"VH-001"}) CREATE (cl)-[:INVOLVES_VEHICLE]->(v)`, // repeat vehicle!
  `MATCH (cl:Claim {id:"CLM-1008"}), (v:Vehicle {id:"VH-002"}) CREATE (cl)-[:INVOLVES_VEHICLE]->(v)`,
  `MATCH (cl:Claim {id:"CLM-1042"}), (v:Vehicle {id:"VH-REPEAT"}) CREATE (cl)-[:INVOLVES_VEHICLE]->(v)`, // repeat vehicle!

  // ── Claim → RepairShop ───────────────────────────────────────────────────────
  `MATCH (cl:Claim {id:"CLM-1001"}), (s:RepairShop {id:"SHOP-001"}) CREATE (cl)-[:REPAIRED_AT]->(s)`,
  `MATCH (cl:Claim {id:"CLM-1002"}), (s:RepairShop {id:"SHOP-002"}) CREATE (cl)-[:REPAIRED_AT]->(s)`,
  `MATCH (cl:Claim {id:"CLM-1003"}), (s:RepairShop {id:"SHOP-003"}) CREATE (cl)-[:REPAIRED_AT]->(s)`,
  `MATCH (cl:Claim {id:"CLM-1004"}), (s:RepairShop {id:"SHOP-002"}) CREATE (cl)-[:REPAIRED_AT]->(s)`, // flagged shop!
  `MATCH (cl:Claim {id:"CLM-1005"}), (s:RepairShop {id:"SHOP-004"}) CREATE (cl)-[:REPAIRED_AT]->(s)`,
  `MATCH (cl:Claim {id:"CLM-1006"}), (s:RepairShop {id:"SHOP-002"}) CREATE (cl)-[:REPAIRED_AT]->(s)`, // flagged shop!
  `MATCH (cl:Claim {id:"CLM-1007"}), (s:RepairShop {id:"SHOP-004"}) CREATE (cl)-[:REPAIRED_AT]->(s)`, // flagged shop!
  `MATCH (cl:Claim {id:"CLM-1008"}), (s:RepairShop {id:"SHOP-002"}) CREATE (cl)-[:REPAIRED_AT]->(s)`, // flagged shop!
  `MATCH (cl:Claim {id:"CLM-1042"}), (s:RepairShop {id:"SHOP-002"}) CREATE (cl)-[:REPAIRED_AT]->(s)`, // flagged shop!

  // ── RepairShop → Customer (SERVICED) ─────────────────────────────────────────
  `MATCH (s:RepairShop {id:"SHOP-002"}), (c:Customer {id:"CUST-001"}) CREATE (s)-[:SERVICED]->(c)`,
  `MATCH (s:RepairShop {id:"SHOP-002"}), (c:Customer {id:"CUST-002"}) CREATE (s)-[:SERVICED]->(c)`,
  `MATCH (s:RepairShop {id:"SHOP-002"}), (c:Customer {id:"CUST-006"}) CREATE (s)-[:SERVICED]->(c)`,
  `MATCH (s:RepairShop {id:"SHOP-002"}), (c:Customer {id:"CUST-008"}) CREATE (s)-[:SERVICED]->(c)`,
  `MATCH (s:RepairShop {id:"SHOP-004"}), (c:Customer {id:"CUST-005"}) CREATE (s)-[:SERVICED]->(c)`,
  `MATCH (s:RepairShop {id:"SHOP-004"}), (c:Customer {id:"CUST-007"}) CREATE (s)-[:SERVICED]->(c)`,
];

export async function POST() {
  try {
    for (const query of SEED_QUERIES) {
      await runQuery(query);
    }
    return NextResponse.json({ success: true, message: `Seeded ${SEED_QUERIES.length} operations successfully` });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
