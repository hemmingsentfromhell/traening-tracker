"use client";

import { useState } from "react";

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

const DUR = "2.6s";
const LIME = "#c8ff3d";
const GEAR = "#6ec8ff";
const MACHINE = "#3a4658";
const AMBER = "#ffbf47";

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
  const markerId = `demo-arrow-${exerciseId}`;
  return (
    <svg className="demo-svg" viewBox="0 0 360 210" role="img" aria-label={`Animeret udførelse af ${title}`}>
      <rect width="360" height="210" rx="16" fill="#0d1218" />
      <path d="M22 186 H338" stroke="#2b3644" strokeWidth="3" strokeLinecap="round" />
      <Defs markerId={markerId} />
      {renderScene(exerciseId, markerId)}
    </svg>
  );
}

function renderScene(exerciseId: string, markerId: string) {
  switch (exerciseId) {
    case "d1-benpres":
      return <Benpres markerId={markerId} />;
    case "d1-baenkpres":
      return <Baenkpres markerId={markerId} />;
    case "d1-lat-pulldown":
      return <LatPulldown markerId={markerId} />;
    case "d1-leg-curl":
      return <LegCurl markerId={markerId} />;
    case "d1-face-pulls":
      return <FacePulls markerId={markerId} />;
    case "d1-planke":
      return <Planke />;
    case "d3-roning":
      return <Kabelroning markerId={markerId} />;
    case "d3-skulderpres":
      return <Skulderpres markerId={markerId} />;
    case "d3-bagskulder":
      return <Bagskulder markerId={markerId} />;
    case "d3-triceps":
      return <Triceps markerId={markerId} />;
    case "d3-biceps":
      return <Biceps markerId={markerId} />;
    case "d3-pallof":
      return <Pallof markerId={markerId} />;
    case "d4-goblet":
      return <Goblet markerId={markerId} />;
    case "d4-hip-thrust":
      return <HipThrust markerId={markerId} />;
    case "d4-back-ext":
      return <BackExt markerId={markerId} />;
    case "d4-calf":
      return <CalfRaise markerId={markerId} />;
    case "d4-dead-bug":
      return <DeadBug markerId={markerId} />;
    default:
      return null;
  }
}

function loop(start: number, end: number) {
  return `${start};${end};${start}`;
}

function Motion({ attributeName, from, to }: { attributeName: string; from: number; to: number }) {
  if (from === to) return null;
  return (
    <animate
      attributeName={attributeName}
      values={loop(from, to)}
      dur={DUR}
      repeatCount="indefinite"
      calcMode="spline"
      keyTimes="0;0.5;1"
      keySplines="0.45 0 0.2 1;0.45 0 0.2 1"
    />
  );
}

function Bone({
  x1,
  y1,
  x2,
  y2,
  x1b = x1,
  y1b = y1,
  x2b = x2,
  y2b = y2,
  w = 7,
  stroke = LIME,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x1b?: number;
  y1b?: number;
  x2b?: number;
  y2b?: number;
  w?: number;
  stroke?: string;
}) {
  return (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={w} strokeLinecap="round">
      <Motion attributeName="x1" from={x1} to={x1b} />
      <Motion attributeName="y1" from={y1} to={y1b} />
      <Motion attributeName="x2" from={x2} to={x2b} />
      <Motion attributeName="y2" from={y2} to={y2b} />
    </line>
  );
}

function Head({ x, y, xb = x, yb = y }: { x: number; y: number; xb?: number; yb?: number }) {
  return (
    <circle cx={x} cy={y} r="10" fill={LIME}>
      <Motion attributeName="cx" from={x} to={xb} />
      <Motion attributeName="cy" from={y} to={yb} />
    </circle>
  );
}

function Dot({
  x,
  y,
  xb = x,
  yb = y,
  r = 5,
  fill = LIME,
}: {
  x: number;
  y: number;
  xb?: number;
  yb?: number;
  r?: number;
  fill?: string;
}) {
  return (
    <circle cx={x} cy={y} r={r} fill={fill}>
      <Motion attributeName="cx" from={x} to={xb} />
      <Motion attributeName="cy" from={y} to={yb} />
    </circle>
  );
}

