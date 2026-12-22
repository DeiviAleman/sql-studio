import { useEffect, useRef } from 'react';
import { basicSetup } from 'codemirror';
import { EditorView, keymap } from '@codemirror/view';
import { Compartment, EditorState, Prec } from '@codemirror/state';
import { SQLite, sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { CheckCircle2, Play, RotateCcw } from 'lucide-react';

interface SqlEditorProps {
  value: string;
  schema: Record<string, string[]>;
  theme: 'dark' | 'light';
  isRunning: boolean;
  onChange: (value: string) => void;
  onRun: (sqlText: string) => void;
  onValidate: (sqlText: string) => void;
  onResetDraft: () => void;
}

const lightEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#f8fafc',
      color: '#0f172a',
    },
    '.cm-content': {
      caretColor: '#0284c7',
    },
    '.cm-gutters': {
      backgroundColor: '#f1f5f9',
      color: '#64748b',
      borderRight: '1px solid #e2e8f0',
    },
    '.cm-activeLine': {
      backgroundColor: '#e2e8f066',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#e2e8f0',
      color: '#0f172a',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: '#bae6fd',
    },
  },
  { dark: false }
);

const baseEditorTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '14px',
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  '.cm-scroller': {
    overflow: 'auto',
    lineHeight: '1.6',
  },
  '.cm-content': {
    padding: '12px 0',
  },
});

export function SqlEditor({
  value,
  schema,
  theme,
  isRunning,
  onChange,
  onRun,
  onValidate,
  onResetDraft,
}: SqlEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompartmentRef = useRef(new Compartment());
  const schemaCompartmentRef = useRef(new Compartment());

  const callbacksRef = useRef({ onChange, onRun, onValidate });
  callbacksRef.current = { onChange, onRun, onValidate };

  useEffect(() => {
    if (!containerRef.current) return;

    const shortcuts = Prec.highest(
      keymap.of([
        {
          key: 'Mod-Enter',
          run: (view) => {
            callbacksRef.current.onRun(view.state.doc.toString());
            return true;
          },
        },
        {
          key: 'Mod-Shift-Enter',
          run: (view) => {
            callbacksRef.current.onValidate(view.state.doc.toString());
            return true;
          },
        },
      ])
    );

    const state = EditorState.create({
      doc: value,
      extensions: [
        basicSetup,
        schemaCompartmentRef.current.of(
          sql({
            dialect: SQLite,
            schema,
            upperCaseKeywords: true,
          })
        ),
        baseEditorTheme,
        themeCompartmentRef.current.of(
          theme === 'dark' ? oneDark : lightEditorTheme
        ),
        shortcuts,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            callbacksRef.current.onChange(update.state.doc.toString());
          }
        }),
        EditorView.contentAttributes.of({
          'aria-label': 'Editor de consultas SQL',
          spellcheck: 'false',
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reconfigure theme dynamically
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartmentRef.current.reconfigure(
        theme === 'dark' ? oneDark : lightEditorTheme
      ),
    });
  }, [theme]);

  // Reconfigure SQL autocomplete schema dynamically when switching datasets
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: schemaCompartmentRef.current.reconfigure(
        sql({
          dialect: SQLite,
          schema,
          upperCaseKeywords: true,
        })
      ),
    });
  }, [schema]);

  // Sync external value changes (exercise switch, load example, reset)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div className="editor-pane">
      <div className="editor-toolbar">
        <div className="editor-toolbar-left">
          <span className="editor-label">Editor SQL</span>
          <span className="editor-hint">SQLite · Ctrl+Enter ejecutar</span>
        </div>

        <div className="editor-actions">
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={onResetDraft}
            disabled={isRunning}
            title="Restaurar el código inicial de este ejercicio"
          >
            <RotateCcw size={14} />
            <span>Restaurar</span>
          </button>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => onRun(viewRef.current?.state.doc.toString() ?? value)}
            disabled={isRunning}
            title="Ejecutar sin validar (Ctrl+Enter)"
          >
            <Play size={14} />
            <span>Ejecutar</span>
          </button>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={() =>
              onValidate(viewRef.current?.state.doc.toString() ?? value)
            }
            disabled={isRunning}
            title="Comprobar tu solución (Ctrl+Shift+Enter)"
          >
            <CheckCircle2 size={14} />
            <span>Comprobar</span>
          </button>
        </div>
      </div>

      <div ref={containerRef} className="editor-host" />
    </div>
  );
}
