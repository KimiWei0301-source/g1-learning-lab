import { useState } from 'react';
import { getUnitManifest } from './registry/unitRegistry';
import {
  clearProgress,
  loadProgress,
  recordMisconception,
  recordStageCleared,
  recordStagePlay,
  type G1LearningProgress,
} from './storage/progressStorage';
import type { MisconceptionCode, StageDescriptor } from './types/learning';
import { UNIT09_MISCONCEPTION_GUIDES } from './units/math-1a-unit09-clock/data/clockData';
import { HomePage } from './pages/HomePage';
import { UnitLobbyPage } from './pages/UnitLobbyPage';
import { Unit09ClockModule } from './units/math-1a-unit09-clock/Unit09ClockModule';
import { ParentNotesDrawer } from './components/parent/ParentNotesDrawer';

type AppRoute =
  | { view: 'home' }
  | { view: 'unit-lobby'; unitId: 'math-1a-unit09-clock' }
  | { view: 'stage'; unitId: 'math-1a-unit09-clock'; stageNumber: 1 | 2 | 3 | 4 | 5 };

export function App() {
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });
  const [progress, setProgress] = useState<G1LearningProgress>(() => loadProgress());
  const [parentNotesOpen, setParentNotesOpen] = useState(false);

  const unit09 = getUnitManifest('math-1a-unit09-clock');
  if (!unit09) return null;

  const unit09Progress = progress.units['math-1a-unit09-clock'];

  const handleEnterUnit = (unitId: string) => {
    if (unitId === 'math-1a-unit09-clock') {
      setRoute({ view: 'unit-lobby', unitId: 'math-1a-unit09-clock' });
    }
  };

  const handleSelectStage = (stage: StageDescriptor) => {
    const updated = recordStagePlay('math-1a-unit09-clock', stage.stageNumber);
    setProgress(updated);
    setRoute({
      view: 'stage',
      unitId: 'math-1a-unit09-clock',
      stageNumber: stage.stageNumber,
    });
  };

  const handleMisconception = (code: MisconceptionCode) => {
    const updated = recordMisconception('math-1a-unit09-clock', code);
    setProgress(updated);
  };

  const handleStageCompleted = (stageNumber: 1 | 2 | 3 | 4 | 5) => {
    const updated = recordStageCleared('math-1a-unit09-clock', stageNumber);
    setProgress(updated);
  };

  const handleReplayStage = (stageNumber: 1 | 2 | 3 | 4 | 5) => {
    const updated = recordStagePlay('math-1a-unit09-clock', stageNumber);
    setProgress(updated);
  };

  const handleNextStage = (nextStageNumber: 1 | 2 | 3 | 4 | 5) => {
    const updated = recordStagePlay('math-1a-unit09-clock', nextStageNumber);
    setProgress(updated);
    setRoute({
      view: 'stage',
      unitId: 'math-1a-unit09-clock',
      stageNumber: nextStageNumber,
    });
  };

  const handleClearProgress = () => {
    const fresh = clearProgress();
    setProgress(fresh);
  };

  const activeStage =
    route.view === 'stage'
      ? unit09.stages.find((s) => s.stageNumber === route.stageNumber)
      : undefined;

  return (
    <>
      {route.view === 'home' && (
        <HomePage
          unit09Progress={unit09Progress}
          onEnterUnit={handleEnterUnit}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'unit-lobby' && (
        <UnitLobbyPage
          unit={unit09}
          progress={unit09Progress}
          onBackHome={() => setRoute({ view: 'home' })}
          onSelectStage={handleSelectStage}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'stage' && activeStage && (
        <Unit09ClockModule
          key={`unit09-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'math-1a-unit09-clock' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={handleMisconception}
          onStageCompleted={handleStageCompleted}
          onReplayStage={handleReplayStage}
          onNextStage={handleNextStage}
        />
      )}

      <ParentNotesDrawer
        open={parentNotesOpen}
        onClose={() => setParentNotesOpen(false)}
        unitTitle={`${unit09.publisherLabel} ${unit09.gradeLabel} ${unit09.unitNumberLabel}《${unit09.title}》`}
        stages={unit09.stages}
        progress={unit09Progress}
        misconceptionGuides={UNIT09_MISCONCEPTION_GUIDES}
        onClearProgress={handleClearProgress}
      />
    </>
  );
}

export default App;
