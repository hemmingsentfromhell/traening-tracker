"use client";

import { useState, type ReactNode } from "react";

type DemoSpec = {
  title: string;
  cues: string[];
};

const DEMOS: Record<string, DemoSpec> = {
  "d1-benpres": {
    title: "Benpres",
    cues: [
      "Sæt fødderne højt på pladen – det skåner knæene.",
      "Sænk kontrolleret, til knæene er bøjede uden at lænden løfter sig.",
      "Pres gennem hælene, og lås ikke knæene helt ud.",
    ],
  },
  "d1-baenkpres": {
    title: "Bænkpres med håndvægte",
    cues: [
      "Lig med fødderne i gulvet og skulderbladene samlet.",
      "Sænk håndvægtene kontrolleret til brysthøjde.",
      "Pres op, til armene er strakte uden at skuldrene ryger frem.",
    ],
  },
  "d1-lat-pulldown": {
    title: "Lat pulldown",
    cues: [
      "Træk skulderbladene godt ned og sammen.",
      "Træk stangen til øverste bryst – ikke bag nakken.",
      "Hold brystet oppe, og undgå at svinge overkroppen.",
    ],
  },
  "d1-leg-curl": {
    title: "Leg curl",
    cues: [
      "Hold hofterne nede i sædet eller bænken.",
      "Bøj knæene, og før hælene mod balderne.",
      "Sænk langsomt – undgå at svinge vægten.",
    ],
  },
  "d1-face-pulls": {
    title: "Face pulls i kabel",
    cues: [
      "Træk rebet mod ansigtet med albuerne højt og ud til siden.",
      "Afslut med åbne skuldre og skulderbladene samlet.",
      "Guld for ret ryg – hold nakken lang og brystet oppe.",
    ],
  },
  "d1-planke": {
    title: "Planke",
    cues: [
      "Hold en lige linje fra hoved til hæl.",
      "Spænd i både mave og balder.",
      "Undgå at hænge i lænden eller skyde hofterne op.",
    ],
  },
  "d3-roning": {
    title: "Kabelroning",
    cues: [
      "Sid højt med brystet fremme.",
      "Træk albuerne bagud, og klem skulderbladene sammen.",
      "Slip kontrolleret frem uden at runde ryggen.",
    ],
  },
  "d3-skulderpres": {
    title: "Skulderpres med håndvægte",
    cues: [
      "Sid med rygstøtte, så lænden ikke svajer.",
      "Pres håndvægtene op over hovedet.",
      "Sænk til skulderhøjde – albuerne lidt foran kroppen.",
    ],
  },
  "d3-bagskulder": {
    title: "Bagskulder-flyes",
    cues: [
      "Hold en blød bøjning i albuerne.",
      "Før armene bagud og ud, til skulderbladene mødes.",
      "Brug let vægt, og undgå at svinge.",
    ],
  },
  "d3-triceps": {
    title: "Triceps pushdown",
    cues: [
      "Hold albuerne tæt på kroppen.",
      "Stræk armene ned, til triceps er spændt.",
      "Lad kun underarmene bevæge sig.",
    ],
  },
  "d3-biceps": {
    title: "Biceps curls",
    cues: [
      "Hold albuerne stille ved siden.",
      "Curl håndvægtene op uden at svinge overkroppen.",
      "Sænk helt ned, så armen strækkes kontrolleret.",
    ],
  },
  "d3-pallof": {
    title: "Pallof press",
    cues: [
      "Stå sideværts til kablet med spændt core.",
      "Pres hænderne lige frem, og hold hoften stille.",
      "Stabil core til ret ryg – lad ikke kablet dreje dig.",
    ],
  },
  "d4-goblet": {
    title: "Goblet squat til bænk",
    cues: [
      "Hold vægten tæt ved brystet.",
      "Sæt dig kontrolleret ned til bænken – det skåner knæene.",
      "Knæene følger tæerne, og hælene bliver i gulvet.",
    ],
  },
  "d4-hip-thrust": {
    title: "Hip thrust",
    cues: [
      "Læg skulderbladene på bænken, og sæt fødderne i gulvet.",
      "Pres hofterne op, til kroppen er en lige linje.",
      "Klem balderne i toppen – overstræk ikke lænden.",
    ],
  },
  "d4-back-ext": {
    title: "45° rygstræk",
    cues: [
      "Start med hoften på puden og en neutral ryg.",
      "Løft overkroppen til en lige linje med benene.",
      "Styrker lænd, balder og holdning – stop før du overstrækker.",
    ],
  },
  "d4-calf": {
    title: "Stående calf raises",
    cues: [
      "Stå med vægten midt på foden.",
      "Løft hælene så højt som muligt.",
      "Sænk langsomt, så læggene arbejder hele vejen.",
    ],
  },
  "d4-dead-bug": {
    title: "Dead bug",
    cues: [
      "Pres lænden let ned i gulvet.",
      "Stræk modsat arm og ben langsomt ud.",
      "Hold maven spændt – 10 reps pr. side.",
    ],
  },
};