function GearRect({
  x,
  y,
  w,
  h,
  xb = x,
  yb = y,
  rx = 3,
  fill = GEAR,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  xb?: number;
  yb?: number;
  rx?: number;
  fill?: string;
}) {
  return (
    <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill}>
      <Motion attributeName="x" from={x} to={xb} />
      <Motion attributeName="y" from={y} to={yb} />
    </rect>
  );
}

function Defs({ markerId }: { markerId: string }) {
  return (
    <defs>
      <marker id={markerId} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
        <path d="M0 0 L8 4 L0 8 Z" fill={AMBER} />
      </marker>
    </defs>
  );
}

function Arrow({ d, markerId }: { d: string; markerId: string }) {
  return (
    <path d={d} fill="none" stroke={AMBER} strokeWidth="3" strokeLinecap="round" markerEnd={`url(#${markerId})`}>
      <animate attributeName="opacity" values="0.35;1;0.35" dur={DUR} repeatCount="indefinite" />
    </path>
  );
}

function Label({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <text x={x} y={y} fill="#9aabbc" fontSize="12" fontFamily="sans-serif">
      {text}
    </text>
  );
}

function Dumbbell({ x, y, xb = x, yb = y }: { x: number; y: number; xb?: number; yb?: number }) {
  return (
    <g>
      <GearRect x={x} y={y} w={8} h={18} xb={xb} yb={yb} rx={2} />
      <GearRect x={x + 16} y={y} w={8} h={18} xb={xb + 16} yb={yb} rx={2} />
      <Bone x1={x + 6} y1={y + 9} x2={x + 18} y2={y + 9} x1b={xb + 6} y1b={yb + 9} x2b={xb + 18} y2b={yb + 9} w={4} stroke={GEAR} />
    </g>
  );
}

function Benpres({ markerId }: { markerId: string }) {
  return (
    <g>
      <path d="M48 168 L92 78 L112 88 L70 176 Z" fill={MACHINE} />
      <rect x="42" y="166" width="86" height="12" rx="3" fill={MACHINE} />
      <path d="M214 58 L292 168" stroke="#2b3644" strokeWidth="8" strokeLinecap="round" />
      <Head x={86} y={70} />
      <Bone x1={96} y1={82} x2={124} y2={128} />
      <Bone x1={108} y1={98} x2={86} y2={118} />
      <Bone x1={124} y1={128} x2={176} y2={112} x2b={214} y2b={98} />
      <Bone x1={176} y1={112} x2={214} y2={78} x1b={214} y1b={98} x2b={262} y2b={62} />
      <Dot x={214} y={78} xb={262} yb={62} r={6} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0; 46 -16; 0 0" dur={DUR} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.2 1;0.45 0 0.2 1" />
        <rect x="222" y="36" width="16" height="92" rx="4" fill={GEAR} transform="rotate(22 230 82)" />
      </g>
      <Arrow d="M292 92 H334" markerId={markerId} />
      <Label x={248} y={28} text="fødder højt" />
      <Label x={292} y={80} text="pres" />
    </g>
  );
}

function Baenkpres({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="58" y="128" width="210" height="12" rx="4" fill={MACHINE} />
      <rect x="74" y="140" width="12" height="46" fill={MACHINE} />
      <rect x="236" y="140" width="12" height="46" fill={MACHINE} />
      <Head x={86} y={112} />
      <Bone x1={98} y1={118} x2={188} y2={124} />
      <Bone x1={188} y1={124} x2={228} y2={124} />
      <Bone x1={228} y1={124} x2={248} y2={168} />
      <Bone x1={248} y1={168} x2={268} y2={168} />
      <Bone x1={128} y1={120} x2={118} y2={148} x2b={132} y2b={92} />
      <Bone x1={118} y1={148} x2={128} y2={112} x1b={132} y1b={92} x2b={136} y2b={62} />
      <Dumbbell x={116} y={102} xb={124} yb={52} />
      <Arrow d="M292 118 V62" markerId={markerId} />
      <Label x={276} y={52} text="pres op" />
      <Label x={58} y={36} text="fødder i gulvet" />
    </g>
  );
}

