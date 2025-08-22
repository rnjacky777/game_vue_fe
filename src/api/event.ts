import api from '../services/axios';

export interface EventDrawRequest {
  map_id: number;
  map_area_id: number;
}

export interface StorySegment {
  name: string;
  text: string;
}

export interface EventDrawResponse {
  name: string;
  eventId: number;
  eventStory: StorySegment[];
  resultName: string;
  resultStory: StorySegment[];
}

/**
 * 抽取事件
 * @param data - 事件抽取請求參數
 * @returns Promise<EventDrawResponse>
 */
export async function drawEvent(data: EventDrawRequest): Promise<EventDrawResponse> {
  try {
    const response = await api.post<EventDrawResponse>('/event/draw', data);
    return response.data;
  } catch (error) {
    console.error('抽取事件失敗:', error);
    throw error;
  }
}
