"use client";
import { FileText, User, Car, Wrench, Calendar, IndianRupee } from "lucide-react";

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-800">{value || "—"}</span>
    </div>
  );
}

function Section({ icon: Icon, title, children, color = "blue" }) {
  const colors = {
    blue: "text-blue-600 bg-blue-50",
    green: "text-green-600 bg-green-50",
    orange: "text-orange-600 bg-orange-50",
    purple: "text-purple-600 bg-purple-50",
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className={`p-1.5 rounded-lg ${colors[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      </div>
      {children}
    </div>
  );
}

const STATUS_COLORS = {
  Approved: "bg-green-100 text-green-700",
  "Under Review": "bg-yellow-100 text-yellow-700",
  Flagged: "bg-red-100 text-red-700",
  Rejected: "bg-gray-100 text-gray-700",
};

export default function ClaimDetails({ data }) {
  if (!data) return null;
  const { claim, customer, vehicle, shop } = data;

  return (
    <div className="space-y-3">
      <Section icon={FileText} title="Claim Details" color="blue">
        <InfoRow label="Claim ID" value={claim.id} />
        <InfoRow
          label="Amount"
          value={`₹${Number(claim.amount).toLocaleString("en-IN")}`}
        />
        <InfoRow label="Type" value={claim.type} />
        <InfoRow
          label="Status"
          value={
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[claim.status] || "bg-gray-100 text-gray-700"}`}>
              {claim.status}
            </span>
          }
        />
        <InfoRow label="Date" value={claim.date} />
      </Section>

      {customer && (
        <Section icon={User} title="Customer" color="green">
          <InfoRow label="Name" value={customer.name} />
          <InfoRow label="ID" value={customer.id} />
          <InfoRow label="Age" value={customer.age} />
        </Section>
      )}

      {vehicle && (
        <Section icon={Car} title="Vehicle" color="orange">
          <InfoRow label="Plate" value={vehicle.plate} />
          <InfoRow label="Make / Model" value={`${vehicle.make} ${vehicle.model}`} />
          <InfoRow label="Year" value={vehicle.year} />
        </Section>
      )}

      {shop && (
        <Section icon={Wrench} title="Repair Shop" color="purple">
          <InfoRow label="Name" value={shop.name} />
          <InfoRow label="Location" value={shop.location} />
          <InfoRow
            label="Status"
            value={
              shop.flagged ? (
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">
                  🚨 Flagged
                </span>
              ) : (
                <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                  ✓ Clear
                </span>
              )
            }
          />
        </Section>
      )}
    </div>
  );
}