function LatPulldown({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="174" y="18" width="10" height="28" fill={MACHINE} />
      <rect x="148" y="148" width="64" height="12" rx="3" fill={MACHINE} />
      <rect x="156" y="160" width="10" height="26" fill={MACHINE} />
      <rect x="194" y="160" width="10" height="26" fill={MACHINE} />
      <Head x={180} y={72} />
      <Bone x1={180} y1={84} x2={180} y2={142} />
      <Bone x1={180} y1={142} x2={156} y2={186} />
      <Bone x1={180} y1={142} x2={204} y2={186} />
      <Bone x1={180} y1={98} x2={142} y2={74} x2b={132} y2b={124} />
      <Bone x1={180} y1={98} x2={218} y2={74} x2b={228} y2b={124} />
      <Bone x1={142} y1={74} x2={128} y2={46} x1b={132} y1b={124} x2b={138} y2b={118} />
      <Bone x1={218} y1={74} x2={232} y2={46} x1b={228} y1b={124} x2b={222} y2b={118} />
      <GearRect x={112} y={38} w={136} h={8} yb={114} />
      <Dot x={128} y={46} xb={138} yb={118} />
      <Dot x={232} y={46} xb={222} yb={118} />
      <Arrow d="M268 52 V112" markerId={markerId} />
      <Label x={276} y={88} text="træk ned" />
      <Label x={28} y={36} text="stang til bryst" />
      <Label x={28} y={54} text="ikke bag nakken" />
    </g>
  );
}

function LegCurl({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="46" y="118" width="196" height="12" rx="4" fill={MACHINE} />
      <rect x="62" y="130" width="12" height="56" fill={MACHINE} />
      <rect x="206" y="130" width="12" height="56" fill={MACHINE} />
      <Head x={70} y={98} />
      <Bone x1={82} y1={104} x2={168} y2={110} />
      <Bone x1={168} y1={110} x2={214} y2={112} />
      <Dot x={214} y={112} r={5} />
      <Bone x1={214} y1={112} x2={272} y2={114} x2b={248} y2b={68} />
      <Dot x={278} y={114} xb={254} yb={62} r={7} fill={GEAR} />
      <Arrow d="M292 132 Q318 96 286 62" markerId={markerId} />
      <Label x={214} y={48} text="hæl mod balde" />
      <Label x={46} y={36} text="hofter nede" />
    </g>
  );
}

function FacePulls({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="312" y="36" width="12" height="150" fill={MACHINE} />
      <circle cx="318" cy="78" r="7" fill={GEAR} />
      <Head x={118} y={62} />
      <Bone x1={118} y1={74} x2={122} y2={128} />
      <Bone x1={122} y1={128} x2={104} y2={186} />
      <Bone x1={122} y1={128} x2={142} y2={186} />
      <Bone x1={120} y1={88} x2={168} y2={92} x2b={150} y2b={70} />
      <Bone x1={168} y1={92} x2={214} y2={86} x1b={150} y1b={70} x2b={132} y2b={62} />
      <Bone x1={214} y1={86} x2={318} y2={78} x1b={132} y1b={62} stroke={GEAR} w={3} />
      <Dot x={214} y={86} xb={132} yb={62} />
      <Arrow d="M250 58 H168" markerId={markerId} />
      <Label x={28} y={36} text="albuer højt" />
      <Label x={28} y={54} text="træk til ansigt" />
    </g>
  );
}

function Planke() {
  return (
    <g>
      <Head x={62} y={108} />
      <Bone x1={74} y1={114} x2={176} y2={122} />
      <Bone x1={176} y1={122} x2={248} y2={130} />
      <Bone x1={86} y1={118} x2={78} y2={156} />
      <Bone x1={78} y1={156} x2={108} y2={168} />
      <Bone x1={248} y1={130} x2={272} y2={168} />
      <Bone x1={272} y1={168} x2={292} y2={168} />
      <path d="M62 96 H268" stroke={AMBER} strokeWidth="2" strokeDasharray="6 6">
        <animate attributeName="opacity" values="0.35;1;0.35" dur={DUR} repeatCount="indefinite" />
      </path>
      <Label x={78} y={84} text="lige linje · spænd mave og balder" />
      <Label x={78} y={48} text="hold · undgå at hænge i lænden" />
    </g>
  );
}

