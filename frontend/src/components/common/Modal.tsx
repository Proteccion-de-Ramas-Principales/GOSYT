
interface ModalProps {
    onClose: () => void;
    children: React.ReactNode;
    title?: string;
}

export default function Modal({ onClose, children, title }: ModalProps) {
  return (
     <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
        <div className="relative w-full max-w-4xl">
            {title && <h2 className='text-brand-text-muted font-bold text-lg mb-2'>{title}</h2>}
            <button
                onClick={onClose}
                className="absolute -top-12 right-0 sm:-top-14 sm:-right-2 w-12 h-12 bg-red-500 text-white font-bold rounded-xl cursor-pointer hover:bg-red-600 active:scale-95 transition-all flex items-center justify-center shadow-lg"
            >
                ✕
            </button>
           {children}
        </div>
    </div>
  )
}