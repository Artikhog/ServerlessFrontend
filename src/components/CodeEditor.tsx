import { useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { go } from '@codemirror/lang-go';
import { json } from '@codemirror/lang-json';
import { oneDark } from '@codemirror/theme-one-dark';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: 'java' | 'python' | 'go' | 'json';
  height?: string;
  className?: string;
  readOnly?: boolean;
}

export function CodeEditor({
  value,
  onChange,
  language,
  height = '300px',
  className,
  readOnly = false,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const getLanguageExtension = useCallback(() => {
    switch (language) {
      case 'java':
        return javascript({ jsx: false });
      case 'python':
        return python();
      case 'go':
        return go();
      case 'json':
        return json();
      default:
        return javascript();
    }
  }, [language]);

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border',
        isDark ? 'border-border' : 'border-input',
        className
      )}
    >
      <CodeMirror
        value={value}
        height={height}
        theme={isDark ? oneDark : 'light'}
        extensions={[getLanguageExtension()]}
        onChange={onChange}
        readOnly={readOnly}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: true,
        }}
        className="text-sm"
      />
    </div>
  );
}
