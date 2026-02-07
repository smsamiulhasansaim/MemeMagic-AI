
import { Template } from './types';

export const TRENDING_TEMPLATES: Template[] = [
  { id: '1', name: 'Distracted Boyfriend', url: 'https://picsum.photos/seed/meme1/600/400' },
  { id: '2', name: 'Doge', url: 'https://picsum.photos/seed/meme2/600/600' },
  { id: '3', name: 'Woman Yelling at Cat', url: 'https://picsum.photos/seed/meme3/600/400' },
  { id: '4', name: 'Drake Hotline Bling', url: 'https://picsum.photos/seed/meme4/600/800' },
  { id: '5', name: 'Two Buttons', url: 'https://picsum.photos/seed/meme5/600/600' },
  { id: '6', name: 'This is Fine', url: 'https://picsum.photos/seed/meme6/600/400' },
  { id: '7', name: 'Change My Mind', url: 'https://picsum.photos/seed/meme7/600/400' },
  { id: '8', name: 'Spider-Man Pointing', url: 'https://picsum.photos/seed/meme8/600/400' },
];

export const APP_MODES = {
  BROWSE: 'browse',
  EDIT: 'edit'
} as const;
