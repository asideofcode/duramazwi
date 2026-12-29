import SocialLinks from "@/components/SocialLinks";

export default function CompactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <main className="w-full max-w-4xl mx-auto px-4 pb-12 flex-1">
        {children}
      </main>
      <footer className="w-full max-w-4xl mx-auto px-4 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-4">
          <p className="text-sm font-medium text-[var(--color-muted)]">
            Follow us for daily Shona content
          </p>
          <SocialLinks variant="compact" />
        </div>
      </footer>
    </>
  );
}
