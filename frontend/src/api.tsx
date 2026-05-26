import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001/api';

const API = axios.create({ baseURL: BASE_URL });

export const getWsUrl = () => {
  return BASE_URL
    .replace('https://', 'wss://')
    .replace('http://', 'ws://');
};

export interface Room {
  id:          number;
  name:        string;
  description: string;
  emoji:       string;
}

export interface Message {
  id:         number;
  room_id:    number;
  username:   string;
  content:    string;
  created_at: string;
  type?:      string;
}

export interface MoodEntry {
  id:         number;
  username:   string;
  mood:       number;
  note?:      string;
  created_at: string;
}

export const joinPlatform    = (username: string) =>
  API.post('/join', { username });

export const checkUsername   = (username: string) =>
  API.get(`/check-username/${username}`);

export const getRooms        = () =>
  API.get<Room[]>('/rooms');

export const getMessages     = (roomId: number) =>
  API.get<Message[]>(`/rooms/${roomId}/messages`);

export const sendMessage     = (roomId: number, username: string, content: string) =>
  API.post(`/rooms/${roomId}/messages`, { username, content });

export const aiChat          = (message: string, history: any[]) =>
  API.post('/ai/chat', { message, history });

export const logMood         = (username: string, mood: number, note?: string) =>
  API.post('/mood', { username, mood, note });

export const getMoodHistory  = (username: string) =>
  API.get<MoodEntry[]>(`/mood/${username}`);