function Kabelroning({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="292" y="78" width="12" height="108" fill={MACHINE} />
      <circle cx="298" cy="112" r="7" fill={GEAR} />
      <rect x="86" y="142" width="92" height="12" rx="3" fill={MACHINE} />
      <rect x="98" y="154" width="12" height="32" fill={MACHINE} />
      <Head x={124} y={72} />
      <Bone x1={126} y1={84} x2={132} y2={136} />
      <Bone x1={132} y1={136} x2={176} y2={148} />
      <Bone x1={176} y1={148} x2={176} y2={186} />
      <Bone x1={130} y1={100} x2={176} y2={108} x2b={118} y2b={112} />
      <Bone x1={176} y1={108} x2={228} y2={112} x1b={118} y1b={112} x2b={148} y2b={112} />
      <Bone x1={228} y1={112} x2={298} y2={112} x1b={148} y1b={112} stroke={GEAR} w={3} />
      <Dot x={228} y={112} xb={148} yb={112} />
      <Arrow d="M236 86 H168" markerId={markerId} />
      <Label x={28} y={36} text="sid højt" />
      <Label x={28} y={54} text="træk albuer bagud" />
    </g>
  );
}

function Skulderpres({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="148" y="78" width="16" height="86" rx="4" fill={MACHINE} />
      <rect x="128" y="142" width="86" height="12" rx="3" fill={MACHINE} />
      <rect x="140" y="154" width="12" height="32" fill={MACHINE} />
      <rect x="190" y="154" width="12" height="32" fill={MACHINE} />
      <Head x={176} y={62} />
      <Bone x1={176} y1={74} x2={176} y2={136} />
      <Bone x1={176} y1={136} x2={154} y2={186} />
      <Bone x1={176} y1={136} x2={198} y2={186} />
      <Bone x1={176} y1={90} x2={146} y2={108} x2b={150} y2b={58} />
      <Bone x1={176} y1={90} x2={206} y2={108} x2b={202} y2b={58} />
      <Bone x1={146} y1={108} x2={138} y2={86} x1b={150} y1b={58} x2b={148} y2b={28} />
      <Bone x1={206} y1={108} x2={214} y2={86} x1b={202} y1b={58} x2b={204} y2b={28} />
      <Dumbbell x={126} y={76} xb={136} yb={18} />
      <Dumbbell x={202} y={76} xb={192} yb={18} />
      <Arrow d="M248 108 V48" markerId={markerId} />
      <Label x={236} y={40} text="pres op" />
      <Label x={28} y={36} text="rygstøtte" />
    </g>
  );
}

function Bagskulder({ markerId }: { markerId: string }) {
  return (
    <g>
      <Head x={180} y={52} />
      <Bone x1={180} y1={64} x2={180} y2={124} />
      <Bone x1={180} y1={124} x2={158} y2={186} />
      <Bone x1={180} y1={124} x2={202} y2={186} />
      <Bone x1={180} y1={86} x2={148} y2={108} x2b={118} y2b={78} />
      <Bone x1={180} y1={86} x2={212} y2={108} x2b={242} y2b={78} />
      <Bone x1={148} y1={108} x2={132} y2={128} x1b={118} y1b={78} x2b={96} y2b={86} />
      <Bone x1={212} y1={108} x2={228} y2={128} x1b={242} y1b={78} x2b={264} y2b={86} />
      <Dumbbell x={120} y={120} xb={84} yb={76} />
      <Dumbbell x={216} y={120} xb={252} yb={76} />
      <Arrow d="M118 64 H78" markerId={markerId} />
      <Arrow d="M242 64 H282" markerId={markerId} />
      <Label x={96} y={36} text="åbn bagud · klem skulderblade" />
    </g>
  );
}

