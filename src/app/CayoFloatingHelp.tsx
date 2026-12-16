'use client';
import { usePathname } from 'next/navigation';
import CayoChat from '@/features/assistant/CayoChat';
import WhatsAppFloat from './WhatsAppFloat';

export default function CayoFloatingHelp() {
  const pathname = usePathname();
  if (['/login', '/login-premium', '/registro'].includes(pathname)) return null;
  return <><CayoChat /><WhatsAppFloat /></>;
}
