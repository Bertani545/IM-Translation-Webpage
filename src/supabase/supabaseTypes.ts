export interface RepeatingRow {
    id: number;
    type: number;
    address: string;
    original: string | null;
    metadata: string | null;
    function_type: string | null;
    en: string | null;
    es: string | null;
}

export interface RegisterRow {
    id: number;
    call_id: number;
    register: string;
    text_address: number | null;
    original: string | null;
    metadata: string | null;
    en: string | null;
    es: string | null;
    use_default: boolean;
    call_address: string;
    scene_id: number;
    scene_name: string;
    function_type: string;
}

export interface TreeNodeRow {
    id: number;
    scene_id: number | null; // For root node that is shared
    address: string;
    type: string;
}

export interface TreeEdgeRow {
    id: number;
    source: number;
    target: number;
    scene_id: number;
}


/////////////////////////7
//  Structure for the scene json
///////////////////////////
 
export interface DialogueState {
    register: string;
    register_id: number;
    text_address: number | null;
    original: string;
    metadata: string;
    en: string;
    es: string;
    use_default: boolean;
}


export interface FunctionCall {
    call_address: number;
    function_address: string;
    dialogues: Record<string, DialogueState>;
}

export interface SceneDialogues {
    scene : number;
    name : string;
    calls: Record<string, FunctionCall>;
}


///////////////////////////
//  Structure for the tree json
///////////////////////////


export interface TreeEdge {
    source: string;
    target: string;
}


export interface TreeNode {
    id: string;
    type: string;
}


export interface SceneTree {
    nodes: Record<string, TreeNode>;
    edges: TreeEdge[];
}