export function hasExerciseDemo(exerciseId: string): boolean {
  return exerciseId in DEMOS;
}

export function ExerciseDemo({ exerciseId, compact = false }: { exerciseId: string; compact?: boolean }) {
  const spec = DEMOS[exerciseId];
  const [open, setOpen] = useState(!compact);
  if (!spec) return null;

  return (
    <div className={`demo ${compact ? "compact" : ""}`}>
      <div className="demo-preview">
        <DemoSvg exerciseId={exerciseId} title={spec.title} />
      </div>
      {compact ? (
        <button className="secondary demo-toggle" type="button" onClick={() => setOpen((value) => !value)}>
          {open ? "Skjul udførelse" : "Se udførelse"}
        </button>
      ) : null}
      {open ? (
        <div className="demo-guide">
          <p className="demo-kicker">Sådan gør du</p>
          <ol>
            {spec.cues.map((cue) => (
              <li key={cue}>{cue}</li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}

function DemoSvg({ exerciseId, title }: { exerciseId: string; title: string }) {
  return (
    <svg className="demo-svg" viewBox="0 0 320 180" role="img" aria-label={`Animeret udførelse af ${title}`}>
      <rect width="320" height="180" rx="16" fill="#0d1218" />
      <path d="M18 156 H302" stroke="#2b3644" strokeWidth="3" strokeLinecap="round" />
      {renderScene(exerciseId)}
    </svg>
  );
}

function renderScene(exerciseId: string) {
  switch (exerciseId) {
    case "d1-benpres":
      return <Benpres />;
    case "d1-baenkpres":
      return <Baenkpres />;
    case "d1-lat-pulldown":
      return <LatPulldown />;
    case "d1-leg-curl":
      return <LegCurl />;
    case "d1-face-pulls":
      return <FacePulls />;
    case "d1-planke":
      return <Planke />;
    case "d3-roning":
      return <Kabelroning />;
    case "d3-skulderpres":
      return <Skulderpres />;
    case "d3-bagskulder":
      return <Bagskulder />;
    case "d3-triceps":
      return <Triceps />;
    case "d3-biceps":
      return <Biceps />;
    case "d3-pallof":
      return <Pallof />;
    case "d4-goblet":
      return <Goblet />;
    case "d4-hip-thrust":
      return <HipThrust />;
    case "d4-back-ext":
      return <BackExt />;
    case "d4-calf":
      return <CalfRaise />;
    case "d4-dead-bug":
      return <DeadBug />;
    default:
      return null;
  }
}

function Loop({
  children,
  values,
  dur = "2.4s",
  type = "translate",
}: {
  children: ReactNode;
  values: string;
  dur?: string;
  type?: "translate" | "rotate";
}) {
  return (
    <g>
      {children}
      <animateTransform attributeName="transform" type={type} values={values} dur={dur} repeatCount="indefinite" />
    </g>
  );
}

function Head({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="9" fill="#c8ff3d" />;
}

function Bone({
  x1,
  y1,
  x2,
  y2,
  w = 7,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w?: number;
}) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c8ff3d" strokeWidth={w} strokeLinecap="round" />;
}

function Arrow({ d }: { d: string }) {
  return (
    <path d={d} fill="none" stroke="#ffbf47" strokeWidth="3" strokeLinecap="round" markerEnd="url(#arrow)">
      <animate attributeName="opacity" values="0.35;1;0.35" dur="2.4s" repeatCount="indefinite" />
    </path>
  );
}

function Defs() {
  return (
    <defs>
      <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
        <path d="M0 0 L8 4 L0 8 Z" fill="#ffbf47" />
      </marker>
    </defs>
  );
}

function Label({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <text x={x} y={y} fill="#9aabbc" fontSize="11" fontFamily="sans-serif">
      {text}
    </text>
  );
}

function Benpres() {
  return (
    <g>
      <Defs />
      <path d="M42 128 L78 78 L92 86 L58 136 Z" fill="#3a4658" />
      <rect x="36" y="128" width="70" height="10" rx="3" fill="#3a4658" />
      <Head x={70} y={62} />
      <Bone x1={74} y1={72} x2={92} y2={104} />
      <Bone x1={78} y1={84} x2={58} y2={100} />
      <Loop values="0 0; 16 -14; 0 0">
        <Bone x1={92} y1={104} x2={128} y2={122} />
        <Bone x1={128} y1={122} x2={176} y2={78} />
        <rect x="188" y="42" width="14" height="86" rx="3" fill="#6ec8ff" transform="rotate(18 195 85)" />
        <circle cx="178" cy="74" r="6" fill="#c8ff3d" />
      </Loop>
      <Arrow d="M230 78 H278" />
      <Label x={228} y={64} text="pres" />
      <Label x={196} y={36} text="fødder højt" />
    </g>
  );
}

function Baenkpres() {
  return (
    <g>
      <Defs />
      <rect x="48" y="108" width="200" height="12" rx="4" fill="#3a4658" />
      <rect x="62" y="120" width="10" height="36" fill="#3a4658" />
      <rect x="220" y="120" width="10" height="36" fill="#3a4658" />
      <Head x={78} y={96} />
      <Bone x1={88} y1={100} x2={168} y2={104} />
      <Bone x1={168} y1={104} x2={198} y2={128} />
      <Loop values="0 0; 0 -28; 0 0">
        <Bone x1={118} y1={102} x2={118} y2={78} />
        <Bone x1={148} y1={102} x2={148} y2={78} />
        <rect x="108" y="70" width="20" height="8" rx="2" fill="#6ec8ff" />
        <rect x="138" y="70" width="20" height="8" rx="2" fill="#6ec8ff" />
      </Loop>
      <Arrow d="M250 96 V48" />
      <Label x={236} y={40} text="pres op" />
    </g>
  );
}

function LatPulldown() {
  return (
    <g>
      <Defs />
      <rect x="148" y="22" width="8" height="28" fill="#3a4658" />
      <Loop values="0 0; 0 36; 0 0">
        <rect x="96" y="48" width="112" height="8" rx="3" fill="#6ec8ff" />
        <Bone x1={118} y1={56} x2={118} y2={78} />
        <Bone x1={186} y1={56} x2={186} y2={78} />
      </Loop>
      <Head x={152} y={78} />
      <Bone x1={152} y1={88} x2={152} y2={124} />
      <Bone x1={152} y1={124} x2={128} y2={156} />
      <Bone x1={152} y1={124} x2={176} y2={156} />
      <rect x="124" y="124" width="56" height="10" rx="3" fill="#3a4658" />
      <Arrow d="M230 52 V108" />
      <Label x={236} y={86} text="træk ned" />
      <Label x={28} y={40} text="skulderblade ned" />
    </g>
  );
}

function LegCurl() {
  return (
    <g>
      <Defs />
      <rect x="48" y="92" width="170" height="12" rx="4" fill="#3a4658" />
      <Head x={70} y={80} />
      <Bone x1={80} y1={86} x2={168} y2={90} />
      <Bone x1={168} y1={90} x2={214} y2={92} />
      <Loop values="0 214 92; -70 214 92; 0 214 92" type="rotate">
        <Bone x1={214} y1={92} x2={258} y2={92} />
        <circle cx="262" cy="92" r="6" fill="#6ec8ff" />
      </Loop>
      <Arrow d="M268 120 Q286 92 268 64" />
      <Label x={232} y={48} text="hæl mod balde" />
    </g>
  );
}

function FacePulls() {
  return (
    <g>
      <Defs />
      <rect x="268" y="36" width="10" height="120" fill="#3a4658" />
      <circle cx="273" cy="62" r="6" fill="#6ec8ff" />
      <Head x={118} y={52} />
      <Bone x1={118} y1={62} x2={118} y2={112} />
      <Bone x1={118} y1={112} x2={100} y2={156} />
      <Bone x1={118} y1={112} x2={136} y2={156} />
      <Loop values="0 0; -36 -6; 0 0">
        <Bone x1={118} y1={74} x2={156} y2={58} />
        <Bone x1={156} y1={58} x2={206} y2={62} />
        <path d="M206 62 H268" stroke="#6ec8ff" strokeWidth="3" />
      </Loop>
      <Arrow d="M200 42 H140" />
      <Label x={28} y={40} text="albuer højt · træk til ansigt" />
    </g>
  );
}

function Planke() {
  return (
    <g>
      <Defs />
      <Head x={58} y={92} />
      <Bone x1={68} y1={96} x2={168} y2={104} />
      <Bone x1={168} y1={104} x2={236} y2={112} />
      <Bone x1={78} y1={100} x2={70} y2={132} />
      <Bone x1={70} y1={132} x2={92} y2={148} />
      <Bone x1={236} y1={112} x2={258} y2={148} />
      <path d="M58 84 H236" stroke="#ffbf47" strokeWidth="2" strokeDasharray="5 5">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2.4s" repeatCount="indefinite" />
      </path>
      <Label x={96} y={72} text="lige linje · spænd mave og balder" />
    </g>
  );
}

function Kabelroning() {
  return (
    <g>
      <Defs />
      <rect x="250" y="70" width="10" height="86" fill="#3a4658" />
      <rect x="78" y="118" width="78" height="10" rx="3" fill="#3a4658" />
      <rect x="86" y="128" width="10" height="28" fill="#3a4658" />
      <Head x={108} y={62} />
      <Bone x1={108} y1={72} x2={112} y2={116} />
      <Bone x1={112} y1={116} x2={148} y2={128} />
      <Bone x1={148} y1={128} x2={148} y2={156} />
      <Loop values="0 0; -34 0; 0 0">
        <Bone x1={112} y1={86} x2={150} y2={92} />
        <Bone x1={150} y1={92} x2={206} y2={92} />
        <path d="M206 92 H250" stroke="#6ec8ff" strokeWidth="3" />
      </Loop>
      <Arrow d="M200 64 H140" />
      <Label x={28} y={40} text="sid højt · træk albuer bagud" />
    </g>
  );
}

function Skulderpres() {
  return (
    <g>
      <Defs />
      <rect x="118" y="78" width="14" height="70" rx="4" fill="#3a4658" />
      <rect x="108" y="118" width="70" height="10" rx="3" fill="#3a4658" />
      <Head x={148} y={58} />
      <Bone x1={148} y1={68} x2={148} y2={116} />
      <Bone x1={148} y1={116} x2={128} y2={156} />
      <Bone x1={148} y1={116} x2={170} y2={156} />
      <Loop values="0 0; 0 -32; 0 0">
        <Bone x1={148} y1={80} x2={118} y2={80} />
        <Bone x1={148} y1={80} x2={178} y2={80} />
        <rect x="108" y="74" width="16" height="8" rx="2" fill="#6ec8ff" />
        <rect x="172" y="74" width="16" height="8" rx="2" fill="#6ec8ff" />
      </Loop>
      <Arrow d="M214 88 V40" />
      <Label x={200} y={32} text="pres op" />
      <Label x={28} y={40} text="rygstøtte" />
    </g>
  );
}

function Bagskulder() {
  return (
    <g>
      <Defs />
      <Head x={160} y={48} />
      <Bone x1={160} y1={58} x2={160} y2={112} />
      <Bone x1={160} y1={112} x2={140} y2={156} />
      <Bone x1={160} y1={112} x2={180} y2={156} />
      <Loop values="0 160 78; -28 160 78; 0 160 78" type="rotate">
        <Bone x1={160} y1={78} x2={108} y2={86} />
        <rect x="96" y="80" width="14" height="8" rx="2" fill="#6ec8ff" />
      </Loop>
      <Loop values="0 160 78; 28 160 78; 0 160 78" type="rotate">
        <Bone x1={160} y1={78} x2={212} y2={86} />
        <rect x="210" y="80" width="14" height="8" rx="2" fill="#6ec8ff" />
      </Loop>
      <Label x={86} y={36} text="åbn bagud · klem skulderblade" />
    </g>
  );
}

function Triceps() {
  return (
    <g>
      <Defs />
      <rect x="214" y="24" width="10" height="50" fill="#3a4658" />
      <Head x={128} y={48} />
      <Bone x1={128} y1={58} x2={128} y2={112} />
      <Bone x1={128} y1={112} x2={112} y2={156} />
      <Bone x1={128} y1={112} x2={146} y2={156} />
      <Bone x1={128} y1={74} x2={156} y2={86} />
      <Loop values="0 156 86; 55 156 86; 0 156 86" type="rotate">
        <Bone x1={156} y1={86} x2={196} y2={86} />
        <path d="M196 86 H214 V40" stroke="#6ec8ff" strokeWidth="3" fill="none" />
      </Loop>
      <Arrow d="M236 70 V118" />
      <Label x={28} y={40} text="albuer tæt på kroppen" />
    </g>
  );
}

function Biceps() {
  return (
    <g>
      <Defs />
      <Head x={150} y={46} />
      <Bone x1={150} y1={56} x2={150} y2={112} />
      <Bone x1={150} y1={112} x2={132} y2={156} />
      <Bone x1={150} y1={112} x2={168} y2={156} />
      <Bone x1={150} y1={74} x2={168} y2={108} />
      <Loop values="0 168 108; -110 168 108; 0 168 108" type="rotate">
        <Bone x1={168} y1={108} x2={168} y2={142} />
        <rect x="160" y="140" width="16" height="8" rx="2" fill="#6ec8ff" />
      </Loop>
      <Arrow d="M206 132 Q224 96 206 64" />
      <Label x={28} y={40} text="albuer stille" />
    </g>
  );
}

function Pallof() {
  return (
    <g>
      <Defs />
      <rect x="36" y="40" width="10" height="116" fill="#3a4658" />
      <Head x={176} y={48} />
      <Bone x1={176} y1={58} x2={176} y2={112} />
      <Bone x1={176} y1={112} x2={158} y2={156} />
      <Bone x1={176} y1={112} x2={194} y2={156} />
      <Loop values="0 0; 34 0; 0 0">
        <Bone x1={176} y1={78} x2={148} y2={86} />
        <Bone x1={148} y1={86} x2={118} y2={86} />
        <circle cx="114" cy="86" r="5" fill="#c8ff3d" />
        <path d="M114 86 H46" stroke="#6ec8ff" strokeWidth="3" />
      </Loop>
      <Arrow d="M128 62 H196" />
      <Label x={188} y={36} text="pres frem · hofte stille" />
    </g>
  );
}

function Goblet() {
  return (
    <g>
      <Defs />
      <rect x="188" y="112" width="78" height="10" rx="3" fill="#3a4658" />
      <rect x="198" y="122" width="8" height="34" fill="#3a4658" />
      <rect x="248" y="122" width="8" height="34" fill="#3a4658" />
      <g>
        <g>
          <Head x={118} y={40} />
          <Bone x1={118} y1={50} x2={122} y2={92} />
          <Bone x1={120} y1={68} x2={104} y2={84} />
          <Bone x1={120} y1={68} x2={136} y2={84} />
          <rect x="110" y="78" width="20" height="12" rx="3" fill="#6ec8ff" />
          <Bone x1={122} y1={92} x2={104} y2={124} />
          <Bone x1={122} y1={92} x2={146} y2={124} />
          <Bone x1={104} y1={124} x2={100} y2={156} />
          <Bone x1={146} y1={124} x2={154} y2={156} />
          <animate attributeName="opacity" values="1;0;1" dur="2.4s" repeatCount="indefinite" />
        </g>
        <g opacity="0">
          <Head x={168} y={62} />
          <Bone x1={168} y1={72} x2={176} y2={108} />
          <Bone x1={172} y1={86} x2={156} y2={100} />
          <Bone x1={172} y1={86} x2={188} y2={100} />
          <rect x="162" y="94" width="20" height="12" rx="3" fill="#6ec8ff" />
          <Bone x1={176} y1={108} x2={150} y2={112} />
          <Bone x1={176} y1={108} x2={188} y2={112} />
          <Bone x1={150} y1={112} x2={146} y2={156} />
          <Bone x1={188} y1={112} x2={196} y2={156} />
          <animate attributeName="opacity" values="0;1;0" dur="2.4s" repeatCount="indefinite" />
        </g>
      </g>
      <Arrow d="M70 68 V116" />
      <Label x={28} y={40} text="sæt dig til bænk" />
      <Label x={188} y={102} text="knæ følger tæer" />
    </g>
  );
}

function HipThrust() {
  return (
    <g>
      <Defs />
      <rect x="42" y="108" width="78" height="12" rx="4" fill="#3a4658" />
      <rect x="52" y="120" width="10" height="36" fill="#3a4658" />
      <rect x="100" y="120" width="10" height="36" fill="#3a4658" />
      <Head x={68} y={92} />
      <Loop values="0 0; 0 -28; 0 0">
        <Bone x1={78} y1={100} x2={156} y2={112} />
        <Bone x1={156} y1={112} x2={198} y2={136} />
        <Bone x1={198} y1={136} x2={198} y2={156} />
        <Bone x1={198} y1={156} x2={214} y2={156} />
      </Loop>
      <Arrow d="M168 92 V48" />
      <Label x={176} y={42} text="pres hofte op" />
    </g>
  );
}

function BackExt() {
  return (
    <g>
      <Defs />
      <path d="M70 150 L150 86" stroke="#3a4658" strokeWidth="12" strokeLinecap="round" />
      <rect x="146" y="78" width="36" height="12" rx="4" fill="#3a4658" />
      <Bone x1={168} y1={90} x2={214} y2={128} />
      <Bone x1={214} y1={128} x2={214} y2={156} />
      <Loop values="28 150 86; 0 150 86; 28 150 86" type="rotate">
        <Head x={118} y={58} />
        <Bone x1={126} y1={66} x2={150} y2={86} />
      </Loop>
      <Label x={28} y={40} text="løft til lige linje" />
    </g>
  );
}

function CalfRaise() {
  return (
    <g>
      <Defs />
      <Loop values="0 0; 0 -18; 0 0">
        <Head x={150} y={38} />
        <Bone x1={150} y1={48} x2={150} y2={100} />
        <Bone x1={150} y1={68} x2={128} y2={92} />
        <Bone x1={150} y1={68} x2={172} y2={92} />
        <Bone x1={150} y1={100} x2={142} y2={136} />
        <Bone x1={150} y1={100} x2={160} y2={136} />
        <Bone x1={142} y1={136} x2={132} y2={150} />
        <Bone x1={160} y1={136} x2={172} y2={150} />
      </Loop>
      <path d="M124 156 H180" stroke="#6ec8ff" strokeWidth="4" strokeLinecap="round" />
      <Arrow d="M214 140 V96" />
      <Label x={200} y={88} text="løft hæl" />
    </g>
  );
}

function DeadBug() {
  return (
    <g>
      <Defs />
      <Head x={62} y={100} />
      <Bone x1={72} y1={104} x2={176} y2={104} />
      <Bone x1={108} y1={104} x2={108} y2={74} />
      <Bone x1={150} y1={104} x2={150} y2={132} />
      <Bone x1={150} y1={132} x2={168} y2={132} />
      <Loop values="0 0; 0 -20; 0 0">
        <Bone x1={128} y1={104} x2={128} y2={76} />
      </Loop>
      <Loop values="0 0; 30 0; 0 0">
        <Bone x1={176} y1={104} x2={206} y2={104} />
        <Bone x1={206} y1={104} x2={206} y2={128} />
      </Loop>
      <Label x={28} y={40} text="lænd i gulvet · modsat arm og ben" />
    </g>
  );
}
