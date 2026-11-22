import dagre from '@dagrejs/dagre'
import type { EditedDialogue, SceneNodeData, SerializedTree, SerializedTreeNode } from '../Utilities/types'
import {
  type Node,
  type Edge,
} from '@xyflow/react'
import CallsInfo from '../Utilities/functionCallsInfo'


const NODE_WIDTH = 900; // 36em, assuming 16px base font
const SMALL_WIDTH = 1000; // 10em
const SMALL_HEIGHT = 80; // 5em

function getNodeDimensions(node: SerializedTreeNode) {
  if (node.type !== 'dialogue') {
    return {
      width: SMALL_WIDTH,
      height: SMALL_HEIGHT + 200,
    }
  }

  //const count = node.dialogues?.length ?? 1
  const count = CallsInfo[node.function || '']?.dialogueNumber || 0;
  return {
    width: NODE_WIDTH,
    height: 400 + count * 200,
  }
}


function layoutScene({tree, values, changeFunc}: {
  tree:SerializedTree
  values: Record<string, Record<string, EditedDialogue>>
  changeFunc: (
      nodeId: string,
      register: string,
      values: EditedDialogue
  ) => void
}): {
  nodes: Node<SceneNodeData>[]
  edges: Edge[]
} {
  const graph = new dagre.graphlib.Graph()
  graph.setDefaultEdgeLabel(() => ({}))
  graph.setGraph({
    rankdir: 'TB',
    nodesep: 45,
    ranksep: 85,
    marginx: 30,
    marginy: 30,
  })

  const nodes: Node<SceneNodeData>[] = Object.values(tree.nodes).map(
    (node) => {

      // Set the initital state for the values
      const nodeVals = values[node.id] ?? {};

      function updateNodeVals(register: string, values: EditedDialogue): void {
        changeFunc(node.id, register, values);
      }

      return ({
      id: node.id,
      type: 'sceneNode',
      position: { x: 0, y: 0 },
      data: {
        originalType: node.type,
        node,
        values: nodeVals,
        changeFunc: updateNodeVals
      },
    })
    },
  )

  const edges: Edge[] = tree.edges.map((edge, index) => ({
    ...edge,
    id: edge.id ?? `${edge.source}-${edge.target}-${index}`,
    source: edge.source,
    target: edge.target,
    type: 'smoothstep',
  }))

  for (const node of nodes) {
    const dimensions = getNodeDimensions(node.data.node)

    graph.setNode(node.id, dimensions)
  }

  for (const edge of edges) {
    if (graph.hasNode(edge.source) && graph.hasNode(edge.target)) {
      graph.setEdge(edge.source, edge.target)
    }
  }

  dagre.layout(graph)

  
  for (const node of nodes) {
    const position = graph.node(node.id)

    if (!position) continue

    const dimensions = getNodeDimensions(node.data.node)

    node.position = {
      x: position.x + dimensions.width / 2,
      y: position.y - dimensions.height / 2,
    }
  }
  

  return { nodes, edges }
}

export default layoutScene