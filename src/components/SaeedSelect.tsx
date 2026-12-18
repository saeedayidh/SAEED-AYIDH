import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { FilterIcon } from './SiteIcons';

type Option = { value: string; label: string };
type Props = { value: string; onChange: (value: string) => void; label: string; options: Option[]; className?: string; compact?: boolean; showIcon?: boolean };

export function SaeedSelect({ value, onChange, label, options, className = '', compact = false, showIcon = true }: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [placement, setPlacement] = useState<'top' | 'bottom'>('bottom');
  const [maxHeight, setMaxHeight] = useState(280);
  const [alignEnd, setAlignEnd] = useState(false);
  const selected = options.findIndex(item => item.value === value);
  const current = options[selected] || options[0];
  const dismiss = (restore = false) => {
    setOpen(false);
    if (restore) trigger.current?.focus({ preventScroll: true });
  };
  const show = (index = selected >= 0 ? selected : 0) => {
    const rect = trigger.current?.getBoundingClientRect();
    if (rect) {
      const width = Math.max(rect.width, compact ? 100 : 160);
      const rtl = getComputedStyle(trigger.current!).direction === 'rtl';
      setAlignEnd(rtl ? rect.right - width < 8 : rect.left + width > window.innerWidth - 8);
      const below = window.innerHeight - rect.bottom - 16;
      const above = rect.top - 16;
      const top = below < Math.min(280, options.length * 42 + 10) && above > below;
      setPlacement(top ? 'top' : 'bottom');
      setMaxHeight(Math.max(80, Math.min(280, top ? above : below)));
    }
    setActive(Math.max(0, Math.min(index, options.length - 1)));
    setOpen(true);
  };
  const choose = (index: number) => {
    const opt = options[index];
    if (opt) onChange(opt.value);
    dismiss(true);
  };
  useEffect(() => {
    if (!open) return;
    menu.current?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  useEffect(() => {
    const list = menu.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!open || !list || !item) return;
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop - 5;
    else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight + 5;
  }, [active, open]);
  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'Escape': event.preventDefault(); dismiss(true); break;
      case 'ArrowDown': event.preventDefault(); setActive(i => Math.min(i + 1, options.length - 1)); break;
      case 'ArrowUp': event.preventDefault(); setActive(i => Math.max(i - 1, 0)); break;
      case 'Home': event.preventDefault(); setActive(0); break;
      case 'End': event.preventDefault(); setActive(options.length - 1); break;
      case 'Enter': case ' ': event.preventDefault(); choose(active); break;
      default: if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const match = options.findIndex(opt => opt.label.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()));
        if (match >= 0) { event.preventDefault(); setActive(match); }
      }
    }
  };
  return <div ref={root} className={`sba-select ${className}`} data-open={open} data-compact={compact} onBlur={event => {
    if (event.relatedTarget && !root.current?.contains(event.relatedTarget as Node)) setOpen(false);
  }}>
    <button ref={trigger} className="sba-select-trigger" type="button" aria-label={`${label}: ${current?.label || label}`} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined}
      onClick={() => open ? dismiss() : show()} onKeyDown={event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); show(); }
        else if (event.key === 'Escape' && open) { event.preventDefault(); dismiss(true); }
      }}>
      {showIcon && <FilterIcon className="h-4 w-4 shrink-0 text-[#D51F2B]"/>}
      <span className="sba-select-value">{current?.label || label}</span>
      <ChevronDown className={`sba-select-chevron ${compact ? 'h-3 w-3' : 'h-4 w-4'}`} aria-hidden="true"/>
    </button>
    {open && <div ref={menu} id={id} role="listbox" tabIndex={0} aria-label={label} aria-activedescendant={`${id}-${active}`} className="sba-select-menu" data-placement={placement} data-align-end={alignEnd} style={{ maxHeight }} onKeyDown={keyDown}>
      {options.map((opt, index) => <div key={opt.value} id={`${id}-${index}`} role="option" aria-selected={opt.value === value} data-active={active === index} className="sba-select-option" onMouseEnter={() => setActive(index)} onClick={() => choose(index)}>
        <span>{opt.label}</span>{opt.value === value && <Check className="sba-select-check h-4 w-4" aria-hidden="true"/>}
      </div>)}
    </div>}
  </div>;
}
