import NeuralBackdrop from "@/components/motion/NeuralBackdrop";

/**
 * Fixed, full-viewport backdrop behind all page content: a quiet AI neural network
 * of nodes and connections, in the colours of whichever theme is active.
 */
export default function SpaceBackground() {
  return (
    <div aria-hidden className="space-backdrop fixed inset-0 -z-10 pointer-events-none">
      <NeuralBackdrop />
    </div>
  );
}
