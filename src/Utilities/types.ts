// Final tree
export interface SerializedDialogueState {
  register: string
  register_id: number
  type: string;
  text_address: string | null
  original: string | null
  metadata: string | null
  en: string | null
  es: string | null
  use_default: boolean
}

export interface SerializedTreeNode {
  id: string
  type: string
  function?: string | null
  dialogues?: SerializedDialogueState[] | null
}

export interface TreeEdge {
  source: string
  target: string
}

export interface SerializedTree {
  scene: number
  name: string
  nodes: Record<string, SerializedTreeNode>
  edges: TreeEdge[]
}

// Repated dialogue
export interface RepeatedData {
    repeated_id: number
    original: string
    metadata: string
    type: string
    en: string
    es: string
    use_default: false
    register: ""
}

export interface RepeatedModel {
  dialogues: Record<string , RepeatedData>
}

export interface RepeatedInfo {
  page_size: number
  default_page: number
  page_count: number
}


// Tree types
export interface SceneNodeData extends Record<string, unknown> {
  originalType: string
  node: SerializedTreeNode
  values: Record<string, EditedDialogue>
  changeFunc: (
      register: string,
      values: EditedDialogue
  ) => void
}


export interface EditedDialogue {
    en: string;
    es: string;
    useDefault: boolean;
    type: string;
    db_id: number;
}


// Save stuff
export interface SaveStatus {
    type: 'success' | 'error';
    message: string;
}

export interface EditDialogueModel {
  en: string
  es: string
  use_default: boolean
  id: number
  type: string;
}


export interface EditRepeatingModel {
  en: string
  es: string
  id: number
  type: string;
}
