"use client";
import { useMemo } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from "reactflow";
import "reactflow/dist/style.css";

const NODE_COLORS = {
  Claim: { bg: "#dbeafe", border: "#3b82f6", text: "#1e40af" },
  Customer: { bg: "#dcfce7", border: "#22c55e", text: "#15803d" },
  Vehicle: { bg: "#fef9c3", border: "#eab308", text: "#854d0e" },
  RepairShop: { bg: "#fce7f3", border: "#ec4899", text: "#9d174d" },
  Phone: { bg: "#ede9fe", border: "#8b5cf6", text: "#5b21b6" },
  Address: { bg: "#ffedd5", border: "#f97316", text: "#9a3412" },
  BankAccount: { bg: "#f0fdf4", border: "#16a34a", text: "#14532d" },
};

const EDGE_COLORS = {
  FILED_BY: "#3b82f6",
  INVOLVES_VEHICLE: "#eab308",
  REPAIRED_AT: "#ec4899",
  USES_PHONE: "#8b5cf6",
  LIVES_AT: "#f97316",
  HAS_ACCOUNT: "#16a34a",
  SERVICED: "#ef4444",
};

function buildLayout(rawNodes, rawEdges) {
  const COLS = 4;
  const H_GAP = 220;
  const V_GAP = 120;

  const nodes = rawNodes.map((n, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const colors = NODE_COLORS[n.label] || { bg: "#f3f4f6", border: "#9ca3af", text: "#374151" };
    const label = n.properties.name || n.properties.id || n.properties.number ||
      n.properties.plate || n.properties.account_number || n.label;

    return {
      id: n.id,
      position: { x: col * H_GAP + 60, y: row * V_GAP + 60 },
      data: { label: `${n.label}\n${label}` },
      style: {
        background: colors.bg,
        border: `2px solid ${colors.border}`,
        color: colors.text,
        borderRadius: 12,
        padding: "8px 14px",
        fontSize: 11,
        fontWeight: 600,
        whiteSpace: "pre-line",
        textAlign: "center",
        minWidth: 100,
      },
    };
  });

  const edges = rawEdges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.type,
    style: { stroke: EDGE_COLORS[e.type] || "#94a3b8", strokeWidth: 2 },
    labelStyle: { fontSize: 9, fill: "#64748b", fontWeight: 500 },
    labelBgStyle: { fill: "#f8fafc", fillOpacity: 0.9 },
    animated: e.type === "FILED_BY" || e.type === "REPAIRED_AT",
  }));

  return { nodes, edges };
}

export default function ConnectionGraph({ data }) {
  const { nodes: initNodes, edges: initEdges } = useMemo(
    () => (data?.nodes ? buildLayout(data.nodes, data.edges) : { nodes: [], edges: [] }),
    [data]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initEdges);

  useMemo(() => { setNodes(initNodes); setEdges(initEdges); }, [initNodes, initEdges]);

  if (!data) {
    return (
      <div className="h-96 bg-gray-50 rounded-2xl border border-gray-200 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <div className="text-4xl mb-2">🕸️</div>
          <div className="text-sm">Enter a claim ID to visualize connections</div>
        </div>
      </div>
    );
  }

  if (data.nodes.length === 0) {
    return (
      <div className="h-96 bg-gray-50 rounded-2xl border border-gray-200 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <div className="text-4xl mb-2">🔍</div>
          <div className="text-sm">No connections found for this claim</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[520px] rounded-2xl border border-gray-200 overflow-hidden bg-gray-50">
      <div className="flex items-center gap-3 px-4 py-2 bg-white border-b border-gray-200 flex-wrap">
        {Object.entries(NODE_COLORS).map(([label, colors]) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full border-2" style={{ background: colors.bg, borderColor: colors.border }} />
            <span className="text-xs text-gray-500">{label}</span>
          </div>
        ))}
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
      >
        <Background color="#e2e8f0" gap={20} />
        <Controls />
        <MiniMap nodeColor={(n) => n.style?.border || "#94a3b8"} />
      </ReactFlow>
    </div>
  );
}
