from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI()

# The React dev server (http://localhost:3000) calls this API from the browser,
# so we must allow cross-origin requests. Open for local development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_methods=['*'],
    allow_headers=['*'],
)


# We only need the fields below; Pydantic ignores the other properties React
# Flow sends on each node/edge (position, data, type, etc.) by default.
class Node(BaseModel):
    id: str


class Edge(BaseModel):
    source: str
    target: str


class Pipeline(BaseModel):
    nodes: List[Node]
    edges: List[Edge]


def is_dag(node_ids: List[str], edges: List[Edge]) -> bool:
    """Return True if the directed graph has no cycles.

    Uses DFS with a "recursion stack" (the nodes on the current path). If we
    ever reach a node that's already on the current path, we've found a back
    edge, which means a cycle -> not a DAG.
    """
    # Build an adjacency list: source -> [targets]. Ignore edges that point to
    # nodes we don't know about, to stay robust to malformed input.
    adjacency = {node_id: [] for node_id in node_ids}
    for edge in edges:
        if edge.source in adjacency and edge.target in adjacency:
            adjacency[edge.source].append(edge.target)

    visited = set()    # nodes fully explored
    in_stack = set()   # nodes on the current DFS path (the recursion stack)

    def has_cycle(node: str) -> bool:
        visited.add(node)
        in_stack.add(node)

        for neighbor in adjacency[node]:
            if neighbor not in visited:
                if has_cycle(neighbor):
                    return True
            elif neighbor in in_stack:
                return True  # back edge to a node on the current path -> cycle

        in_stack.remove(node)  # done with this node; leave the current path
        return False

    for node_id in node_ids:
        if node_id not in visited:
            if has_cycle(node_id):
                return False  # a cycle exists -> not a DAG
    return True


@app.get('/')
def read_root():
    return {'Ping': 'Pong'}


@app.post('/pipelines/parse')
def parse_pipeline(pipeline: Pipeline):
    node_ids = [node.id for node in pipeline.nodes]
    return {
        'num_nodes': len(pipeline.nodes),
        'num_edges': len(pipeline.edges),
        'is_dag': is_dag(node_ids, pipeline.edges),
    }
