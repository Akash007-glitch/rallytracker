import { ShuttlecockLoader } from "@/components/ui/ShuttlecockLoader";

export default function Loading() {
  return (
    <div className="min-h-[100dvh] bg-[#050608]">
      <ShuttlecockLoader fullScreen size="lg" label="Loading court" />
    </div>
  );
}
