import React, { useEffect, useId } from 'react';
import { X } from 'lucide-react';
import { AnimatedModal } from '../visuals/AnimatedModal';
import { IconButton } from '../ui/IconButton';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  maxWidth = '520px',
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={titleId}
      panelClassName="tc-modal"
      panelStyle={{ maxWidth }}
    >
      <div className="tc-modal__header">
        <h2 id={titleId} className="tc-card-heading">{title}</h2>
        <IconButton label="Close dialog" size="sm" icon={<X size={18} />} onClick={onClose} />
      </div>
      <div className="tc-modal__body">{children}</div>
      {footer && <div className="tc-modal__footer">{footer}</div>}
    </AnimatedModal>
  );
};
