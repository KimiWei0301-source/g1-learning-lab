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
import {
  loadMandarinVisualAtlasProgress,
  recordMandarinAtlasPuzzleCompleted,
  recordMandarinAtlasSlotExplored,
  type G1MandarinVisualAtlasProgress,
} from './components/mandarinAtlas/mandarinVisualAtlasStorage';
import {
  loadMandarinFeynmanProgress,
  recordMandarinFeynmanMissionCompleted,
  type G1MandarinFeynmanProgress,
} from './components/mandarinFeynman/mandarinFeynmanStorage';
import type { MisconceptionCode, StageDescriptor, SubjectId, UnitId } from './types/learning';
import {
  getVisualAtlasById,
  type AtlasId,
} from './components/atlas/visualAtlasEngine';
import {
  getFeynmanMissionById,
  type FeynmanMissionId,
} from './components/feynman/feynmanEngine';
import {
  getMandarinVisualAtlasById,
  type MandarinAtlasId,
} from './components/mandarinAtlas/mandarinVisualAtlasEngine';
import {
  getMandarinFeynmanMissionById,
  type MandarinFeynmanMissionId,
} from './components/mandarinFeynman/mandarinFeynmanEngine';
import { UNIT06_MISCONCEPTION_GUIDES } from './units/math-1a-unit06-addition/data/additionData';
import { UNIT07_MISCONCEPTION_GUIDES } from './units/math-1a-unit07-shapes/data/shapesData';
import { UNIT08_MISCONCEPTION_GUIDES } from './units/math-1a-unit08-subtraction/data/subtractionData';
import { UNIT09_MISCONCEPTION_GUIDES } from './units/math-1a-unit09-clock/data/clockData';
import { DEEP_THINKING_MISCONCEPTION_GUIDES } from './units/math-1a-deep-thinking/data/mathDeepThinkingData';
import {
  MANDARIN_L01_MISCONCEPTION_GUIDES,
  MANDARIN_L01_PARENT_CHEATSHEET,
} from './units/mandarin-1a-lesson01-walk/data/mandarinL01Data';
import {
  MANDARIN_L02_MISCONCEPTION_GUIDES,
  MANDARIN_L02_PARENT_CHEATSHEET,
} from './units/mandarin-1a-lesson02-wind/data/mandarinL02Data';
import {
  MANDARIN_L03_MISCONCEPTION_GUIDES,
  MANDARIN_L03_PARENT_CHEATSHEET,
} from './units/mandarin-1a-lesson03-train/data/mandarinL03Data';
import {
  MANDARIN_L04_MISCONCEPTION_GUIDES,
  MANDARIN_L04_PARENT_CHEATSHEET,
} from './units/mandarin-1a-lesson04-ask/data/mandarinL04Data';
import {
  MANDARIN_L05_MISCONCEPTION_GUIDES,
  MANDARIN_L05_PARENT_CHEATSHEET,
} from './units/mandarin-1a-lesson05-slide/data/mandarinL05Data';
import {
  MANDARIN_L06_MISCONCEPTION_GUIDES,
  MANDARIN_L06_PARENT_CHEATSHEET,
} from './units/mandarin-1a-lesson06-swing/data/mandarinL06Data';
import {
  MANDARIN_L07_MISCONCEPTION_GUIDES,
  MANDARIN_L07_PARENT_CHEATSHEET,
} from './units/mandarin-1a-lesson07-echo/data/mandarinL07Data';
import { HomePage } from './pages/HomePage';
import { UnitLobbyPage } from './pages/UnitLobbyPage';
import { VisualAtlasHub } from './components/atlas/VisualAtlasHub';
import { VisualAtlasStage } from './components/atlas/VisualAtlasStage';
import { FeynmanHub } from './components/feynman/FeynmanHub';
import { FeynmanStage } from './components/feynman/FeynmanStage';
import { MandarinVisualAtlasHub } from './components/mandarinAtlas/MandarinVisualAtlasHub';
import { MandarinVisualAtlasStage } from './components/mandarinAtlas/MandarinVisualAtlasStage';
import { MandarinFeynmanHub } from './components/mandarinFeynman/MandarinFeynmanHub';
import { MandarinFeynmanStage } from './components/mandarinFeynman/MandarinFeynmanStage';
import { MockExamStage } from './components/mockExam/MockExamStage';
import type { MockExamDiagnosis, MockExamSubject } from './components/mockExam/mockExamEngine';
import {
  loadMockExamProgress,
  recordMockExamAttempt,
  type G1MockExamProgress,
} from './components/mockExam/mockExamStorage';
import { Unit06AdditionModule } from './units/math-1a-unit06-addition/Unit06AdditionModule';
import { Unit07ShapesModule } from './units/math-1a-unit07-shapes/Unit07ShapesModule';
import { Unit08SubtractionModule } from './units/math-1a-unit08-subtraction/Unit08SubtractionModule';
import { Unit09ClockModule } from './units/math-1a-unit09-clock/Unit09ClockModule';
import { MathDeepThinkingModule } from './units/math-1a-deep-thinking/MathDeepThinkingModule';
import { MandarinL01WalkModule } from './units/mandarin-1a-lesson01-walk/MandarinL01WalkModule';
import { MandarinL02WindModule } from './units/mandarin-1a-lesson02-wind/MandarinL02WindModule';
import { MandarinL03TrainModule } from './units/mandarin-1a-lesson03-train/MandarinL03TrainModule';
import { MandarinL04AskModule } from './units/mandarin-1a-lesson04-ask/MandarinL04AskModule';
import { MandarinL05SlideModule } from './units/mandarin-1a-lesson05-slide/MandarinL05SlideModule';
import { MandarinL06SwingModule } from './units/mandarin-1a-lesson06-swing/MandarinL06SwingModule';
import { MandarinL07EchoModule } from './units/mandarin-1a-lesson07-echo/MandarinL07EchoModule';
import {
  ParentNotesDrawer,
  type ParentNotesUnitEntry,
} from './components/parent/ParentNotesDrawer';
import { getSemesterPack } from './semesters/registry';
import { loadActiveSemesterId, saveActiveSemesterId } from './semesters/semesterStorage';
import type { SemesterId } from './semesters/types';

