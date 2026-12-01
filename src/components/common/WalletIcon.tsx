import React from 'react';
import { Briefcase, CreditCard, Landmark, PiggyBank, Wallet } from 'lucide-react';
import { WalletType } from '../../types';

interface WalletIconProps {
  name: string;
  size?: number;
  color?: string;
}

export const WALLET_TYPE_LABELS: Record<WalletType, string> = {
  Cash: 'เงินสด',
  Bank: 'บัญชีธนาคาร',
  'E-Wallet': 'อีวอลเล็ต',
  Savings: 'บัญชีเงินออม',
  'Credit Card': 'บัตรเครดิต'
};

export const WalletIcon: React.FC<WalletIconProps> = ({ name, size = 20, color }) => {
  switch (name) {
    case 'Landmark':
      return <Landmark size={size} color={color} />;
    case 'Briefcase':
      return <Briefcase size={size} color={color} />;
    case 'CreditCard':
      return <CreditCard size={size} color={color} />;
    case 'PiggyBank':
      return <PiggyBank size={size} color={color} />;
    default:
      return <Wallet size={size} color={color} />;
  }
};
