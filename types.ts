export interface LocationData {
  latitude: number;
  longitude: number;
}

export interface WebSource {
  uri: string;
  title: string;
}

export interface MapPlace {
  placeId?: string;
  title: string;
  uri: string;
  placeAnswerSources?: {
    reviewSnippets?: {
      content: string;
      author?: string;
    }[];
  };
}

export interface GroundingChunk {
  web?: WebSource;
  maps?: MapPlace;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  groundingChunks?: GroundingChunk[];
  isLoading?: boolean;
}
