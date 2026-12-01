import React from 'react';
import {
  Car,
  Coffee,
  Coins,
  Dumbbell,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  Music,
  PawPrint,
  Plane,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Tag,
  TrendingUp,
  Utensils,
  Zap
} from 'lucide-react';

export const CATEGORY_ICON_OPTIONS: { name: string; label: string }[] = [
  { name: 'Tag', label: 'ทั่วไป' },
  { name: 'Utensils', label: 'อาหาร' },
  { name: 'Coffee', label: 'กาแฟ' },
  { name: 'Car', label: 'เดินทาง' },
  { name: 'ShoppingCart', label: 'ช้อปปิ้ง' },
  { name: 'Home', label: 'ที่พัก' },
  { name: 'Zap', label: 'บิล/ไฟ' },
  { name: 'HeartPulse', label: 'สุขภาพ' },
  { name: 'GraduationCap', label: 'การศึกษา' },
  { name: 'Film', label: 'บันเทิง' },
  { name: 'PawPrint', label: 'สัตว์เลี้ยง' },
  { name: 'Plane', label: 'ท่องเที่ยว' },
  { name: 'Dumbbell', label: 'ฟิตเนส' },
  { name: 'Smartphone', label: 'มือถือ/เน็ต' },
  { name: 'Coins', label: 'เงินเดือน' },
  { name: 'Laptop', label: 'ฟรีแลนซ์' },
  { name: 'TrendingUp', label: 'ลงทุน' },
  { name: 'ShoppingBag', label: 'ขายของ' },
  { name: 'Gift', label: 'โบนัส/ของขวัญ' },
  { name: 'Music', label: 'สตรีมมิ่ง' }
];

interface CategoryIconProps {
  name?: string;
  size?: number;
  color?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  name,
  size = 16,
  color
}) => {
  switch (name) {
    case 'Utensils':
      return <Utensils size={size} color={color} />;
    case 'Coffee':
      return <Coffee size={size} color={color} />;
    case 'Car':
      return <Car size={size} color={color} />;
    case 'ShoppingCart':
      return <ShoppingCart size={size} color={color} />;
    case 'Home':
      return <Home size={size} color={color} />;
    case 'Zap':
      return <Zap size={size} color={color} />;
    case 'HeartPulse':
      return <HeartPulse size={size} color={color} />;
    case 'GraduationCap':
      return <GraduationCap size={size} color={color} />;
    case 'Film':
      return <Film size={size} color={color} />;
    case 'PawPrint':
      return <PawPrint size={size} color={color} />;
    case 'Plane':
      return <Plane size={size} color={color} />;
    case 'Dumbbell':
      return <Dumbbell size={size} color={color} />;
    case 'Smartphone':
      return <Smartphone size={size} color={color} />;
    case 'Coins':
      return <Coins size={size} color={color} />;
    case 'Laptop':
      return <Laptop size={size} color={color} />;
    case 'TrendingUp':
      return <TrendingUp size={size} color={color} />;
    case 'ShoppingBag':
      return <ShoppingBag size={size} color={color} />;
    case 'Gift':
      return <Gift size={size} color={color} />;
    case 'Music':
      return <Music size={size} color={color} />;
    default:
      return <Tag size={size} color={color} />;
  }
};
