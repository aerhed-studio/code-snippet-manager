[complete contents]
import Editor from '@monaco-editor/react';
import { MONACO_LANGUAGE_MAP } from '../../lib/constants';
import { SnippetEditorProps } from '../../types/index';

export function SnippetEditor({ 
  value, 
  language, 
  onChange, 
  readOnly = false, 
  height = '400px' 
}: SnippetEditorProps) {
  return (
    <Editor
      height={height}
      language={MONACO_LANGUAGE_MAP[language] ?? 'plaintext'}
      value={value}
      onChange={(v) => onChange(v ?? '')}
      options={{
        readOnly,
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
      }}
      theme="vs-dark"
    />
  );
}