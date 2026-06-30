export type DinoBreed = 'T-Rex' | 'Triceratops' | 'Brachiosaurus' | 'Stegosaurus' | 'Velociraptor';
export type BackpackColor = 'Red' | 'Green' | 'Blue' | 'Yellow' | 'Pink' | 'Purple';
export type CaptionStyle = 'instagram' | 'tiktok' | 'comic' | 'neon';
export type MusicGenre = 'bouncy' | 'orchestral' | 'lofi' | 'cartoon';

export interface ReelScene {
  id: number;
  timeStart: number; // in seconds
  timeEnd: number; // in seconds
  title: string;
  description: string;
  visualPrompt: string;
  caption: string;
  narratorLine: string;
  soundEffect: string;
  audioAction: string; // sound trigger key
  imageUrl: string;
  interactivePrompt: string;
  interactiveSuccess: string;
}

export interface ReelSettings {
  dinoName: string;
  breed: DinoBreed;
  backpackColor: BackpackColor;
  captionStyle: CaptionStyle;
  musicGenre: MusicGenre;
  isMuted: boolean;
  isPlaying: boolean;
}
