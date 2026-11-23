import type { 
    RepeatedData, 
    SerializedDialogueState, 
    SerializedTree, 
    SerializedTreeNode 
} from "../Utilities/types";

import type { 
    DialogueState, 
    FunctionCall, 
    RegisterRow, 
    RepeatingRow, 
    SceneDialogues, 
    SceneTree, 
    TreeEdge, 
    TreeEdgeRow, 
    TreeNode, 
    TreeNodeRow 
} from "./supabaseTypes";


export function supabaseToRepeating(
    data: RepeatingRow[]
): Record<string, RepeatedData> {

    const formattedData: Record<string, RepeatedData> = {};

    for (const d of data) {
        formattedData[d.address] = {
            repeated_id: d.id,
            original: d.original ?? "",
            metadata: d.metadata ?? "",
            type: d.function_type ?? "",
            en: d.en ?? "",
            es: d.es ?? "",

            // Defualt values only for normalization
            use_default: false,
            register: ""
        };
    }

    return formattedData;
}

export function supabaseToScene(
    data: RegisterRow[]
): SceneDialogues {

    if (data.length === 0) {
        throw new Error("No valid elements were found");
    }

    const groupedCalls: Record<string, RegisterRow[]> = {};

    for (const register of data) {
        const address = register.call_address;

        if (!groupedCalls[address]) {
            groupedCalls[address] = [];
        }

        groupedCalls[address].push(register);
    }

    const calls: Record<string, FunctionCall> = {};

    for (const [address, related] of Object.entries(groupedCalls)) {
        const functionAddress = related[0].function_type;

        const dialogues: Record<string, DialogueState> = {};

        for (const register of related) {
            dialogues[register.register] = {
                register: register.register,
                register_id: register.id,
                text_address: register.text_address ?? 0,
                original: register.original ?? "NO DIALOGUE",
                metadata: register.metadata ?? "",
                en: register.en ?? "",
                es: register.es ?? "",
                use_default: register.use_default
            };
        }

        calls[address] = {
            call_address: parseInt(address, 16),
            function_address: functionAddress,
            dialogues
        };
    }

    return {
        scene: data[0].scene_id,
        name: data[0].scene_name,
        calls
    };
}

export function supabaseToTree(
    nodes: TreeNodeRow[],
    edges: TreeEdgeRow[]
): SceneTree {

    const nodeMap: Record<number, string> = {};
    const nodesStruct: Record<string, TreeNode> = {};
    const edgesList: TreeEdge[] = [];

    for (const node of nodes) {
        nodeMap[node.id] = node.address;

        nodesStruct[node.address] = {
            id: node.address,
            type: node.type
        };
    }

    for (const edge of edges) {
        const source = nodeMap[edge.source];
        const target = nodeMap[edge.target];

        if (source === undefined || target === undefined) {
            throw new Error(
                `Invalid tree edge: ${edge.source} -> ${edge.target}`
            );
        }

        edgesList.push({
            source,
            target
        });
    }

    return {
        nodes: nodesStruct,
        edges: edgesList
    };
}


function parseNode(
    node: TreeNode,
    calls: Record<string, FunctionCall>,
    repeated: Record<string, RepeatedData>
): SerializedTreeNode {

    if (node.type !== "dialogue") {
        return {
            id: node.id,
            type: node.type
        };
    }

    const call = calls[node.id];

    if (!call) {
        throw new Error(`Missing function call for node ${node.id}`);
    }

    const dialogues: SerializedDialogueState[] = [];

    for (const [register, dialogueInfo] of Object.entries(call.dialogues)) {

        const textAddress = dialogueInfo.text_address === null
            ? null
            : `0x${dialogueInfo.text_address
                .toString(16)
                .toUpperCase()
                .padStart(8, "0")}`;

        let en: string;
        let es: string;

        if (
            dialogueInfo.use_default &&
            textAddress !== null &&
            textAddress !== "0x00000000"
        ) {
            const info = repeated[textAddress];

            if (!info) {
                throw new Error(
                    `Missing repeating dialogue: ${textAddress}`
                );
            }

            en = info.en;
            es = info.es;
        } else {
            en = dialogueInfo.en;
            es = dialogueInfo.es;
        }

        dialogues.push({
            register,
            register_id: dialogueInfo.register_id,
            type: node.type,
            text_address: textAddress,
            original: dialogueInfo.original ?? "",
            metadata: dialogueInfo.metadata ?? "",
            en: en ?? "",
            es: es ?? "",
            use_default: dialogueInfo.use_default
        });
    }

    return {
        id: node.id,
        type: "dialogue",
        function: call.function_address,
        dialogues
    };
}


export function serializeSceneTree(
    dialogues: SceneDialogues,
    tree: SceneTree,
    repeated: Record<string, RepeatedData>
): SerializedTree {

    const serializedNodes: Record<string, SerializedTreeNode> = {};

    for (const [nodeId, node] of Object.entries(tree.nodes)) {
        serializedNodes[nodeId] = parseNode(
            node,
            dialogues.calls,
            repeated
        );
    }

    return {
        scene: dialogues.scene,
        name: dialogues.name,
        nodes: serializedNodes,
        edges: tree.edges
    };
}