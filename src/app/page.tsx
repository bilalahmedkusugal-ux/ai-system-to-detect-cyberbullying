import CyberGuardClient from '@/app/components/cyber-guard-client';

export default function Home() {
  return (
    <div className="main-wrapper w-full min-h-screen overflow-y-auto p-4 sm:p-8">
      <div className="container max-w-7xl mx-auto">
        <CyberGuardClient />
      </div>
    </div>
  );
}
