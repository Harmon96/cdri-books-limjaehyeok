import { BookIllustration } from './icons/BookIllustration';

interface EmptyStateProps {
  message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="flex animate-appear flex-col items-center gap-6 pt-16 desktop:pt-[147px]">
      <BookIllustration className="size-20" />
      <p className="text-caption text-ink-secondary">{message}</p>
    </div>
  );
}
