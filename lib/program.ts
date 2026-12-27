export type ExerciseKind = "weighted" | "bodyweight" | "timed";

export type Exercise = {
  id: string;
  name: string;
  sets: number;
  repsMin?: number;
  repsMax?: number;
  secondsMin?: number;
  secondsMax?: number;
  perSide?: boolean;
  kind: ExerciseKind;
  note?: string;
};

export type Block = {
  id: string;
  title: string;
  detail: string;
  minutes?: number;
  selectableCardio?: boolean;
};

export type DayPlan = {
  id: 1 | 2 | 3 | 4;
  title: string;
  focus: string;
  optional: boolean;
  optionalLabel?: string;
  duration: string;
  warmup: Block;
  exercises: Exercise[];
  intervals?: Block;
  cardio?: Block;
  stretch?: Block;
};

export const PROGRAM: DayPlan[] = [
  {
    id: 1,
    title: "Dag 1",
    focus: "Full-body (holdning & knævenlig bagside)",
    optional: false,
    duration: "ca. 60 min",
    warmup: {
      id: "warmup",
      title: "Opvarmning",
      detail: "Crosstrainer eller cykel (5–10 min)",
      minutes: 8,
      selectableCardio: true,
    },
    exercises: [
      {
        id: "d1-benpres",
        name: "Benpres",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Technogym siddende benpres. Fødderne højt på pladen – skåner knæene",
      },
      {
        id: "d1-baenkpres",
        name: "Bænkpres med håndvægte",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Justerbar Technogym-bænk",
      },
      {
        id: "d1-lat-pulldown",
        name: "Lat pulldown",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Technogym kabeltårn. Træk skulderbladene godt ned og sammen",
      },
      {
        id: "d1-leg-curl",
        name: "Siddende leg curl",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Technogym siddende leg curl",
      },
      {
        id: "d1-face-pulls",
        name: "Face pulls i kabel",
        sets: 3,
        repsMin: 12,
        repsMax: 15,
        kind: "weighted",
        note: "Technogym kabeltårn. Guld for ret ryg og åbne skuldre",
      },
      {
        id: "d1-planke",
        name: "Planke",
        sets: 3,
        secondsMin: 30,
        secondsMax: 45,
        kind: "timed",
        note: "Spænd i både mave og balder",
      },
    ],
    cardio: {
      id: "cardio",
      title: "Afslutning",
      detail: "Gang på løbebånd med hældning (20 min, 3,5–4,5 km/t, 8–12%)",
      minutes: 20,
      selectableCardio: true,
    },
  },
  {
    id: 2,
    title: "Dag 2",
    focus: "Kondition & mobilitet",
    optional: true,
    optionalLabel: "Valgfri ved 3 træninger/uge",
    duration: "ca. 60 min",
    warmup: {
      id: "warmup",
      title: "Opvarmning",
      detail: "Let cykling eller crosstrainer (5 min)",
      minutes: 5,
      selectableCardio: true,
    },
    exercises: [],
    intervals: {
      id: "intervals",
      title: "Intervaller",
      detail:
        "Technogym motionscykel, Concept2-romaskine eller StairMaster. 1 min hård / 2 min let, 8–10 runder + 5 min nedkøling (30–35 min)",
      minutes: 32,
      selectableCardio: true,
    },
    stretch: {
      id: "stretch",
      title: "Udstrækning",
      detail: "Brystmuskler, hoftebøjere, baglår og lægge (10 min)",
    },
  },
  {
    id: 3,
    title: "Dag 3",
    focus: "Overkrop (fokus på ret ryg)",
    optional: false,
    duration: "ca. 60 min",
    warmup: {
      id: "warmup",
      title: "Opvarmning",
      detail: "Crosstrainer (5–10 min)",
      minutes: 8,
      selectableCardio: true,
    },
    exercises: [
      {
        id: "d3-roning",
        name: "Roning",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Kabelroning (lav trisse) eller håndvægtsroning med brystet støttet på skråbænk",
      },
      {
        id: "d3-skulderpres",
        name: "Skulderpres med håndvægte",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Siddende med rygstøtte på justerbar Technogym-bænk",
      },
      {
        id: "d3-bagskulder",
        name: "Cable reverse flyes (bagskuldre)",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Technogym kabeltårn: trisser i skulderhøjde, krydset greb (evt. direkte i kuglen/stroppen), låst let bøj i albuerne, før albuerne ud/bagud, 1 sek pause yderst",
      },
      {
        id: "d3-triceps",
        name: "Triceps pushdown",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Technogym kabeltårn",
      },
      {
        id: "d3-biceps",
        name: "Biceps curls med håndvægte",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
      },
      {
        id: "d3-pallof",
        name: "Pallof press i kabel",
        sets: 3,
        repsMin: 10,
        repsMax: 12,
        perSide: true,
        kind: "weighted",
        note: "Technogym kabeltårn. Stabil core til ret ryg",
      },
    ],
    cardio: {
      id: "cardio",
      title: "Afslutning",
      detail: "Indendørs cykling i jævnt moderat tempo / Zone 2 (20 min)",
      minutes: 20,
      selectableCardio: true,
    },
  },
  {
    id: 4,
    title: "Dag 4",
    focus: "Underkrop & bagside (knævenlig)",
    optional: false,
    duration: "ca. 60 min",
    warmup: {
      id: "warmup",
      title: "Opvarmning",
      detail: "Cykel eller let gang (5–10 min)",
      minutes: 8,
      selectableCardio: true,
    },
    exercises: [
      {
        id: "d4-goblet",
        name: "Goblet squat til bænk",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Justerbar Technogym-bænk. Sæt dig kontrolleret ned – skåner knæene",
      },
      {
        id: "d4-hip-thrust",
        name: "Hip thrust eller tunge glute bridges",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "Justerbar Technogym-bænk",
      },
      {
        id: "d4-back-ext",
        name: "45° rygstræk / back extensions",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "bodyweight",
        note: "Technogym 45°-rygstrækbænk. Technogym lændemaskine er et godt alternativ, hvis lænden føles træt",
      },
      {
        id: "d4-calf",
        name: "Stående calf raises",
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        kind: "weighted",
        note: "På kanten af Reebok-steppen eller direkte i Technogym benpres-maskinen",
      },
      {
        id: "d4-dead-bug",
        name: "Dead bug",
        sets: 3,
        repsMin: 10,
        repsMax: 10,
        perSide: true,
        kind: "bodyweight",
      },
    ],
    cardio: {
      id: "cardio",
      title: "Afslutning",
      detail: "Crosstrainer eller løbebåndsgang (20 min)",
      minutes: 20,
      selectableCardio: true,
    },
  },
];

export function getDay(dayId: number): DayPlan | undefined {
  return PROGRAM.find((day) => day.id === dayId);
}

export function allExercises(): Exercise[] {
  return PROGRAM.flatMap((day) => day.exercises);
}
