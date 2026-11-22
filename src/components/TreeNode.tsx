import {
  Handle,
  Position,
  type Node,
  type NodeProps
} from '@xyflow/react'

import DialogueEditStruct from './DialoguesNodeStruct'
import type { SceneNodeData } from '../Utilities/types'


export 

function SceneNodeView({ data }: NodeProps<Node<SceneNodeData>>) {
  const { originalType, node, values, changeFunc } = data

  const isDialogue = originalType === 'dialogue'

  return (
    <div className={`scene-node scene-node-${originalType}`}>
      <Handle type="target" position={Position.Top} />

      <div className="node-heading">
        <strong>{originalType}</strong>
        <span>{node.id}</span>
      </div>

      {isDialogue ? <div className={"nodrag"}>
        <DialogueEditStruct 
            nodeTree={node}
            values={values}
            changeFunc={changeFunc}/>
        </div> : (
        <div className="node-content">
          {originalType === 'root'
            ? 'Scene entry point'
            : originalType === 'branch'
              ? 'Control-flow branch'
              : 'Control-flow node'}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

export default  SceneNodeView