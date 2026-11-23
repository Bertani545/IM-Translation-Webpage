
import { useCallback, useState } from 'react'
import {
  ReactFlow,
  Background,
  //Controls,
  //MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from '@xyflow/react'

import '@xyflow/react/dist/style.css'

import { getScene, saveSceneDialogues } from '../api'
import type { EditDialogueModel, EditedDialogue, SaveStatus, SceneNodeData, SerializedTree } from '../Utilities/types'
import SceneNodeView from '../components/TreeNode'
import layoutScene from '../components/LayoutScene'
import ReturnHome from '../components/ReturnHomeButton'
import CopyBar from '../components/CopyUtilities'
import HelpButton from '../components/HelpButton'
import SaveNotification from '../components/SaveNotification'

import { useAuth } from '../supabase/AuthContext'

const nodeTypes = {
  sceneNode: SceneNodeView,
}


export default function SceneEditor() {
  const [sceneId, setSceneId] = useState('0')
  const [scene, setScene] = useState<SerializedTree | null>(null)
  const [nodes, setNodes, onNodesChange] =
    useNodesState<Node<SceneNodeData>>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [loadingScene, setLoadingScene] = useState(false)
  const [error, setError] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus | null>(null);

  const { session } = useAuth()

  // ---- Elements needed to retrive the dialogues from the nodes
  const [dialogueEdits, setDialogueEdits] = useState<
      Record<string, Record<string, EditedDialogue>>
  >({});

  const handleDialogueChange = useCallback((
      nodeId: string,
      register: string,
      values: EditedDialogue
  ) => {
      // Update the centralized dialogue collection
      setDialogueEdits(prev => ({
          ...prev,
          [nodeId]: {
              ...prev[nodeId],
              [register]: values
          }
      }));

      // Update the corresponding React Flow node
      setNodes(prevNodes =>
          prevNodes.map(node => {
              if (node.id !== nodeId) return node;

              return {
                  ...node,
                  data: {
                      ...node.data,
                      values: {
                          ...node.data.values,
                          [register]: values
                      }
                  }
              };
          })
      );
  }, [setNodes]);

  // ----------------
  const loadScene = useCallback(async () => {
    const id = Number(sceneId)

    if (!Number.isInteger(id) || id < 0) {
      setError('Enter a valid non-negative scene number.')
      return
    }

    setLoadingScene(true)
    setError('')

    try {
      const result = await getScene(id)
      const graph = layoutScene({
        tree: result,
        values: dialogueEdits,
        changeFunc: handleDialogueChange
      });

      setScene(result)
      setNodes(graph.nodes)
      setEdges(graph.edges)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load scene.')
    } finally {
      setLoadingScene(false)
    }
  }, [sceneId, setNodes, setEdges])



  // Save procedures
  async function handleSave() {
    setSaving(true);
    setSaveStatus(null);

    try{
      // Build payload

      const edited_dialogues: EditDialogueModel[] = []
      Object.entries(dialogueEdits).forEach(
                          ([nodeId, dialogues]) => ([
                            nodeId,
                            Object.entries(dialogues).forEach(
                              ([_, data]) =>  {
                                edited_dialogues.push({
                                  en: data.en,
                                  es: data.es,
                                  use_default: data.useDefault,
                                  id: data.db_id,
                                  type: data.type
                                })
                              })
                          ])
                        )


      await saveSceneDialogues(edited_dialogues);
      setSaveStatus({
          type: 'success',
          message: 'Dialogues saved successfully!'
      });
      setDialogueEdits({});
      loadScene();

    } catch (err){
      setSaveStatus({
            type: 'error',
            message: err instanceof Error
                ? err.message
                : 'Could not save dialogues.'
        });
    } finally {
      setSaving(false);
    }

  }


  return (
    <>
      <header className="toolbar">
        <div>
          <h1>Translation Tool</h1>
          <p>
            {scene
              ? `Scene ${scene.scene}: ${scene.name}`
              : 'Load a scene to view its control-flow graph.'}
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            void loadScene()
          }}
        >
          <label htmlFor="scene-id">Scene ID</label>
          <input
            id="scene-id"
            type="number"
            min="0"
            max="795"
            value={sceneId}
            onChange={(event) => setSceneId(event.target.value)}
          />
          <button type="submit" disabled={loadingScene}>
            {loadingScene ? 'Loading…' : 'Load scene'}
          </button>
        </form>
        {session && <button
            onClick={handleSave}
            disabled={saving || !Object.keys(dialogueEdits).length}
        >
            {saving ? 'Saving...' : 'Save Edits'}
        </button>}
      </header>
      <CopyBar/>
      <HelpButton/>
      <SaveNotification
          status={saveStatus}
          onClose={() => setSaveStatus(null)} // Deletes it 
      />

      {error && <div className="error-message">{error}</div>}

      <section className="graph-container">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          minZoom={0.05}
          maxZoom={2}
        >
          <Background />
          {/*<Controls />*/}
        </ReactFlow>
      </section>
      <ReturnHome />
    </>
  )
}
