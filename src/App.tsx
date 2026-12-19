import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BlueprintSection } from './components/BlueprintSection';
import { BootGate } from './components/BootGate';
import { CaseArchive } from './components/CaseArchive';
import { CaseModal } from './components/CaseModal';
import { FooterCurtain } from './components/FooterCurtain';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { KineticCursor } from './components/KineticCursor';
import { LabSection } from './components/LabSection';
import { LeadDrawer } from './components/LeadDrawer';
import { ManifestoSection } from './components/ManifestoSection';
import { PricingSection } from './components/PricingSection';
import { ScrollTelemetry } from './components/ScrollTelemetry';
import { ExperienceProvider, useExperience } from './context/ExperienceContext';
import { CASE_STUDIES, type CaseId } from './data/cases';
import { shouldIgnoreGlobalSpace } from './lib/experienceLogic';
import grainTexture from './assets/grain.png';

function XrayCornerMarks({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[46]">
      <div className="absolute top-[68px] left-3 sm:left-4 flex items-center gap-2 font-mono text-[9px] tracking-[0.14em] uppercase text-[#D4FF00]">
        <span className="block w-3.5 h-3.5 border-t-2 border-l-2 border-[#D4FF00]" />
        <span className="bg-[#070709]/92 px-1.5 py-0.5 tabular">РЕНТГЕН: АКТИВЕН</span>
      </div>

      <div className="absolute top-[68px] right-3 sm:right-4 flex items-center gap-2 font-mono text-[9px] tracking-[0.14em] uppercase text-[#D4FF00]">
        <span className="bg-[#070709]/92 px-1.5 py-0.5 tabular">160PX / 32PX</span>
        <span className="block w-3.5 h-3.5 border-t-2 border-r-2 border-[#D4FF00]" />
      </div>

      <div className="absolute bottom-2.5 left-3 sm:left-4 flex items-center gap-2 font-mono text-[9px] tracking-[0.14em] uppercase text-[#D4FF00]">
        <span className="block w-3.5 h-3.5 border-b-2 border-l-2 border-[#D4FF00]" />
        <span className="bg-[#070709]/92 px-1.5 py-0.5 tabular">СДВИГ · СЕТКА</span>
      </div>

      <div className="absolute bottom-2.5 right-3 sm:right-4 flex items-center gap-2 font-mono text-[9px] tracking-[0.14em] uppercase text-[#D4FF00]">
        <span className="bg-[#070709]/92 px-1.5 py-0.5 tabular">55.7558 N</span>
        <span className="block w-3.5 h-3.5 border-b-2 border-r-2 border-[#D4FF00]" />
      </div>
    </div>
  );
}

function StudioShell() {
  const {
    heroMode,
    xrayMode,
    setXrayMode,
    collapsed,
    isLeadOpen,
    setSoundEnabled,
  } = useExperience();

  const [bootVisible, setBootVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') !== '1';
  });
  const [activeCaseId, setActiveCaseId] = useState<CaseId | null>(null);
  const activeCase = activeCaseId
    ? CASE_STUDIES.find((item) => item.id === activeCaseId) ?? null
    : null;

  // Temporary Spacebar hold for X-Ray mode
  const spaceHoldActiveRef = useRef(false);
  const xrayBeforeSpaceRef = useRef(false);
  const xrayRef = useRef(xrayMode);
  xrayRef.current = xrayMode;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        shouldIgnoreGlobalSpace({
          tagName: target?.tagName,
          isContentEditable: target?.isContentEditable,
          isBootOpen: bootVisible,
          isLeadOpen,
        })
      ) {
        return;
      }
      e.preventDefault();
      spaceHoldActiveRef.current = true;
      xrayBeforeSpaceRef.current = xrayRef.current;
      setXrayMode(true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || !spaceHoldActiveRef.current) return;
      spaceHoldActiveRef.current = false;
      setXrayMode(xrayBeforeSpaceRef.current);
    };

    const onBlur = () => {
      if (!spaceHoldActiveRef.current) return;
      spaceHoldActiveRef.current = false;
      setXrayMode(xrayBeforeSpaceRef.current);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [bootVisible, isLeadOpen, setXrayMode]);

  const handleBootEnter = useCallback(
    (withSound: boolean) => {
      setSoundEnabled(withSound, { unlock: withSound, feedback: withSound });
    },
    [setSoundEnabled]
  );

  const handleBootComplete = useCallback(() => {
    setBootVisible(false);
  }, []);

  return (
    <div
      data-xray={xrayMode ? 'true' : 'false'}
      data-hero-mode={heroMode}
      data-collapsed={collapsed ? 'true' : 'false'}
      className="relative min-h-screen bg-[#070709] text-[#F2F1EC]"
    >
      {/* Film grain & X-Ray blueprint overlay */}
      <div
        className="film-grain"
        style={{ backgroundImage: `url(${grainTexture})` }}
        aria-hidden="true"
      />
      <div className="xray-grid-overlay" aria-hidden="true" />
      <XrayCornerMarks active={xrayMode} />

      <ScrollTelemetry />
      <KineticCursor />
      <Header />
      <LeadDrawer />
      <CaseModal
        caseItem={activeCase}
        onClose={() => setActiveCaseId(null)}
        onSelectCase={setActiveCaseId}
      />

      {bootVisible && (
        <BootGate onEnter={handleBootEnter} onComplete={handleBootComplete} />
      )}

      <motion.main
        animate={collapsed ? { y: 14, opacity: 0.88 } : { y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 190, damping: 18 }}
      >
        <HeroSection />
        <ManifestoSection />
        <CaseArchive onSelectCase={setActiveCaseId} />
        <BlueprintSection />
        <LabSection />
        <PricingSection />
      </motion.main>

      <FooterCurtain />
    </div>
  );
}

export default function App() {
  return (
    <ExperienceProvider>
      <StudioShell />
    </ExperienceProvider>
  );
}
