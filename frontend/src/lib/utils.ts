import { clsx, type ClassValue } from 'clsx';
import { format, formatDistanceToNow } from 'date-fns';

export function cn(...inputs: ClassValue[]) { return clsx(inputs); }
export function formatDate(iso: string) { return format(new Date(iso), 'MMM d, yyyy'); }
export function formatRelativeDate(iso: string) { return formatDistanceToNow(new Date(iso), { addSuffix: true }); }
export function truncate(str: string, n: number) { return str.length > n ? str.slice(0, n) + '…' : str; }

export function getLanguageColor(lang: string): string {
  const colors: Record<string, string> = {
    javascript: 'bg-yellow-500',
    typescript: 'bg-blue-500',
    python: 'bg-green-500',
    java: 'bg-red-500',
    csharp: 'bg-purple-500',
    cpp: 'bg-blue-700',
    c: 'bg-gray-700',
    go: 'bg-cyan-500',
    rust: 'bg-orange-500',
    ruby: 'bg-red-600',
    php: 'bg-indigo-500',
    swift: 'bg-pink-500',
    kotlin: 'bg-blue-400',
    html: 'bg-orange-600',
    css: 'bg-blue-600',
    scss: 'bg-pink-600',
    sql: 'bg-gray-600',
    bash: 'bg-green-700',
    shell: 'bg-green-700',
    yaml: 'bg-blue-300',
    json: 'bg-yellow-400',
    markdown: 'bg-gray-300',
    dockerfile: 'bg-blue-600',
    plaintext: 'bg-gray-500',
  };
  return colors[lang] || 'bg-gray-500';
}