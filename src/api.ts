
import type { 
  EditDialogueModel,
  EditRepeatingModel,
  RepeatedData, 
  RepeatedInfo, 
  SerializedTree 
} from './Utilities/types'
import { supabase } from './supabase/supabase'

export async function getScene(sceneId: number): Promise<SerializedTree> {
  const response = await fetch(`/api/scene/${sceneId}`)
  
  if (!response.ok) {
    throw new Error(
      `Failed to load scene ${sceneId}: HTTP ${response.status}`,
    )
  }
  return response.json() as Promise<SerializedTree>
}

export async function getRepeatingInfo(): Promise<RepeatedInfo> {
  const response = await fetch('/api/repeating_info')

  if (!response.ok) {
      throw new Error(
        'Falided to get the default page'
      );
  }
  return response.json() as Promise<RepeatedInfo>
}

export async function getRepeatingPage(page: number): Promise<Record<string , RepeatedData>> {
  const response = await fetch(`/api/repeating/${page}`)

  if (!response.ok) {
      throw new Error(
        'Falided to load the repeating dialogues'
      );
  }
  return response.json() as Promise<Record<string , RepeatedData>>
}

export async function getRepeating() : Promise<Record<string , RepeatedData>> {
  const response = await fetch('/api/repeating')

  if (!response.ok) {
      throw new Error(
        'Falided to load the repeating dialogues'
      );
  }
  return response.json() as Promise<Record<string , RepeatedData>>
}


export async function saveSceneDialogues(data : EditDialogueModel[]): Promise<void> {

  const authHeaders = await getAuthHeaders();

  const response = await fetch("/api/save_scene", {
    method: "POST",
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
        errorData.detail
      );
  }
} 

export async function saveRepeatingDialogues(data: EditRepeatingModel[]): Promise<void> {

  const authHeaders = await getAuthHeaders();
  const response = await fetch("/api/save_repeating", {
    method: "POST",
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
        errorData.detail
      );
  }
}


async function getAuthHeaders(): Promise<HeadersInit> {
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    throw new Error('You must be logged in to save changes.')
  }

  return {
    Authorization: `Bearer ${session.access_token}`,
  }
}