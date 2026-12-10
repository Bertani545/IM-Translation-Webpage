import type { 
  EditDialogueModel,
  EditRepeatingModel,
  RepeatedData, 
  RepeatedInfo
} from '../Utilities/types';
import { supabase } from './supabase';
import type { RegisterRow, RepeatingRow, SceneDialogues, SceneTree, TreeEdgeRow, TreeNodeRow } from './supabaseTypes';
import { supabaseToRepeating, supabaseToScene, supabaseToTree } from './parseSupabase';
import { LineCompliesSize } from '../Utilities/ParsingUtilities';
const PAGE_SIZE = parseInt(import.meta.env.VITE_PAGE_SIZE);

export interface RepeatingPageResult {
    items: Record<string, RepeatedData>;
    totalCount: number;
}

export async function getRepeatingInfoSupabase(): Promise<RepeatedInfo> {
  const { data: incomplete, error: incompleteError } = await supabase
        .from("repeating_details")
        .select("id")
        .order("id")
        .or("en.is.null,es.is.null")
        .limit(1);

    if (incompleteError) throw incompleteError;

    const entryId = incomplete?.[0]?.id ?? 0; // Default page if everything is translated

    const { count, error: countError } = await supabase
        .from("repeating_details")
        .select("*", { count: "exact", head: true });

    if (countError) throw countError;

    const repeatingTotal = count ?? 0;

    return {
        page_size: PAGE_SIZE,
        default_page: Math.floor((entryId - 1) / PAGE_SIZE),
        page_count: Math.ceil(repeatingTotal / PAGE_SIZE)
    };
}



export async function getRepeatingPageSupabase(
    page: number,
    search = ""
): Promise<RepeatingPageResult> {
    const startIndex = page * PAGE_SIZE;
    const endIndex = (page + 1) * PAGE_SIZE - 1;
    const trimmedSearch = search.trim();

    let query = supabase
        .from("repeating_details")
        .select("*", { count: "exact" })
        .order("id");

    if (trimmedSearch.length > 0) {
        query = query.ilike("original", `%${trimmedSearch}%`);
    }

    const { data, error, count } = await query.range(startIndex, endIndex);

    if (error) throw error;

    if (!data || data.length === 0) {
        return {
            items: {},
            totalCount: count ?? 0,
        };
    }

    return {
        items: supabaseToRepeating(data as RepeatingRow[]),
        totalCount: count ?? data.length,
    };
}


export async function getSceneTreeSupabase(
    sceneId: number
): Promise<SceneTree> {

    const [edgesResponse, nodesResponse] = await Promise.all([

        supabase
            .from("tree-edges")
            .select("*")
            .eq("scene_id", sceneId),

        supabase
            .from("tree-nodes")
            .select("*")
            .or(`scene_id.eq.${sceneId},id.eq.0`)

    ]);

    if (edgesResponse.error) throw edgesResponse.error;
    if (nodesResponse.error) throw nodesResponse.error;

    const edges = edgesResponse.data as TreeEdgeRow[];
    const nodes = nodesResponse.data as TreeNodeRow[];

    if (edges.length === 0 || nodes.length === 0) {
        throw new Error("No valid elements were found");
    }

    return supabaseToTree(nodes, edges);
}

export async function getSceneDialoguesSupabase(
    sceneId: number
): Promise<SceneDialogues> {

    const { data, error } = await supabase
        .from("register_details")
        .select("*")
        .eq("scene_id", sceneId);

    if (error) throw error;

    if (!data || data.length === 0) {
        throw new Error("No valid elements were found");
    }

    return supabaseToScene(data as RegisterRow[]);
}


export async function getRepeatingSceneSupabase(
    sceneId: number
): Promise<Record<string, RepeatedData>> {

    const { data, error } = await supabase
        .from("repeating_for_scene")
        .select("*")
        .eq("scene_id", sceneId);

    if (error) throw error;

    return supabaseToRepeating(data as RepeatingRow[]);
}


// Save stuff

async function requireAuthenticatedUser(): Promise<void> {

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        throw new Error("Missing or invalid authentication");
    }
}

export async function saveRepeatingEditsSupabase(
    vals: EditRepeatingModel[]
): Promise<{ StatusCode: number; Message: string }> {
    if (vals.length === 0) {
        return {
            StatusCode: 200,
            Message: "Nothing to update"
        };
    }

    await requireAuthenticatedUser();

    for (const edit of vals) {
        if (
            !LineCompliesSize(edit.en, edit.type) ||
            !LineCompliesSize(edit.es, edit.type)
        ) {
            throw new Error(
                `The dialogue with id ${edit.id} has an invalid length`
            );
        }
    }

    const { data, error } = await supabase.rpc(
        "update_repeated_dialogues",
        { rows: vals }
    );

    if (error) throw error;

    return {
        StatusCode: 200,
        Message: `Updated Correctly ${data?.length ?? 0} entries`
    };
}


export async function saveDialogueEditsSupabase(
    vals: EditDialogueModel[]
): Promise<{ StatusCode: number; Message: string }> {

    if (vals.length === 0) {
        return {
            StatusCode: 200,
            Message: "Nothing to update"
        };
    }

    await requireAuthenticatedUser();

    for (const edit of vals) {
        if (
            !LineCompliesSize(edit.en, edit.type) ||
            !LineCompliesSize(edit.es, edit.type)
        ) {
            throw new Error(
                `The dialogue with id ${edit.id} has an invalid length`
            );
        }
    }

    const { data, error } = await supabase.rpc(
        "update_registers",
        { rows: vals }
    );

    if (error) throw error;

    return {
        StatusCode: 200,
        Message: `Updated Correctly ${data?.length ?? 0} entries`
    };
}