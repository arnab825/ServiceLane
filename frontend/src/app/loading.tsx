import { LoadingState } from '@/components/shared/async-states';

export default function RootLoading() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-6 lg:px-8">
      <LoadingState rows={3} />
    </div>
  );
}
