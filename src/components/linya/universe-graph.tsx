"use client";

import { useCallback, useMemo } from "react";
import {
  Background,
  Controls,
  type Edge,
  type Node,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useLinyaStore } from "@/store/linya-store";

export function UniverseGraph() {
  const users = useLinyaStore((s) => s.users);
  const journeys = useLinyaStore((s) => s.journeys);
  const intertwines = useLinyaStore((s) => s.intertwines);
  const currentUserId = useLinyaStore((s) => s.currentUserId);
  const getJourney = useLinyaStore((s) => s.getJourney);
  const getUser = useLinyaStore((s) => s.getUser);

  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    const myJourneys = journeys.filter((j) => j.creatorId === currentUserId);
    const myIntertwines = intertwines.filter(
      (i) => i.fromUserId === currentUserId || i.toUserId === currentUserId
    );

    nodes.push({
      id: "me",
      position: { x: 300, y: 200 },
      data: { label: "You" },
      style: {
        background: "#f4efe4",
        border: "2px solid #8b3a2a",
        borderRadius: 999,
        padding: "12px 20px",
        fontWeight: 600,
        fontSize: 14,
        color: "#2a2318",
      },
    });

    myJourneys.forEach((journey, i) => {
      const angle = (i / Math.max(myJourneys.length, 1)) * Math.PI * 2;
      const x = 300 + Math.cos(angle) * 180;
      const y = 200 + Math.sin(angle) * 120;

      nodes.push({
        id: journey.id,
        position: { x, y },
        data: { label: `${journey.icon} ${journey.title}` },
        style: {
          background: `${journey.themeColor}18`,
          border: `2px solid ${journey.themeColor}`,
          borderRadius: 16,
          padding: "8px 14px",
          fontSize: 12,
          maxWidth: 160,
        },
      });

      edges.push({
        id: `edge-me-${journey.id}`,
        source: "me",
        target: journey.id,
        style: { stroke: journey.themeColor, strokeWidth: 2 },
        animated: journey.status === "active",
      });
    });

    const connectedUsers = new Set<string>();
    myIntertwines.forEach((int) => {
      const otherId =
        int.fromUserId === currentUserId ? int.toUserId : int.fromUserId;
      connectedUsers.add(otherId);
    });

    Array.from(connectedUsers).forEach((userId, i) => {
      const user = getUser(userId);
      if (!user) return;

      const angle = (i / Math.max(connectedUsers.size, 1)) * Math.PI + Math.PI / 4;
      const x = 300 + Math.cos(angle) * 320;
      const y = 200 + Math.sin(angle) * 200;

      nodes.push({
        id: userId,
        position: { x, y },
        data: { label: user.name },
        style: {
          background: "#ebe4d4",
          border: "2px solid #d9d0be",
          borderRadius: 999,
          padding: "8px 16px",
          fontSize: 12,
          color: "#5c4f42",
        },
      });

      myIntertwines
        .filter(
          (int) =>
            int.fromUserId === userId || int.toUserId === userId
        )
        .forEach((int) => {
          const journey = getJourney(int.journeyId);
          edges.push({
            id: `edge-${int.id}`,
            source: int.journeyId,
            target: userId,
            label: int.reasonLabel,
            labelStyle: { fontSize: 10, fill: "#8a7f72" },
            style: { stroke: "#9a8b7a", strokeWidth: 1.5, strokeDasharray: "4 4" },
          });
        });
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [users, journeys, intertwines, currentUserId, getJourney, getUser]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const onInit = useCallback(() => {}, []);

  return (
    <div className="journal-page h-[420px] w-full overflow-hidden rounded-sm">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onInit={onInit}
        fitView
        proOptions={{ hideAttribution: true }}
        minZoom={0.4}
        maxZoom={1.5}
      >
        <Background color="#d9d0be" gap={24} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
