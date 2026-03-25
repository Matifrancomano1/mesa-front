import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PageMetadata } from '@/types';

// ─────────────────────────────────────────────
// Button
// ─────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn('btn', `btn--${variant}`, `btn--${size}`, className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 size={14} className="spin" /> : icon}
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────
// Badge
// ─────────────────────────────────────────────
type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span className={cn('badge', `badge--${variant}`, className)}>
      {children}
    </span>
  );
}

// Semantic helpers
export function estadoCasoBadge(estado: string) {
  const map: Record<string, BadgeVariant> = {
    SOLICITADO: 'info',
    ASIGNADO: 'purple',
    EN_CURSO: 'warning',
    CERRADO: 'success',
  };
  const labels: Record<string, string> = {
    SOLICITADO: 'Solicitado',
    ASIGNADO: 'Asignado',
    EN_CURSO: 'En curso',
    CERRADO: 'Cerrado',
  };
  return <Badge variant={map[estado] ?? 'default'}>{labels[estado] ?? estado}</Badge>;
}

export function prioridadBadge(p: string) {
  const map: Record<string, BadgeVariant> = { ALTA: 'danger', MEDIA: 'warning', BAJA: 'info' };
  const labels: Record<string, string> = { ALTA: 'Alta', MEDIA: 'Media', BAJA: 'Baja' };
  return <Badge variant={map[p] ?? 'default'}>{labels[p] ?? p}</Badge>;
}

export function alertaBadge(estado: string) {
  const map: Record<string, BadgeVariant> = {
    VIGENTE: 'success',
    POR_VENCER: 'warning',
    URGENTE: 'danger',
    VENCIDO: 'danger',
  };
  return <Badge variant={map[estado] ?? 'default'}>{estado.replace('_', ' ')}</Badge>;
}

export function activoBadge(activo: boolean) {
  return <Badge variant={activo ? 'success' : 'default'}>{activo ? 'Activo' : 'Inactivo'}</Badge>;
}

// ─────────────────────────────────────────────
// Card
// ─────────────────────────────────────────────
interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

export function Card({ children, className, padding = true }: CardProps) {
  return (
    <div className={cn('card', padding && 'card--padded', className)}>
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────
// StatCard
// ─────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  variant?: 'default' | 'danger' | 'warning' | 'success';
  sub?: string;
}

export function StatCard({ label, value, icon, variant = 'default', sub }: StatCardProps) {
  return (
    <div className={cn('stat-card', `stat-card--${variant}`)}>
      <div className="stat-card__icon">{icon}</div>
      <div className="stat-card__body">
        <div className="stat-card__value">{value}</div>
        <div className="stat-card__label">{label}</div>
        {sub && <div className="stat-card__sub">{sub}</div>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Modal
// ─────────────────────────────────────────────
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: React.ReactNode;
}

export function Modal({ open, onClose, title, children, size = 'md', footer }: ModalProps) {
  if (!open) return null;
  return createPortal(
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal aria-label={title}>
      <div
        className={cn('modal', `modal--${size}`)}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal__header">
          <h2 className="modal__title">{title}</h2>
          <button className="modal__close" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

// ─────────────────────────────────────────────
// ConfirmDialog
// ─────────────────────────────────────────────
interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
}

export function ConfirmDialog({
  open, onClose, onConfirm, title, message, confirmLabel = 'Confirmar', loading = false
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm"
      footer={
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      }
    >
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <AlertTriangle size={20} color="var(--color-danger)" style={{ flexShrink: 0, marginTop: 2 }} />
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{message}</p>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────
// DataTable
// ─────────────────────────────────────────────
export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  width?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  rowKey: (row: T) => string | number;
}

export function DataTable<T>({
  columns, data, loading, emptyMessage = 'Sin resultados', onRowClick, rowKey,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>{columns.map(c => <th key={c.key} style={{ width: c.width }}>{c.header}</th>)}</tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                {columns.map(c => (
                  <td key={c.key}><div className="skeleton" style={{ height: 18, borderRadius: 4 }} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="table-empty">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map(c => <th key={c.key} style={{ width: c.width }}>{c.header}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.map(row => (
            <tr
              key={rowKey(row)}
              onClick={() => onRowClick?.(row)}
              className={onRowClick ? 'tr--clickable' : ''}
            >
              {columns.map(c => <td key={c.key}>{c.render(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─────────────────────────────────────────────
// Pagination
// ─────────────────────────────────────────────
interface PaginationProps {
  page: PageMetadata;
  onPageChange: (p: number) => void;
}

export function Pagination({ page, onPageChange }: PaginationProps) {
  const { page: current, totalPages, totalElements, size } = page;
  const start = current * size + 1;
  const end = Math.min((current + 1) * size, totalElements);

  return (
    <div className="pagination">
      <span className="pagination__info">
        {totalElements === 0 ? '0 resultados' : `${start}–${end} de ${totalElements}`}
      </span>
      <div className="pagination__controls">
        <button
          className="btn btn--ghost btn--sm"
          onClick={() => onPageChange(current - 1)}
          disabled={current === 0}
          aria-label="Página anterior"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="pagination__pages">
          {current + 1} / {totalPages || 1}
        </span>
        <button
          className="btn btn--ghost btn--sm"
          onClick={() => onPageChange(current + 1)}
          disabled={current >= totalPages - 1}
          aria-label="Página siguiente"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PageHeader
// ─────────────────────────────────────────────
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumb?: string[];
}

export function PageHeader({ title, subtitle, actions, breadcrumb }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div className="page-header__left">
        {breadcrumb && (
          <nav className="breadcrumb" aria-label="Breadcrumb">
            {breadcrumb.map((crumb, i) => (
              <span key={i}>
                {i > 0 && <span className="breadcrumb__sep"> / </span>}
                <span className={i === breadcrumb.length - 1 ? 'breadcrumb__current' : 'breadcrumb__item'}>
                  {crumb}
                </span>
              </span>
            ))}
          </nav>
        )}
        <h1 className="page-header__title">{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────
// FormField
// ─────────────────────────────────────────────
interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}

export function FormField({ label, error, required, children, hint }: FormFieldProps) {
  return (
    <div className="form-group">
      <label className="form-label">
        {label}
        {required && <span className="form-required"> *</span>}
      </label>
      {children}
      {hint && !error && <span className="form-hint">{hint}</span>}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
