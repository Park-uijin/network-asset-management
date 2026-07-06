export interface GraphNode {
  id: string;
  hostname: string;
  vendor: string | null;
}

export interface GraphEdge {
  source: string;
  target: string;
  discovered_via: string;
  link_type: string;
}

export interface TopologyGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