function Triceps({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="268" y="22" width="12" height="58" fill={MACHINE} />
      <circle cx="274" cy="48" r="7" fill={GEAR} />
      <Head x={132} y={58} />
      <Bone x1={132} y1={70} x2={136} y2={128} />
      <Bone x1={136} y1={128} x2={118} y2={186} />
      <Bone x1={136} y1={128} x2={154} y2={186} />
      <Bone x1={134} y1={86} x2={168} y2={98} />
      <Bone x1={168} y1={98} x2={196} y2={72} x2b={176} y2b={138} />
      <Bone x1={196} y1={72} x2={274} y2={48} x1b={176} y1b={138} stroke={GEAR} w={3} />
      <Dot x={196} y={72} xb={176} yb={138} />
      <Arrow d="M214 78 V138" markerId={markerId} />
      <Label x={28} y={36} text="albuer tæt på kroppen" />
    </g>
  );
}

function Biceps({ markerId }: { markerId: string }) {
  return (
    <g>
      <Head x={156} y={52} />
      <Bone x1={156} y1={64} x2={156} y2={124} />
      <Bone x1={156} y1={124} x2={136} y2={186} />
      <Bone x1={156} y1={124} x2={176} y2={186} />
      <Bone x1={156} y1={82} x2={178} y2={118} />
      <Bone x1={178} y1={118} x2={186} y2={162} x2b={168} y2b={78} />
      <Dumbbell x={174} y={154} xb={156} yb={68} />
      <Arrow d="M214 154 Q236 112 214 74" markerId={markerId} />
      <Label x={28} y={36} text="albuer stille" />
    </g>
  );
}

function Pallof({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="36" y="40" width="12" height="146" fill={MACHINE} />
      <circle cx="42" cy="96" r="7" fill={GEAR} />
      <Head x={196} y={58} />
      <Bone x1={196} y1={70} x2={196} y2={128} />
      <Bone x1={196} y1={128} x2={176} y2={186} />
      <Bone x1={196} y1={128} x2={216} y2={186} />
      <Bone x1={196} y1={88} x2={168} y2={100} x2b={214} y2b={96} />
      <Bone x1={168} y1={100} x2={142} y2={100} x1b={214} y1b={96} x2b={248} y2b={96} />
      <Bone x1={142} y1={100} x2={42} y2={96} x1b={248} y1b={96} stroke={GEAR} w={3} />
      <Dot x={142} y={100} xb={248} yb={96} />
      <Arrow d="M156 72 H236" markerId={markerId} />
      <Label x={168} y={36} text="pres frem · hofte stille" />
    </g>
  );
}

function Goblet({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="198" y="126" width="112" height="12" rx="3" fill={MACHINE} />
      <rect x="210" y="138" width="10" height="48" fill={MACHINE} />
      <rect x="286" y="138" width="10" height="48" fill={MACHINE} />
      <Head x={124} y={40} xb={172} yb={68} />
      <Bone x1={126} y1={52} x2={130} y2={108} x1b={174} y1b={80} x2b={198} y2b={118} />
      <Bone x1={128} y1={70} x2={110} y2={92} x1b={180} y1b={96} x2b={164} y2b={90} />
      <Bone x1={128} y1={70} x2={146} y2={92} x1b={180} y1b={96} x2b={196} y2b={90} />
      <GearRect x={114} y={86} w={24} h={14} xb={168} yb={84} />
      <Bone x1={130} y1={108} x2={122} y2={146} x1b={198} y1b={118} x2b={236} y2b={132} />
      <Bone x1={122} y1={146} x2={118} y2={186} x1b={236} y1b={132} x2b={228} y2b={186} />
      <Bone x1={118} y1={186} x2={100} y2={186} x1b={228} y1b={186} x2b={210} y2b={186} />
      <Bone x1={118} y1={186} x2={136} y2={186} x1b={228} y1b={186} x2b={246} y2b={186} />
      <Arrow d="M84 70 V126" markerId={markerId} />
      <Label x={28} y={36} text="sæt dig til bænk" />
      <Label x={248} y={168} text="knæ følger tæer" />
    </g>
  );
}

