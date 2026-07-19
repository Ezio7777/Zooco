import confetti from "canvas-confetti";

export function celebrateCompletion() {
  const colors = ["#22A55D", "#7FD19B", "#D89A34", "#3D8FC4"];
  confetti({
    particleCount: 90,
    spread: 75,
    origin: { y: 0.4 },
    colors,
    startVelocity: 32,
    scalar: 0.9,
  });
  setTimeout(() => {
    confetti({ particleCount: 50, spread: 100, origin: { y: 0.35 }, colors, scalar: 0.7 });
  }, 180);
}
