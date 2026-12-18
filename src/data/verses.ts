/**
 * Curated library of meaningful verses (USFM verse IDs as used by API.Bible),
 * tagged by topic for the mood picker. Ranges use "START-END" verse IDs.
 *
 * Topic codes:
 *  a anxious · g grateful · r grieving · h hopeful · l lonely · f forgiveness
 *  s strength · v love · p peace · d guidance · j joy · t faith
 */

export const TOPICS = {
  anxious: { code: "a", label: "Anxious", blurb: "for a restless heart" },
  grateful: { code: "g", label: "Grateful", blurb: "for giving thanks" },
  grieving: { code: "r", label: "Grieving", blurb: "for seasons of loss" },
  hopeful: { code: "h", label: "Hopeful", blurb: "for looking ahead" },
  lonely: { code: "l", label: "Lonely", blurb: "for when you feel alone" },
  forgiveness: { code: "f", label: "Forgiveness", blurb: "for mercy given and received" },
  strength: { code: "s", label: "Strength", blurb: "for weary days" },
  love: { code: "v", label: "Love", blurb: "for the heart of God" },
  peace: { code: "p", label: "Peace", blurb: "for stillness" },
  guidance: { code: "d", label: "Guidance", blurb: "for the road ahead" },
  joy: { code: "j", label: "Joy", blurb: "for celebration" },
  faith: { code: "t", label: "Faith", blurb: "for trusting deeper" },
} as const;

export type Topic = keyof typeof TOPICS;
export const TOPIC_KEYS = Object.keys(TOPICS) as Topic[];

const CODE_TO_TOPIC = Object.fromEntries(
  Object.entries(TOPICS).map(([k, v]) => [v.code, k as Topic]),
) as Record<string, Topic>;

