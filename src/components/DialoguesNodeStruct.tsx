import type { EditedDialogue, SerializedTreeNode } from '../Utilities/types'
import DialogueEditBlock from './DialogueEditBlock'

export default function DialogueEdit( {nodeTree, values, changeFunc} : 
  {nodeTree: SerializedTreeNode, 
    values: Record<string, EditedDialogue>,
    changeFunc: (
        register: string,
        values: EditedDialogue
    ) => void
   }){

    

    return (
    <div className="node-content" key={`${nodeTree.id}`}>
      {nodeTree.dialogues?.map((dialogue) => {
        // Create new function for edit
        function updateSingleBlock(values: EditedDialogue): void {
          changeFunc(dialogue.register, values);
        }

        return (
        <DialogueEditBlock
            key={`${nodeTree.id}-${dialogue.register}`}
            functionType={nodeTree.function ?? ''}
            isDefault={false}
            dialogue={dialogue}
            values={values[dialogue.register]}
            changeFunc={updateSingleBlock}
        />
        )})
      }

      {!nodeTree.dialogues?.length && <small>No dialogues</small>}
    </div>
  );
}