function HipThrust({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="42" y="128" width="92" height="12" rx="4" fill={MACHINE} />
      <rect x="54" y="140" width="12" height="46" fill={MACHINE} />
      <rect x="108" y="140" width="12" height="46" fill={MACHINE} />
      <Head x={68} y={112} />
      <Bone x1={80} y1={120} x2={118} y2={128} />
      <Bone x1={118} y1={128} x2={176} y2={156} x2b={188} y2b={118} />
      <Bone x1={176} y1={156} x2={214} y2={168} x1b={188} y1b={118} x2b={214} y2b={148} />
      <Bone x1={214} y1={168} x2={214} y2={186} x1b={214} y1b={148} />
      <Bone x1={214} y1={186} x2={236} y2={186} x1b={214} y1b={186} />
      <GearRect x={158} y={146} w={36} h={12} yb={108} />
      <Arrow d="M196 112 V62" markerId={markerId} />
      <Label x={206} y={54} text="pres hofte op" />
      <Label x={42} y={36} text="skuldre på bænk" />
    </g>
  );
}

function BackExt({ markerId }: { markerId: string }) {
  return (
    <g>
      <path d="M68 178 L184 94" stroke={MACHINE} strokeWidth="14" strokeLinecap="round" />
      <rect x="176" y="86" width="48" height="14" rx="4" fill={MACHINE} />
      <Bone x1={200} y1={100} x2={252} y2={152} />
      <Bone x1={252} y1={152} x2={252} y2={186} />
      <Bone x1={252} y1={186} x2={274} y2={186} />
      <Head x={102} y={152} xb={128} yb={36} />
      <Bone x1={114} y1={146} x2={188} y2={100} x1b={140} y1b={48} x2b={188} y2b={100} />
      <Bone x1={128} y1={136} x2={108} y2={158} x1b={152} y1b={60} x2b={134} y2b={78} />
      <Arrow d="M88 146 V86" markerId={markerId} />
      <Label x={214} y={36} text="løft til lige linje" />
      <Label x={214} y={54} text="stop før overstræk" />
    </g>
  );
}

function CalfRaise({ markerId }: { markerId: string }) {
  return (
    <g>
      <rect x="108" y="176" width="120" height="12" rx="3" fill={GEAR} />
      <Head x={156} y={46} xb={162} yb={28} />
      <Bone x1={158} y1={58} x2={164} y2={112} x1b={164} y1b={40} x2b={170} y2b={94} />
      <Bone x1={162} y1={76} x2={142} y2={104} x1b={168} y1b={58} x2b={148} y2b={86} />
      <Bone x1={164} y1={112} x2={158} y2={150} x1b={170} y1b={94} x2b={168} y2b={128} />
      <Bone x1={158} y1={150} x2={150} y2={176} x1b={168} y1b={128} x2b={146} y2b={158} />
      <Bone x1={150} y1={176} x2={196} y2={176} x1b={146} y1b={158} x2b={196} y2b={176} />
      <Dot x={150} y={176} xb={146} yb={158} r={5} />
      <Arrow d="M236 168 V112" markerId={markerId} />
      <Label x={224} y={102} text="løft hæl" />
    </g>
  );
}

function DeadBug({ markerId }: { markerId: string }) {
  return (
    <g>
      <Head x={70} y={118} />
      <Bone x1={82} y1={124} x2={196} y2={124} />
      <Bone x1={118} y1={124} x2={118} y2={86} />
      <Bone x1={168} y1={124} x2={168} y2={156} />
      <Bone x1={168} y1={156} x2={188} y2={156} />
      <Bone x1={142} y1={124} x2={142} y2={88} y2b={62} />
      <Bone x1={196} y1={124} x2={228} y2={124} x2b={268} y2b={124} />
      <Bone x1={228} y1={124} x2={228} y2={150} x1b={268} y1b={124} x2b={286} y2b={150} />
      <path d="M96 132 H188" stroke={AMBER} strokeWidth="2" strokeDasharray="5 5">
        <animate attributeName="opacity" values="0.35;1;0.35" dur={DUR} repeatCount="indefinite" />
      </path>
      <Arrow d="M248 108 H292" markerId={markerId} />
      <Label x={28} y={36} text="lænd i gulvet" />
      <Label x={28} y={54} text="modsat arm og ben" />
    </g>
  );
}
