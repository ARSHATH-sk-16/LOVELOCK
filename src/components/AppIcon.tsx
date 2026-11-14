
import React from 'react';
import {
  Home,
  MessageCircle,
  Heart,
  UserRound,
  Settings,
  Image,
  Video,
  ShieldCheck,
  Bell,
  HeartHandshake,
  ArrowLeft,
  LogOut,
  Pencil,
  Paperclip,
  Send,
  HeartCrack,
  MoreVertical,
  X,
  Play,
  ChevronRight,
  Trash2,
} from 'lucide-react-native';

const icons = {
  home: Home,
  chat: MessageCircle,
  heart: Heart,
  profile: UserRound,
  settings: Settings,
  image: Image,
  video: Video,
  privacy: ShieldCheck,
  notifications: Bell,
  connection: HeartHandshake,
  back: ArrowLeft,
  logout: LogOut,
  edit: Pencil,
  attachment: Paperclip,
  send: Send,
  breakup: HeartCrack,
  more: MoreVertical,
  close: X,
  play: Play,
  chevronRight: ChevronRight,
  delete: Trash2,
  'heart-crack': HeartCrack,
  'heart-handshake': HeartHandshake,
};

export type AppIconName = keyof typeof icons;

type Props = {
  name: AppIconName;
  size?: number;
  color?: string;
};

export default function AppIcon({
  name,
  size = 24,
  color = '#F078AC',
}: Props) {
  const Icon = icons[name];

  if (!Icon) {
    console.warn(`AppIcon: icon "${name}" was not found.`);
    return null;
  }

  return <Icon size={size} color={color} strokeWidth={2} />;
}