type AppRoute =
  | { view: 'home' }
  | { view: 'unit-lobby'; unitId: UnitId }
  | { view: 'stage'; unitId: UnitId; stageNumber: 1 | 2 | 3 | 4 | 5 }
  | { view: 'visual-atlas-hub' }
  | { view: 'visual-atlas-stage'; atlasId: AtlasId }
  | { view: 'feynman-hub' }
  | { view: 'feynman-stage'; missionId: FeynmanMissionId }
  | { view: 'mandarin-visual-atlas-hub' }
  | { view: 'mandarin-visual-atlas-stage'; atlasId: MandarinAtlasId }
  | { view: 'mandarin-feynman-hub' }
  | { view: 'mandarin-feynman-stage'; missionId: MandarinFeynmanMissionId }
  | { view: 'mock-exam'; subject: MockExamSubject; runId: number };

export function App() {
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });
  const [activeSemesterId, setActiveSemesterId] = useState<SemesterId>(() =>
    loadActiveSemesterId(),
  );
  const activePack = getSemesterPack(activeSemesterId);
  const [homeSubject, setHomeSubject] = useState<SubjectId>('math');
  const [progress, setProgress] = useState<G1LearningProgress>(() => loadProgress());
  const [atlasProgress, setAtlasProgress] = useState<G1VisualAtlasProgress>(() =>
    loadVisualAtlasProgress(),
  );
  const [feynmanProgress, setFeynmanProgress] = useState<G1FeynmanProgress>(() =>
    loadFeynmanProgress(),
  );
  const [mandarinAtlasProgress, setMandarinAtlasProgress] =
    useState<G1MandarinVisualAtlasProgress>(() => loadMandarinVisualAtlasProgress());
  const [mandarinFeynmanProgress, setMandarinFeynmanProgress] =
    useState<G1MandarinFeynmanProgress>(() => loadMandarinFeynmanProgress());
  const [mockExamProgress, setMockExamProgress] = useState<G1MockExamProgress>(() =>
    loadMockExamProgress(),
  );
  const [parentNotesOpen, setParentNotesOpen] = useState(false);

  const handleReloadAllProgress = () => {
    setActiveSemesterId(loadActiveSemesterId());
    setProgress(loadProgress());
    setAtlasProgress(loadVisualAtlasProgress());
    setFeynmanProgress(loadFeynmanProgress());
    setMandarinAtlasProgress(loadMandarinVisualAtlasProgress());
    setMandarinFeynmanProgress(loadMandarinFeynmanProgress());
    setMockExamProgress(loadMockExamProgress());
  };

  const handleSelectSemester = (semesterId: SemesterId) => {
    const resolved = saveActiveSemesterId(semesterId);
    setActiveSemesterId(resolved);
  };

  const unit06 = getUnitManifest('math-1a-unit06-addition');
  const unit07 = getUnitManifest('math-1a-unit07-shapes');
  const unit08 = getUnitManifest('math-1a-unit08-subtraction');
  const unit09 = getUnitManifest('math-1a-unit09-clock');
  const mathDeepThinking = getUnitManifest('math-1a-deep-thinking');
  const mandarinL01 = getUnitManifest('mandarin-1a-lesson01-walk');
  const mandarinL02 = getUnitManifest('mandarin-1a-lesson02-wind');
  const mandarinL03 = getUnitManifest('mandarin-1a-lesson03-train');
  const mandarinL04 = getUnitManifest('mandarin-1a-lesson04-ask');
  const mandarinL05 = getUnitManifest('mandarin-1a-lesson05-slide');
  const mandarinL06 = getUnitManifest('mandarin-1a-lesson06-swing');
  const mandarinL07 = getUnitManifest('mandarin-1a-lesson07-echo');

  const activeUnitId: UnitId =
    route.view === 'unit-lobby' || route.view === 'stage'
      ? route.unitId
      : route.view === 'visual-atlas-stage'
        ? getVisualAtlasById(route.atlasId).unitId
        : route.view === 'feynman-stage'
          ? getFeynmanMissionById(route.missionId).unitId
          : route.view === 'mandarin-visual-atlas-stage'
            ? getMandarinVisualAtlasById(route.atlasId).unitId
            : route.view === 'mandarin-feynman-stage'
              ? getMandarinFeynmanMissionById(route.missionId).unitId
              : route.view === 'mock-exam'
                ? route.subject === 'mandarin'
                  ? 'mandarin-1a-lesson01-walk'
                  : 'math-1a-unit06-addition'
                : route.view === 'mandarin-visual-atlas-hub' ||
                    route.view === 'mandarin-feynman-hub'
                  ? 'mandarin-1a-lesson01-walk'
                  : homeSubject === 'mandarin'
                    ? 'mandarin-1a-lesson01-walk'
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
    // Strictly clears only g1_learning_lab_progress_v1; leaves all 5 extension/pool keys 100% isolated.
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

  const handleMandarinAtlasSlotExplored = (atlasId: MandarinAtlasId, slotId: string) => {
    const updated = recordMandarinAtlasSlotExplored(atlasId, slotId);
    setMandarinAtlasProgress(updated);
  };

  const handleMandarinAtlasPuzzleCompleted = (atlasId: MandarinAtlasId) => {
    const updated = recordMandarinAtlasPuzzleCompleted(atlasId);
    setMandarinAtlasProgress(updated);
  };

  const handleMandarinFeynmanMissionCompleted = (missionId: MandarinFeynmanMissionId) => {
    const updated = recordMandarinFeynmanMissionCompleted(missionId);
    setMandarinFeynmanProgress(updated);
  };

  const handleMockExamCompleted = (diagnosis: MockExamDiagnosis) => {
    const updated = recordMockExamAttempt(
      diagnosis.subject,
      diagnosis.correctCount,
      diagnosis.elapsedSec,
      diagnosis.weakestBucketKey,
    );
    setMockExamProgress(updated);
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

  const activeMandarinAtlas =
    route.view === 'mandarin-visual-atlas-stage'
      ? getMandarinVisualAtlasById(route.atlasId)
      : undefined;

  const activeMandarinFeynmanMission =
    route.view === 'mandarin-feynman-stage'
      ? getMandarinFeynmanMissionById(route.missionId)
      : undefined;

  const parentNotesUnits: readonly ParentNotesUnitEntry[] = [
    {
      unitId: 'math-1a-unit06-addition',
      subject: 'math',
      tabLabel: 'U6 加一加',
      unitTitle: `${unit06.publisherLabel} ${unit06.gradeLabel} ${unit06.unitNumberLabel}《${unit06.title}》`,
      stages: unit06.stages,
      progress: progress.units['math-1a-unit06-addition'],
      misconceptionGuides: UNIT06_MISCONCEPTION_GUIDES,
    },
    {
      unitId: 'math-1a-unit07-shapes',
      subject: 'math',
      tabLabel: 'U7 認形狀',
      unitTitle: `${unit07.publisherLabel} ${unit07.gradeLabel} ${unit07.unitNumberLabel}《${unit07.title}》`,
      stages: unit07.stages,
      progress: progress.units['math-1a-unit07-shapes'],
      misconceptionGuides: UNIT07_MISCONCEPTION_GUIDES,
    },
    {
      unitId: 'math-1a-unit08-subtraction',
      subject: 'math',
      tabLabel: 'U8 減一減',
      unitTitle: `${unit08.publisherLabel} ${unit08.gradeLabel} ${unit08.unitNumberLabel}《${unit08.title}》`,
      stages: unit08.stages,
      progress: progress.units['math-1a-unit08-subtraction'],
      misconceptionGuides: UNIT08_MISCONCEPTION_GUIDES,
    },
    {
      unitId: 'math-1a-unit09-clock',
      subject: 'math',
      tabLabel: 'U9 讀鐘錶',
      unitTitle: `${unit09.publisherLabel} ${unit09.gradeLabel} ${unit09.unitNumberLabel}《${unit09.title}》`,
      stages: unit09.stages,
      progress: progress.units['math-1a-unit09-clock'],
      misconceptionGuides: UNIT09_MISCONCEPTION_GUIDES,
    },
    {
      unitId: 'math-1a-deep-thinking',
      subject: 'math',
      tabLabel: '★ 深度思考',
      unitTitle: `${mathDeepThinking.publisherLabel} ${mathDeepThinking.gradeLabel} ${mathDeepThinking.unitNumberLabel}《${mathDeepThinking.title}》`,
      stages: mathDeepThinking.stages,
      progress: progress.units['math-1a-deep-thinking'],
      misconceptionGuides: DEEP_THINKING_MISCONCEPTION_GUIDES,
    },
    {
      unitId: 'mandarin-1a-lesson01-walk',
      subject: 'mandarin',
      tabLabel: 'L1 一起走',
      unitTitle: `${mandarinL01.publisherLabel} ${mandarinL01.gradeLabel} ${mandarinL01.unitNumberLabel}《${mandarinL01.title}》`,
      stages: mandarinL01.stages,
      progress: progress.units['mandarin-1a-lesson01-walk'],
      misconceptionGuides: MANDARIN_L01_MISCONCEPTION_GUIDES,
      mandarinCheatSheet: MANDARIN_L01_PARENT_CHEATSHEET,
    },
    {
      unitId: 'mandarin-1a-lesson02-wind',
      subject: 'mandarin',
      tabLabel: 'L2 大風吹',
      unitTitle: `${mandarinL02.publisherLabel} ${mandarinL02.gradeLabel} ${mandarinL02.unitNumberLabel}《${mandarinL02.title}》`,
      stages: mandarinL02.stages,
      progress: progress.units['mandarin-1a-lesson02-wind'],
      misconceptionGuides: MANDARIN_L02_MISCONCEPTION_GUIDES,
      mandarinCheatSheet: MANDARIN_L02_PARENT_CHEATSHEET,
    },
    {
      unitId: 'mandarin-1a-lesson03-train',
      subject: 'mandarin',
      tabLabel: 'L3 火車過山洞',
      unitTitle: `${mandarinL03.publisherLabel} ${mandarinL03.gradeLabel} ${mandarinL03.unitNumberLabel}《${mandarinL03.title}》`,
      stages: mandarinL03.stages,
      progress: progress.units['mandarin-1a-lesson03-train'],
      misconceptionGuides: MANDARIN_L03_MISCONCEPTION_GUIDES,
      mandarinCheatSheet: MANDARIN_L03_PARENT_CHEATSHEET,
    },
    {
      unitId: 'mandarin-1a-lesson04-ask',
      subject: 'mandarin',
      tabLabel: 'L4 請問',
      unitTitle: `${mandarinL04.publisherLabel} ${mandarinL04.gradeLabel} ${mandarinL04.unitNumberLabel}《${mandarinL04.title}》`,
      stages: mandarinL04.stages,
      progress: progress.units['mandarin-1a-lesson04-ask'],
      misconceptionGuides: MANDARIN_L04_MISCONCEPTION_GUIDES,
      mandarinCheatSheet: MANDARIN_L04_PARENT_CHEATSHEET,
    },
    {
      unitId: 'mandarin-1a-lesson05-slide',
      subject: 'mandarin',
      tabLabel: 'L5 七彩的滑梯',
      unitTitle: `${mandarinL05.publisherLabel} ${mandarinL05.gradeLabel} ${mandarinL05.unitNumberLabel}《${mandarinL05.title}》`,
      stages: mandarinL05.stages,
      progress: progress.units['mandarin-1a-lesson05-slide'],
      misconceptionGuides: MANDARIN_L05_MISCONCEPTION_GUIDES,
      mandarinCheatSheet: MANDARIN_L05_PARENT_CHEATSHEET,
    },
    {
      unitId: 'mandarin-1a-lesson06-swing',
      subject: 'mandarin',
      tabLabel: 'L6 秋千',
      unitTitle: `${mandarinL06.publisherLabel} ${mandarinL06.gradeLabel} ${mandarinL06.unitNumberLabel}《${mandarinL06.title}》`,
      stages: mandarinL06.stages,
      progress: progress.units['mandarin-1a-lesson06-swing'],
      misconceptionGuides: MANDARIN_L06_MISCONCEPTION_GUIDES,
      mandarinCheatSheet: MANDARIN_L06_PARENT_CHEATSHEET,
    },
    {
      unitId: 'mandarin-1a-lesson07-echo',
      subject: 'mandarin',
      tabLabel: 'L7 回音',
      unitTitle: `${mandarinL07.publisherLabel} ${mandarinL07.gradeLabel} ${mandarinL07.unitNumberLabel}《${mandarinL07.title}》`,
      stages: mandarinL07.stages,
      progress: progress.units['mandarin-1a-lesson07-echo'],
      misconceptionGuides: MANDARIN_L07_MISCONCEPTION_GUIDES,
      mandarinCheatSheet: MANDARIN_L07_PARENT_CHEATSHEET,
    },
  ];

  return (
    <>
      {route.view === 'home' && (
        <HomePage
          progress={progress}
          atlasProgress={atlasProgress}
          feynmanProgress={feynmanProgress}
          mandarinAtlasProgress={mandarinAtlasProgress}
          mandarinFeynmanProgress={mandarinFeynmanProgress}
          mockExamProgress={mockExamProgress}
          activePack={activePack}
          onSelectSemester={handleSelectSemester}
          activeSubject={homeSubject}
          onChangeSubject={setHomeSubject}
          onEnterUnit={handleEnterUnit}
          onEnterVisualAtlas={() => setRoute({ view: 'visual-atlas-hub' })}
          onEnterFeynmanLab={() => setRoute({ view: 'feynman-hub' })}
          onEnterMandarinAtlas={() => {
            setHomeSubject('mandarin');
            setRoute({ view: 'mandarin-visual-atlas-hub' });
          }}
          onEnterMandarinFeynman={() => {
            setHomeSubject('mandarin');
            setRoute({ view: 'mandarin-feynman-hub' });
          }}
          onEnterMathMockExam={() => {
            setHomeSubject('math');
            setRoute({ view: 'mock-exam', subject: 'math', runId: Date.now() });
          }}
          onEnterMandarinMockExam={() => {
            setHomeSubject('mandarin');
            setRoute({ view: 'mock-exam', subject: 'mandarin', runId: Date.now() });
          }}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'mock-exam' && (
        <MockExamStage
          key={`mock-exam-${route.subject}-${route.runId}`}
          subject={route.subject}
          onBackHome={() => {
            setHomeSubject(route.subject);
            setRoute({ view: 'home' });
          }}
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onExamCompleted={handleMockExamCompleted}
          onGoMathFeynman={(missionId) => {
            setHomeSubject('math');
            setRoute({ view: 'feynman-stage', missionId });
          }}
          onGoMathAtlas={(atlasId) => {
            setHomeSubject('math');
            setRoute({ view: 'visual-atlas-stage', atlasId });
          }}
          onGoMandarinFeynman={(missionId) => {
            setHomeSubject('mandarin');
            setRoute({ view: 'mandarin-feynman-stage', missionId });
          }}
          onGoMandarinAtlas={(atlasId) => {
            setHomeSubject('mandarin');
            setRoute({ view: 'mandarin-visual-atlas-stage', atlasId });
          }}
          onGoUnitLobby={(unitId) => {
            setHomeSubject(route.subject);
            setRoute({ view: 'unit-lobby', unitId });
          }}
          onOpenAtlasHub={() => {
            setHomeSubject(route.subject);
            setRoute({
              view: route.subject === 'math' ? 'visual-atlas-hub' : 'mandarin-visual-atlas-hub',
            });
          }}
          onRetakeExam={() =>
            setRoute({ view: 'mock-exam', subject: route.subject, runId: route.runId + 1 })
          }
        />
      )}

      {route.view === 'mandarin-visual-atlas-hub' && (
        <MandarinVisualAtlasHub
          atlasProgress={mandarinAtlasProgress}
          onBackHome={() => {
            setHomeSubject('mandarin');
            setRoute({ view: 'home' });
          }}
          onSelectAtlas={(atlasId) => setRoute({ view: 'mandarin-visual-atlas-stage', atlasId })}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'mandarin-visual-atlas-stage' && activeMandarinAtlas && (
        <MandarinVisualAtlasStage
          key={`mandarin-visual-atlas-${activeMandarinAtlas.id}`}
          atlas={activeMandarinAtlas}
          onBackToHub={() => setRoute({ view: 'mandarin-visual-atlas-hub' })}
          onSelectNextAtlas={(nextId) =>
            setRoute({ view: 'mandarin-visual-atlas-stage', atlasId: nextId })
          }
          onSlotExplored={handleMandarinAtlasSlotExplored}
          onPuzzleCompleted={handleMandarinAtlasPuzzleCompleted}
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'mandarin-feynman-hub' && (
        <MandarinFeynmanHub
          feynmanProgress={mandarinFeynmanProgress}
          onBackHome={() => {
            setHomeSubject('mandarin');
            setRoute({ view: 'home' });
          }}
          onSelectMission={(missionId) =>
            setRoute({ view: 'mandarin-feynman-stage', missionId })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
        />
      )}

      {route.view === 'mandarin-feynman-stage' && activeMandarinFeynmanMission && (
        <MandarinFeynmanStage
          key={`mandarin-feynman-${activeMandarinFeynmanMission.id}`}
          mission={activeMandarinFeynmanMission}
          onBackToHub={() => setRoute({ view: 'mandarin-feynman-hub' })}
          onSelectNextMission={(nextId) =>
            setRoute({ view: 'mandarin-feynman-stage', missionId: nextId })
          }
          onMissionCompleted={handleMandarinFeynmanMissionCompleted}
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

      {route.view === 'stage' && activeStage && route.unitId === 'math-1a-deep-thinking' && (
        <MathDeepThinkingModule
          key={`dt-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'math-1a-deep-thinking' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('math-1a-deep-thinking', code)}
          onStageCompleted={(n) => handleStageCompleted('math-1a-deep-thinking', n)}
          onReplayStage={(n) => handleReplayStage('math-1a-deep-thinking', n)}
          onNextStage={(n) => handleNextStage('math-1a-deep-thinking', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'mandarin-1a-lesson01-walk' && (
        <MandarinL01WalkModule
          key={`mandarin-l01-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'mandarin-1a-lesson01-walk' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('mandarin-1a-lesson01-walk', code)}
          onStageCompleted={(n) => handleStageCompleted('mandarin-1a-lesson01-walk', n)}
          onReplayStage={(n) => handleReplayStage('mandarin-1a-lesson01-walk', n)}
          onNextStage={(n) => handleNextStage('mandarin-1a-lesson01-walk', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'mandarin-1a-lesson02-wind' && (
        <MandarinL02WindModule
          key={`mandarin-l02-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'mandarin-1a-lesson02-wind' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('mandarin-1a-lesson02-wind', code)}
          onStageCompleted={(n) => handleStageCompleted('mandarin-1a-lesson02-wind', n)}
          onReplayStage={(n) => handleReplayStage('mandarin-1a-lesson02-wind', n)}
          onNextStage={(n) => handleNextStage('mandarin-1a-lesson02-wind', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'mandarin-1a-lesson03-train' && (
        <MandarinL03TrainModule
          key={`mandarin-l03-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'mandarin-1a-lesson03-train' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('mandarin-1a-lesson03-train', code)}
          onStageCompleted={(n) => handleStageCompleted('mandarin-1a-lesson03-train', n)}
          onReplayStage={(n) => handleReplayStage('mandarin-1a-lesson03-train', n)}
          onNextStage={(n) => handleNextStage('mandarin-1a-lesson03-train', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'mandarin-1a-lesson04-ask' && (
        <MandarinL04AskModule
          key={`mandarin-l04-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'mandarin-1a-lesson04-ask' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('mandarin-1a-lesson04-ask', code)}
          onStageCompleted={(n) => handleStageCompleted('mandarin-1a-lesson04-ask', n)}
          onReplayStage={(n) => handleReplayStage('mandarin-1a-lesson04-ask', n)}
          onNextStage={(n) => handleNextStage('mandarin-1a-lesson04-ask', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'mandarin-1a-lesson05-slide' && (
        <MandarinL05SlideModule
          key={`mandarin-l05-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'mandarin-1a-lesson05-slide' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('mandarin-1a-lesson05-slide', code)}
          onStageCompleted={(n) => handleStageCompleted('mandarin-1a-lesson05-slide', n)}
          onReplayStage={(n) => handleReplayStage('mandarin-1a-lesson05-slide', n)}
          onNextStage={(n) => handleNextStage('mandarin-1a-lesson05-slide', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'mandarin-1a-lesson06-swing' && (
        <MandarinL06SwingModule
          key={`mandarin-l06-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'mandarin-1a-lesson06-swing' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('mandarin-1a-lesson06-swing', code)}
          onStageCompleted={(n) => handleStageCompleted('mandarin-1a-lesson06-swing', n)}
          onReplayStage={(n) => handleReplayStage('mandarin-1a-lesson06-swing', n)}
          onNextStage={(n) => handleNextStage('mandarin-1a-lesson06-swing', n)}
        />
      )}

      {route.view === 'stage' && activeStage && route.unitId === 'mandarin-1a-lesson07-echo' && (
        <MandarinL07EchoModule
          key={`mandarin-l07-stage-${activeStage.stageNumber}`}
          stage={activeStage}
          onBackToLobby={() =>
            setRoute({ view: 'unit-lobby', unitId: 'mandarin-1a-lesson07-echo' })
          }
          onOpenParentNotes={() => setParentNotesOpen(true)}
          onMisconception={(code) => handleMisconception('mandarin-1a-lesson07-echo', code)}
          onStageCompleted={(n) => handleStageCompleted('mandarin-1a-lesson07-echo', n)}
          onReplayStage={(n) => handleReplayStage('mandarin-1a-lesson07-echo', n)}
          onNextStage={(n) => handleNextStage('mandarin-1a-lesson07-echo', n)}
        />
      )}

      <ParentNotesDrawer
        open={parentNotesOpen}
        onClose={() => setParentNotesOpen(false)}
        units={parentNotesUnits}
        defaultUnitId={activeUnitId}
        activePack={activePack}
        atlasProgress={atlasProgress}
        feynmanProgress={feynmanProgress}
        mandarinAtlasProgress={mandarinAtlasProgress}
        mandarinFeynmanProgress={mandarinFeynmanProgress}
        mockExamProgress={mockExamProgress}
        onClearProgress={handleClearProgress}
        onProgressSynced={handleReloadAllProgress}
      />
    </>
  );
}

export default App;
