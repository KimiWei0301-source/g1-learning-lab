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
import {
  loadVisualAtlasProgress,
  recordAtlasPuzzleCompleted,
  recordAtlasSlotExplored,
  type G1VisualAtlasProgress,
} from './storage/visualAtlasStorage';
import {
  loadFeynmanProgress,
  recordFeynmanMissionCompleted,
  type G1FeynmanProgress,
} from './storage/feynmanStorage';
import type { MisconceptionCode, StageDescriptor, UnitId } from './types/learning';
import {
  getVisualAtlasById,
  type AtlasId,
} from './components/atlas/visualAtlasEngine';
import {
  getFeynmanMissionById,
  type FeynmanMissionId,
} from './components/feynman/feynmanEngine';
import { UNIT06_MISCONCEPTION_GUIDES } from './units/math-1a-unit06-addition/data/additionData';
import { UNIT07_MISCONCEPTION_GUIDES } from './units/math-1a-unit07-shapes/data/shapesData';
import { UNIT08_MISCONCEPTION_GUIDES } from './units/math-1a-unit08-subtraction/data/subtractionData';
import { UNIT09_MISCONCEPTION_GUIDES } from './units/math-1a-unit09-clock/data/clockData';
import { HomePage } from './pages/HomePage';
import { UnitLobbyPage } from './pages/UnitLobbyPage';
import { VisualAtlasHub } from './components/atlas/VisualAtlasHub';
import { VisualAtlasStage } from './components/atlas/VisualAtlasStage';
import { FeynmanHub } from './components/feynman/FeynmanHub';
import { FeynmanStage } from './components/feynman/FeynmanStage';
import { Unit06AdditionModule } from './units/math-1a-unit06-addition/Unit06AdditionModule';
import { Unit07ShapesModule } from './units/math-1a-unit07-shapes/Unit07ShapesModule';
import { Unit08SubtractionModule } from './units/math-1a-unit08-subtraction/Unit08SubtractionModule';
import { Unit09ClockModule } from './units/math-1a-unit09-clock/Unit09ClockModule';
import {
  ParentNotesDrawer,
  type ParentNotesUnitEntry,
} from './components/parent/ParentNotesDrawer';

type AppRoute =
  | { view: 'home' }
  | { view: 'unit-lobby'; unitId: UnitId }
  | { view: 'stage'; unitId: UnitId; stageNumber: 1 | 2 | 3 | 4 | 5 }
  | { view: 'visual-atlas-hub' }
  | { view: 'visual-atlas-stage'; atlasId: AtlasId }
  | { view: 'feynman-hub' }
  | { view: 'feynman-stage'; missionId: FeynmanMissionId };

