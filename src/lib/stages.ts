// Steps for each stage, with where to confirm them
export interface Stage {
  name: string
  source: { label: string; url: string }
  steps: { id: string; text: string }[]
}

export const STAGES: Stage[] = [
  {
    name: 'F-1',
    source: { label: 'USCIS: OPT for F-1 students', url: 'https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-opt-for-f-1-students' },
    steps: [
      { id: 'f1-dso', text: 'Ask your school’s international office to recommend OPT' },
      { id: 'f1-i765', text: 'File Form I-765 between 90 days before and 60 days after your program ends' },
      { id: 'f1-stem', text: 'Check whether your degree is on the STEM list' },
      { id: 'f1-h1b', text: 'Ask employers whether they sponsor H-1B visas' },
    ],
  },
  {
    name: 'OPT',
    source: { label: 'USCIS: OPT for F-1 students', url: 'https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-opt-for-f-1-students' },
    steps: [
      { id: 'opt-report', text: 'Report your employer and address to your school' },
      { id: 'opt-days', text: 'Keep unemployment under 90 days in total' },
      { id: 'opt-stem', text: 'Apply for the STEM extension before your OPT ends, if you qualify' },
      { id: 'opt-register', text: 'Ask your employer to register you for the H-1B lottery in March' },
    ],
  },
  {
    name: 'STEM OPT',
    source: { label: 'USCIS: STEM OPT extension', url: 'https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-extension-for-stem-students-stem-opt' },
    steps: [
      { id: 'stem-everify', text: 'Confirm your employer uses E-Verify' },
      { id: 'stem-i983', text: 'Keep your Form I-983 training plan up to date' },
      { id: 'stem-report', text: 'Confirm your details with your school every six months' },
      { id: 'stem-days', text: 'Keep unemployment under 150 days in total, including OPT' },
      { id: 'stem-wage', text: 'Check which wage level your salary reaches before H-1B registration' },
    ],
  },
  {
    name: 'H-1B',
    source: { label: 'USCIS: H-1B cap season', url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-cap-season' },
    steps: [
      { id: 'h1b-register', text: 'Employer registers you during the March window' },
      { id: 'h1b-lca', text: 'If selected, employer gets a certified Labor Condition Application' },
      { id: 'h1b-i129', text: 'Employer files Form I-129 within the window on the selection notice' },
      { id: 'h1b-visa', text: 'Get a visa stamp before returning from travel abroad, if you need one' },
    ],
  },
]
