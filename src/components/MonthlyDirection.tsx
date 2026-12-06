import { useEffect, useRef, useState } from 'react';
import { useMonthlyFocus } from '@/hooks/useMonthlyFocus';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/lib/utils';

interface MonthlyDirectionInlineProps {
  /** Classes for the saved direction text (differs between desktop and mobile). */
  textClassName?: string;
}

/**
 * Monthly direction, editable in place on the Today page.
 * - Not set: a quiet prompt; tapping it opens an inline editor.
 * - Set: only the text itself; tapping it lets you revise it.
 * Enter saves, Shift+Enter adds a line break, Esc cancels, blur saves.
 */
export function MonthlyDirectionInline({ textClassName }: MonthlyDirectionInlineProps) {
  const { focusText, saveFocus } = useMonthlyFocus();
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cancelledRef = useRef(false);

  const startEdit = () => {
    cancelledRef.current = false;
    setValue(focusText);
    setIsEditing(true);
  };

  useEffect(() => {
    if (!isEditing) return;
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [isEditing]);

  // Grow the textarea with its content.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value, isEditing]);

  const commit = () => {
    if (cancelledRef.current) return;
    setIsEditing(false);
    if (value.trim() !== focusText.trim()) {
      saveFocus.mutate(value);
    }
  };

  const cancel = () => {
    cancelledRef.current = true;
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <textarea
        ref={textareaRef}
        value={value}
        rows={1}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            textareaRef.current?.blur();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            cancel();
          }
        }}
        enterKeyHint="done"
        placeholder={t('direction.monthPrompt')}
        aria-label={t('direction.monthlyDirection')}
        className="w-full resize-none overflow-hidden bg-transparent border-0 border-b border-foreground/15 focus:border-foreground/35 focus:outline-none text-sm leading-snug text-foreground/85 placeholder:text-muted-foreground/40 placeholder:italic py-0.5 transition-colors"
      />
    );
  }

  if (!focusText) {
    return (
      <button
        type="button"
        onClick={startEdit}
        className="text-left text-[13px] italic text-muted-foreground/50 hover:text-muted-foreground/80 transition-colors"
      >
        {t('direction.monthPrompt')}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={startEdit}
      title={t('common.edit')}
      className={cn('block w-full text-left cursor-text', textClassName)}
    >
      {focusText}
    </button>
  );
}
