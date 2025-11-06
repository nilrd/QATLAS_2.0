import { ReactNode, useEffect } from 'react';

export type ModalVariant = 'confirm' | 'prompt' | 'custom';

interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
}

interface ConfirmModalProps extends BaseModalProps {
  variant: 'confirm';
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'danger' | 'success';
  onConfirm: () => void;
}

interface PromptModalProps extends BaseModalProps {
  variant: 'prompt';
  message: string;
  placeholder?: string;
  defaultValue?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: (value: string) => void;
}

interface CustomModalProps extends BaseModalProps {
  variant: 'custom';
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

type ModalProps = ConfirmModalProps | PromptModalProps | CustomModalProps;

export default function Modal(props: ModalProps) {
  const { isOpen, onClose, title, variant } = props;

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidthClass =
    variant === 'custom'
      ? props.maxWidth === 'sm'
        ? 'max-w-sm'
        : props.maxWidth === 'md'
        ? 'max-w-md'
        : props.maxWidth === 'lg'
        ? 'max-w-lg'
        : props.maxWidth === 'xl'
        ? 'max-w-xl'
        : 'max-w-md'
      : variant === 'prompt'
      ? 'max-w-md'
      : 'max-w-sm';

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`card ${maxWidthClass} w-full p-6 max-h-[90vh] overflow-y-auto scrollbar-thin`}>
        <h3 className="text-xl font-bold mb-4">{title}</h3>

        {variant === 'confirm' && <ConfirmContent {...props} />}
        {variant === 'prompt' && <PromptContent {...props} />}
        {variant === 'custom' && props.children}
      </div>
    </div>
  );
}

function ConfirmContent(props: ConfirmModalProps) {
  const {
    message,
    confirmLabel = 'Confirmar',
    cancelLabel = 'Cancelar',
    confirmVariant = 'primary',
    onConfirm,
    onClose,
  } = props;

  const buttonClass =
    confirmVariant === 'danger'
      ? 'btn-danger'
      : confirmVariant === 'success'
      ? 'btn-success'
      : 'btn-primary';

  return (
    <>
      <p className="text-gray-700 dark:text-gray-300 mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button type="button" onClick={onClose} className="btn-secondary">
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={buttonClass}
        >
          {confirmLabel}
        </button>
      </div>
    </>
  );
}

function PromptContent(props: PromptModalProps) {
  const {
    message,
    placeholder = '',
    defaultValue = '',
    confirmLabel = 'OK',
    cancelLabel = 'Cancelar',
    onConfirm,
    onClose,
  } = props;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const value = formData.get('promptValue') as string;
    if (value?.trim()) {
      onConfirm(value.trim());
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <p className="text-gray-700 dark:text-gray-300 mb-4">{message}</p>
      <input
        type="text"
        name="promptValue"
        className="input mb-6"
        placeholder={placeholder}
        defaultValue={defaultValue}
        autoFocus
        required
      />
      <div className="flex gap-3 justify-end">
        <button type="button" onClick={onClose} className="btn-secondary">
          {cancelLabel}
        </button>
        <button type="submit" className="btn-primary">
          {confirmLabel}
        </button>
      </div>
    </form>
  );
}
