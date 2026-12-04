import { useCallback } from "react";
import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";
import ParticlesConfig from "./ParticleConfig";

const Particle = () => {
  const particlesInit = useCallback(async (engine) => {
    await loadFull(engine);
  }, []);

  return <Particles options={ParticlesConfig} id="tsparticles" init={particlesInit} />;
};

export default Particle;
