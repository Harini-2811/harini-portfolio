import NeuralNet from './NeuralNet.jsx';

/** Flat navy backdrop with a slowly drifting neural network that reaches out to the mouse. */
export default function CodeBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-ink-950">
      <NeuralNet />
    </div>
  );
}
