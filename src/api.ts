
import { serializeSceneTree } from './supabase/parseSupabase';
import { 
  getRepeatingInfoSupabase, 
  getRepeatingPageSupabase, 
  getRepeatingSceneSupabase, 
  getSceneDialoguesSupabase, 
  getSceneTreeSupabase, 
  saveDialogueEditsSupabase,
  saveRepeatingEditsSupabase,
  type RepeatingPageResult
} from './supabase/supabaseAPI';

import type { 
  EditDialogueModel,
  EditRepeatingModel,
  RepeatedInfo, 
  SerializedTree 
} from './Utilities/types';

const N_FUNCTIONS = parseInt(import.meta.env.VITE_N_FUNCTIONS);

export async function getRepeatingInfo(): Promise<RepeatedInfo> {
  return await getRepeatingInfoSupabase();
}


export async function getRepeatingPage(
    page: number,
    search = ""
): Promise<RepeatingPageResult> {
    if (!Number.isInteger(page) || page < 0) {
        throw new Error("No valid elements were found");
    }

    return await getRepeatingPageSupabase(page, search);
}


export async function getScene(
    sceneId: number
): Promise<SerializedTree> {

    if (
        !Number.isInteger(sceneId) ||
        sceneId < 1 ||
        sceneId >= N_FUNCTIONS
    ) {
        throw new Error("The scene doesn't exist");
    }

    const [tree, dialogues, repeating] = await Promise.all([
        getSceneTreeSupabase(sceneId),
        getSceneDialoguesSupabase(sceneId),
        getRepeatingSceneSupabase(sceneId)
    ]);

    return serializeSceneTree(dialogues, tree, repeating);
}



/*------------ Save procedures -----------------*/ 
export async function saveSceneDialogues(
  data : EditDialogueModel[]
): Promise<{ StatusCode: number; Message: string }> {
  return await saveDialogueEditsSupabase(data);
} 

export async function saveRepeatingDialogues(
  data: EditRepeatingModel[]
): Promise<{ StatusCode: number; Message: string }> {
  return await saveRepeatingEditsSupabase(data);
}