// "VERSE_ID codes"
const RAW = `
GEN.1.1 t
GEN.1.27 v
GEN.1.31 g
GEN.2.18 l
GEN.9.13 h
GEN.12.2 h
GEN.15.6 t
GEN.18.14 t
GEN.28.15 l
GEN.50.20 h
EXO.3.14 t
EXO.14.14 a
EXO.15.2 s
EXO.20.12 d
EXO.33.14 p
EXO.34.6 f
NUM.6.24-NUM.6.26 p
NUM.23.19 t
DEU.6.5 v
DEU.7.9 v
DEU.31.6 s
DEU.31.8 l
DEU.33.27 s
JOS.1.9 s
JOS.24.15 d
JDG.6.12 s
RUT.1.16 v
1SA.2.2 t
1SA.16.7 v
1SA.17.47 s
2SA.22.2-2SA.22.3 s
2SA.22.31 t
1KI.8.56 g
1KI.19.12 p
1CH.16.11 s
1CH.16.34 g
1CH.29.11 g
2CH.7.14 f
2CH.15.7 s
2CH.16.9 s
2CH.20.15 a
NEH.8.10 j
NEH.9.17 f
EST.4.14 d
JOB.1.21 r
JOB.12.10 t
JOB.19.25 h
JOB.42.2 t
PSA.1.1-PSA.1.3 d
PSA.4.8 p
PSA.5.3 h
PSA.5.11 j
PSA.9.9 a
PSA.9.10 t
PSA.16.8 s
PSA.16.11 j
PSA.18.2 s
PSA.18.28 h
PSA.19.1 g
PSA.19.14 d
PSA.23.1-PSA.23.4 p
PSA.23.6 v
PSA.25.4-PSA.25.5 d
PSA.25.16 l
PSA.27.1 a
PSA.27.4 j
PSA.27.10 l
PSA.27.13-PSA.27.14 h
PSA.28.7 s
PSA.29.11 p
PSA.30.5 r
PSA.30.11 j
PSA.31.24 h
PSA.32.1 f
PSA.32.8 d
PSA.33.4 t
PSA.34.4 a
PSA.34.8 j
PSA.34.18 r
PSA.36.5 v
PSA.37.4 j
PSA.37.5 t
PSA.37.7 p
PSA.37.23-PSA.37.24 d
PSA.40.1-PSA.40.2 h
PSA.42.11 h
PSA.46.1 s
PSA.46.10 p
PSA.51.1 f
PSA.51.10 f
PSA.51.12 j
PSA.55.22 a
PSA.56.3 a
PSA.56.8 r
PSA.57.10 v
PSA.62.1-PSA.62.2 p
PSA.62.8 t
PSA.63.3 v
PSA.68.6 l
PSA.73.26 s
PSA.84.11 g
PSA.86.5 f
PSA.86.15 v
PSA.90.12 d
PSA.91.1-PSA.91.2 a
PSA.91.11 a
PSA.94.19 a
PSA.95.1 j
PSA.96.1 j
PSA.100.4-PSA.100.5 g
PSA.103.1-PSA.103.2 g
PSA.103.8 f
PSA.103.11-PSA.103.12 f
PSA.107.1 g
PSA.107.9 g
PSA.111.10 d
PSA.116.1 v
PSA.118.6 a
PSA.118.24 j
PSA.119.105 d
PSA.119.114 h
PSA.121.1-PSA.121.2 s
PSA.121.7-PSA.121.8 p
PSA.126.3 j
PSA.126.5 r
PSA.130.3-PSA.130.4 f
PSA.136.1 g
PSA.139.7 l
PSA.139.13-PSA.139.14 v
PSA.139.23-PSA.139.24 d
PSA.143.8 d
PSA.145.8 f
PSA.145.18 l
PSA.147.3 r
PSA.150.6 j
PRO.3.5-PRO.3.6 d
PRO.3.24 p
PRO.4.23 d
PRO.10.12 v
PRO.12.25 a
PRO.16.3 d
PRO.16.9 d
PRO.17.17 l
PRO.17.22 j
PRO.18.10 s
PRO.18.24 l
PRO.19.21 d
PRO.31.25 s
ECC.3.1 r
ECC.3.4 r
ECC.3.11 h
ECC.4.9-ECC.4.10 l
SNG.2.11-SNG.2.12 h
SNG.8.7 v
ISA.1.18 f
ISA.9.6 p
ISA.12.2 a
ISA.25.8 r
ISA.26.3 p
ISA.30.15 p
ISA.30.21 d
ISA.32.17 p
ISA.35.10 j
ISA.40.8 t
ISA.40.29 s
ISA.40.31 s
ISA.41.10 a
ISA.41.13 a
ISA.43.1 l
ISA.43.2 a
ISA.43.18-ISA.43.19 h
ISA.43.25 f
ISA.44.22 f
ISA.49.15-ISA.49.16 l
ISA.53.5 f
ISA.54.10 v
ISA.55.8-ISA.55.9 t
ISA.55.12 j
ISA.58.11 d
ISA.60.1 h
ISA.61.1 h
ISA.61.3 r
ISA.64.8 t
ISA.66.13 r
JER.17.7-JER.17.8 t
JER.29.11 h
JER.29.13 d
JER.31.3 v
JER.32.17 t
JER.33.3 d
LAM.3.22-LAM.3.23 h
LAM.3.25 h
EZK.36.26 f
DAN.2.20 g
DAN.3.17 t
HOS.6.3 h
HOS.14.4 f
JOL.2.13 f
JOL.2.25 h
AMO.5.24 d
JON.2.2 a
MIC.6.8 d
MIC.7.7 h
MIC.7.18-MIC.7.19 f
NAM.1.7 s
HAB.3.17-HAB.3.18 j
HAB.3.19 s
ZEP.3.17 v
HAG.2.4 s
ZEC.4.6 s
MAL.3.10 g
MAT.5.3-MAT.5.4 r
MAT.5.6 h
MAT.5.9 p
MAT.5.14 d
MAT.5.16 d
MAT.5.44 v
MAT.6.6 l
MAT.6.14 f
MAT.6.26 a
MAT.6.33 d
MAT.6.34 a
MAT.7.7 t
MAT.7.12 v
MAT.11.28-MAT.11.30 a
MAT.17.20 t
MAT.18.20 l
MAT.18.21-MAT.18.22 f
MAT.19.26 t
MAT.22.37-MAT.22.39 v
MAT.28.19-MAT.28.20 l
MRK.5.36 t
MRK.9.23 t
MRK.10.27 h
MRK.11.24 t
MRK.11.25 f
MRK.12.30-MRK.12.31 v
LUK.1.37 t
LUK.1.46-LUK.1.47 j
LUK.2.10-LUK.2.11 j
LUK.6.27-LUK.6.28 v
LUK.6.31 v
LUK.6.37 f
LUK.6.38 g
LUK.12.6-LUK.12.7 l
LUK.12.25 a
LUK.15.7 j
LUK.15.20 f
LUK.17.15-LUK.17.16 g
LUK.23.34 f
JHN.1.5 h
JHN.1.14 v
JHN.3.16 v
JHN.3.17 f
JHN.8.12 d
JHN.8.32 d
JHN.8.36 f
JHN.10.10 j
JHN.10.11 v
JHN.10.27-JHN.10.28 l
JHN.11.25-JHN.11.26 r
JHN.11.35 r
JHN.13.34-JHN.13.35 v
JHN.14.1-JHN.14.3 r
JHN.14.6 d
JHN.14.18 l
JHN.14.27 p
JHN.15.5 s
JHN.15.9 v
JHN.15.11 j
JHN.15.13 v
JHN.15.15 l
JHN.16.22 r
JHN.16.24 j
JHN.16.33 p
JHN.20.29 t
ACT.1.8 s
ACT.2.38 f
ACT.3.19 f
ACT.16.31 t
ACT.17.28 t
ACT.20.35 g
ROM.1.16 t
ROM.3.23-ROM.3.24 f
ROM.5.1 p
ROM.5.3-ROM.5.4 h
ROM.5.5 v
ROM.5.8 v
ROM.6.23 f
ROM.8.1 f
ROM.8.18 r
ROM.8.26 a
ROM.8.28 h
ROM.8.31 s
ROM.8.38-ROM.8.39 v
ROM.10.17 t
ROM.12.2 d
ROM.12.10 v
ROM.12.12 h
ROM.12.15 r
ROM.12.21 v
ROM.15.13 h
1CO.2.9 h
1CO.10.13 s
1CO.13.4-1CO.13.7 v
1CO.13.13 v
1CO.15.55 r
1CO.15.57-1CO.15.58 g
1CO.16.13-1CO.16.14 s
2CO.1.3-2CO.1.4 r
2CO.4.16-2CO.4.18 h
2CO.5.7 t
2CO.5.17 f
2CO.9.7 g
2CO.9.15 g
2CO.12.9 s
GAL.2.20 t
GAL.5.1 f
GAL.5.13 v
GAL.5.22-GAL.5.23 j
GAL.6.2 l
GAL.6.9 s
EPH.1.7 f
EPH.2.8-EPH.2.9 t
EPH.2.10 d
EPH.3.17-EPH.3.19 v
EPH.3.20 h
EPH.4.2 v
EPH.4.26 p
EPH.4.32 f
EPH.5.2 v
EPH.5.20 g
EPH.6.10 s
PHP.1.6 h
PHP.2.3-PHP.2.4 v
PHP.3.13-PHP.3.14 h
PHP.4.4 j
PHP.4.6-PHP.4.7 a
PHP.4.8 p
PHP.4.11 g
PHP.4.13 s
PHP.4.19 a
COL.1.17 t
COL.2.6-COL.2.7 g
COL.3.2 d
COL.3.12 v
COL.3.13 f
COL.3.14 v
COL.3.15 p
COL.3.23 d
1TH.4.13-1TH.4.14 r
1TH.5.11 l
1TH.5.16-1TH.5.18 g
2TH.3.3 s
2TH.3.16 p
1TI.1.15 f
1TI.4.12 d
1TI.6.6 g
1TI.6.12 t
2TI.1.7 a
2TI.3.16-2TI.3.17 d
2TI.4.7 s
TIT.3.5 f
HEB.4.12 d
HEB.4.15-HEB.4.16 f
HEB.6.19 h
HEB.10.23 h
HEB.10.24-HEB.10.25 l
HEB.11.1 t
HEB.11.6 t
HEB.12.1-HEB.12.2 s
HEB.12.11 s
HEB.13.5 l
HEB.13.8 t
JAS.1.2-JAS.1.3 j
JAS.1.5 d
JAS.1.12 s
JAS.1.17 g
JAS.4.8 d
JAS.5.16 f
1PE.1.3 h
1PE.1.8 j
1PE.2.9 v
1PE.3.15 h
1PE.4.8 v
1PE.5.6-1PE.5.7 a
1PE.5.10 s
2PE.1.3 s
2PE.3.9 f
1JN.1.9 f
1JN.3.1 v
1JN.3.18 v
1JN.4.7-1JN.4.8 v
1JN.4.10 f
1JN.4.16 v
1JN.4.18 a
1JN.4.19 v
1JN.5.14 t
3JN.1.2 h
JUD.1.24-JUD.1.25 g
REV.3.20 l
REV.21.4 r
REV.21.5 h
REV.22.13 t
`;

export type CuratedVerse = { id: string; book: string; topics: Topic[] };

export const VERSES: CuratedVerse[] = RAW.trim()
  .split("\n")
  .map((line) => {
    const [id, codes = ""] = line.trim().split(/\s+/);
    return {
      id,
      book: id.split(".")[0],
      topics: codes.split("").map((c) => CODE_TO_TOPIC[c]).filter(Boolean),
    };
  });

export const VERSE_IDS = new Set(VERSES.map((v) => v.id));

export function isPassage(id: string) {
  return id.includes("-");
}