export function App() {
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });
  const [progress, setProgress] = useState<G1LearningProgress>(() => loadProgress());
  const [atlasProgress, setAtlasProgress] = useState<G1VisualAtlasProgress>(() =>
    loadVisualAtlasProgress(),
  );
  const [feynmanProgress, setFeynmanProgress] = useState<G1FeynmanProgress>(() =>
    loadFeynmanProgress(),
  );
  const [parentNotesOpen, setParentNotesOpen] = useState(false);

  const unit06 = getUnitManifest('math-1a-unit06-addition');
  const unit07 = getUnitManifest('math-1a-unit07-shapes');
  const unit08 = getUnitManifest('math-1a-unit08-subtraction');
  const unit09 = getUnitManifest('math-1a-unit09-clock');

  const activeUnitId: UnitId =
    route.view === 'unit-lobby' || route.view === 'stage'
      ? route.unitId
      : route.view === 'visual-atlas-stage'
        ? getVisualAtlasById(route.atlasId).unitId
        : route.view === 'feynman-stage'
          ? getFeynmanMissionById(route.missionId).unitId
          : 'math-1a-unit06-addition';
  const activeUnitManifest = getUnitManifest(activeUnitId);
  const activeUnitProgress = progress.units[activeUnitId];

  const handleEnterUnit = (unitId: UnitId) => {
    setRoute({ view: 'unit-lobby', unitId });
  };

  const handleSelectStage = (unitId: UnitId, stage: StageDescriptor) => {
    const updated = recordStagePlay(unitId, stage.stageNumber);
    setProgress(updated);
    setRoute({
      view: 'stage',
      unitId,
      stageNumber: stage.stageNumber,
    });
  };

  const handleMisconception = (unitId: UnitId, code: MisconceptionCode) => {
    const updated = recordMisconception(unitId, code);
    setProgress(updated);
  };

  const handleStageCompleted = (unitId: UnitId, stageNumber: 1 | 2 | 3 | 4 | 5) => {
    const updated = recordStageCleared(unitId, stageNumber);
    setProgress(updated);
  };

  const handleReplayStage = (unitId: UnitId, stageNumber: 1 | 2 | 3 | 4 | 5) => {
    const updated = recordStagePlay(unitId, stageNumber);
    setProgress(updated);
  };

  const handleNextStage = (unitId: UnitId, nextStageNumber: 1 | 2 | 3 | 4 | 5) => {
    const updated = recordStagePlay(unitId, nextStageNumber);
    setProgress(updated);
    setRoute({
      view: 'stage',
      unitId,
      stageNumber: nextStageNumber,
    });
  };

  const handleClearProgress = () => {
    // Strictly clears only g1_learning_lab_progress_v1; leaves Visual Atlas & Feynman Lab keys 100% isolated.
    const fresh = clearProgress();
    setProgress(fresh);
  };

  const handleAtlasSlotExplored = (atlasId: AtlasId, slotId: string) => {
    const updated = recordAtlasSlotExplored(atlasId, slotId);
    setAtlasProgress(updated);
  };

  const handleAtlasPuzzleCompleted = (atlasId: AtlasId) => {
    const updated = recordAtlasPuzzleCompleted(atlasId);
    setAtlasProgress(updated);
  };

  const handleFeynmanMissionCompleted = (missionId: FeynmanMissionId) => {
    const updated = recordFeynmanMissionCompleted(missionId);
    setFeynmanProgress(updated);
  };

  const activeStage =
    route.view === 'stage'
      ? activeUnitManifest.stages.find((s) => s.stageNumber === route.stageNumber)
      : undefined;

  const activeAtlas =
    route.view === 'visual-atlas-stage'
      ? getVisualAtlasById(route.atlasId)
      : undefined;

  const activeFeynmanMission =
    route.view === 'feynman-stage'
      ? getFeynmanMissionById(route.missionId)
      : undefined;

  const parentNotesUnits: readonly ParentNotesUnitEntry[] = [
    {
      unitId: 'math-1a-unit06-addition',
      tabLabel: '第 6 單元《加一加》',
      unitTitle: `${unit06.publisherLabel} ${unit06.gradeLabel} ${unit06.unitNumberLabel}《${unit06.title}》`,
      stages: unit06.stages,
      progress: progress.units['math-1a-unit06-addition'],
      misconceptionGuides: UNIT06_MISCONCEPTION_GUIDES,
    },
    {
      unitId: 'math-1a-unit07-shapes',
      tabLabel: '第 7 單元《認識形狀》',
      unitTitle: `${unit07.publisherLabel} ${unit07.gradeLabel} ${unit07.unitNumberLabel}《${unit07.title}》`,
      stages: unit07.stages,
      progress: progress.units['math-1a-unit07-shapes'],
      misconceptionGuides: UNIT07_MISCONCEPTION_GUIDES,
    },
    {
      unitId: 'math-1a-unit08-subtraction',
      tabLabel: '第 8 單元《減一減與加減應用》',
      unitTitle: `${unit08.publisherLabel} ${unit08.gradeLabel} ${unit08.unitNumberLabel}《${unit08.title}》`,
      stages: unit08.stages,
      progress: progress.units['math-1a-unit08-subtraction'],
      misconceptionGuides: UNIT08_MISCONCEPTION_GUIDES,
    },
    {
      unitId: 'math-1a-unit09-clock',
      tabLabel: '第 9 單元《讀鐘錶》',
      unitTitle: `${unit09.publisherLabel} ${unit09.gradeLabel} ${unit09.unitNumberLabel}《${unit09.title}》`,
      stages: unit09.stages,
      progress: progress.units['math-1a-unit09-clock'],
      misconceptionGuides: UNIT09_MISCONCEPTION_GUIDES,
    },
  ];

  return (
    <>
      {route.view === 'home' && (
        <HomePage
          progress={progress}
          atlasProgress={atlasProgress}
          feynmanProgress={feynmanProgress}
          onEnterUnit={handleEnterUnit}
          onEnterVisualAtlas={() => setRoute({ view: 'visual-atlas-hub' })}
          onEnterFeynmanLab={() => setRoute({ view: 'feynman-hub' })}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'visual-atlas-hub' && (
        <VisualAtlasHub
          atlasProgress={atlasProgress}
          onBackHome={() => setRoute({ view: 'home' })}
          onSelectAtlas={(atlasId) => setRoute({ view: 'visual-atlas-stage', atlasId })}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'visual-atlas-stage' && activeAtlas && (
        <VisualAtlasStage
          key={`visual-atlas-${activeAtlas.id}`}
          atlas={activeAtlas}
          onBackToHub={() => setRoute({ view: 'visual-atlas-hub' })}
          onSelectNextAtlas={(nextId) => setRoute({ view: 'visual-atlas-stage', atlasId: nextId })}
          onSlotExplored={handleAtlasSlotExplored}
          onPuzzleCompleted={handleAtlasPuzzleCompleted}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'feynman-hub' && (
        <FeynmanHub
          feynmanProgress={feynmanProgress}
          onBackHome={() => setRoute({ view: 'home' })}
          onSelectMission={(missionId) => setRoute({ view: 'feynman-stage', missionId })}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'feynman-stage' && activeFeynmanMission && (
        <FeynmanStage
          key={`feynman-${activeFeynmanMission.id}`}
          mission={activeFeynmanMission}
          onBackToHub={() => setRoute({ view: 'feynman-hub' })}
          onSelectNextMission={(nextId) =>
            setRoute({ view: 'feynman-stage', missionId: nextId })
          }
          onMissionCompleted={handleFeynmanMissionCompleted}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'unit-lobby' && (
        <UnitLobbyPage
          unit={activeUnitManifest}
          progress={activeUnitProgress}
          onBackHome={() => setRoute({ view: 'home' })}
          onSelectStage={(stage) => handleSelectStage(route.unitId, stage)}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'math-1a-unit06-addition' && (
        <Unit06AdditionModule
          key={`unit06-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'math-1a-unit06-addition' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('math-1a-unit06-addition', code)}
          onStageCompleted={(n) => handleStageCompleted('math-1a-unit06-addition', n)}
          onReplayStage={(n) => handleReplayStage('math-1a-unit06-addition', n)}
          onNextStage={(n) => handleNextStage('math-1a-unit06-addition', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'math-1a-unit07-shapes' && (
        <Unit07ShapesModule
          key={`unit07-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'math-1a-unit07-shapes' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('math-1a-unit07-shapes', code)}
          onStageCompleted={(n) => handleStageCompleted('math-1a-unit07-shapes', n)}
          onReplayStage={(n) => handleReplayStage('math-1a-unit07-shapes', n)}
          onNextStage={(n) => handleNextStage('math-1a-unit07-shapes', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'math-1a-unit08-subtraction' && (
        <Unit08SubtractionModule
          key={`unit08-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'math-1a-unit08-subtraction' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('math-1a-unit08-subtraction', code)}
          onStageCompleted={(n) => handleStageCompleted('math-1a-unit08-subtraction', n)}
          onReplayStage={(n) => handleReplayStage('math-1a-unit08-subtraction', n)}
          onNextStage={(n) => handleNextStage('math-1a-unit08-subtraction', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'math-1a-unit09-clock' && (
        <Unit09ClockModule
          key={`unit09-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'math-1a-unit09-clock' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('math-1a-unit09-clock', code)}
          onStageCompleted={(n) => handleStageCompleted('math-1a-unit09-clock', n)}
          onReplayStage={(n) => handleReplayStage('math-1a-unit09-clock', n)}
          onNextStage={(n) => handleNextStage('math-1a-unit09-clock', n)}
        />
      )}

      <ParentNotesDrawer
        open={parentNotesOpen}
        onClose={() => setParentNotesOpen(false)}
        units={parentNotesUnits}
        defaultUnitId={activeUnitId}
        atlasProgress={atlasProgress}
        feynmanProgress={feynmanProgress}
        onClearProgress={handleClearProgress}
      />
    </>
  );
}

export default App;
