export interface Citation {
  authors: string;
  journal: string;
  year: number;
}

export interface CriteriaOption {
  label: string;
  value: string;
}

export interface CriteriaStep {
  id: string;
  question: string;
  options: CriteriaOption[];
  conditionalOn?: { stepId: string; value: string | string[] };
}

export interface RecommendationPath {
  conditions: Record<string, string | string[]>;
  recommendation: string;
}

export interface GuidelineOrgan {
  id: string;
  name: string;
  citation: Citation;
  steps: CriteriaStep[];
  recommendations: RecommendationPath[];
}

export const guidelines: GuidelineOrgan[] = [
  // ──────────────────────────────────────────────
  // 1. ADRENAL
  // ──────────────────────────────────────────────
  {
    id: 'adrenal',
    name: 'Adrenal',
    citation: { authors: 'Mayo-Smith et al.', journal: 'JACR', year: 2017 },
    steps: [
      {
        id: 'size',
        question: 'What is the size of the adrenal nodule?',
        options: [
          { label: '≤1 cm', value: 'leq1' },
          { label: '1–4 cm', value: '1to4' },
          { label: '>4 cm', value: 'gt4' },
        ],
      },
      {
        id: 'density',
        question: 'What is the unenhanced CT density?',
        options: [
          { label: '≤10 HU (lipid-rich adenoma)', value: 'leq10' },
          { label: '>10 HU (indeterminate)', value: 'gt10' },
          { label: 'Macroscopic fat (<−30 HU)', value: 'macrofat' },
          { label: 'Not assessed / no unenhanced images', value: 'unknown' },
        ],
        conditionalOn: { stepId: 'size', value: '1to4' },
      },
      {
        id: 'prior',
        question: 'Is there prior imaging for comparison?',
        options: [
          { label: 'Stable >1 year', value: 'stable' },
          { label: 'No prior imaging', value: 'noprior' },
          { label: 'New or growing', value: 'growing' },
        ],
        conditionalOn: { stepId: 'density', value: ['gt10', 'unknown'] },
      },
    ],
    recommendations: [
      // ≤1 cm — benign, no follow-up
      {
        conditions: { size: 'leq1' },
        recommendation: 'no further workup is needed. Adrenal nodules ≤1 cm are almost always benign.',
      },
      // 1–4 cm, ≤10 HU — lipid-rich adenoma
      {
        conditions: { size: '1to4', density: 'leq10' },
        recommendation: 'no further workup is needed. This is consistent with a lipid-rich adenoma.',
      },
      // 1–4 cm, macroscopic fat — myelolipoma
      {
        conditions: { size: '1to4', density: 'macrofat' },
        recommendation: 'no further workup is needed. Macroscopic fat is diagnostic of a myelolipoma.',
      },
      // 1–4 cm, >10 HU, stable >1 yr
      {
        conditions: { size: '1to4', density: ['gt10', 'unknown'], prior: 'stable' },
        recommendation: 'no further workup is needed. The nodule is stable over more than 1 year.',
      },
      // 1–4 cm, >10 HU, no prior
      {
        conditions: { size: '1to4', density: ['gt10', 'unknown'], prior: 'noprior' },
        recommendation: 'dedicated adrenal protocol CT or chemical-shift MRI is recommended for further characterization.',
      },
      // 1–4 cm, >10 HU, growing
      {
        conditions: { size: '1to4', density: ['gt10', 'unknown'], prior: 'growing' },
        recommendation: 'dedicated adrenal protocol CT or chemical-shift MRI is recommended. If indeterminate, consider PET/CT or biopsy. Endocrine referral for biochemical evaluation.',
      },
      // >4 cm
      {
        conditions: { size: 'gt4' },
        recommendation: 'surgical consultation and endocrine referral are recommended given the size >4 cm, which raises concern for adrenocortical carcinoma.',
      },
    ],
  },

  // ──────────────────────────────────────────────
  // 2. KIDNEY
  // ──────────────────────────────────────────────
  {
    id: 'kidney',
    name: 'Kidney',
    citation: { authors: 'Herts et al.', journal: 'JACR', year: 2017 },
    steps: [
      {
        id: 'lesionType',
        question: 'What is the lesion type?',
        options: [
          { label: 'Simple cyst', value: 'simpleCyst' },
          { label: 'Complex cystic', value: 'complexCyst' },
          { label: 'Solid mass', value: 'solid' },
          { label: 'Too small to characterize (<1 cm)', value: 'tooSmall' },
        ],
      },
      {
        id: 'bosniak',
        question: 'What is the Bosniak classification?',
        options: [
          { label: 'Bosniak I (simple cyst)', value: 'I' },
          { label: 'Bosniak II (minimally complex)', value: 'II' },
          { label: 'Bosniak IIF (mildly complex, requires follow-up)', value: 'IIF' },
          { label: 'Bosniak III (indeterminate)', value: 'III' },
          { label: 'Bosniak IV (clearly malignant features)', value: 'IV' },
        ],
        conditionalOn: { stepId: 'lesionType', value: 'complexCyst' },
      },
      {
        id: 'solidType',
        question: 'What are the solid mass characteristics?',
        options: [
          { label: 'Contains macroscopic fat (likely AML)', value: 'fat' },
          { label: 'Homogeneously hyperattenuating (≥70 HU, non-enhancing)', value: 'hyperattenuating' },
          { label: 'Enhancing solid mass', value: 'enhancing' },
          { label: 'Low-attenuation, homogeneous (likely cyst)', value: 'lowAtten' },
        ],
        conditionalOn: { stepId: 'lesionType', value: 'solid' },
      },
      {
        id: 'solidSize',
        question: 'What is the size of the enhancing solid mass?',
        options: [
          { label: '≤1 cm', value: 'leq1' },
          { label: '1–3 cm', value: '1to3' },
          { label: '>3 cm', value: 'gt3' },
        ],
        conditionalOn: { stepId: 'solidType', value: 'enhancing' },
      },
    ],
    recommendations: [
      { conditions: { lesionType: 'simpleCyst' }, recommendation: 'no further workup is needed. Simple renal cysts are benign.' },
      { conditions: { lesionType: 'tooSmall' }, recommendation: 'this lesion is too small to characterize. In the absence of a known malignancy, no follow-up is recommended. If there is a history of renal cell carcinoma or other malignancy, follow-up ultrasound or MRI may be considered.' },
      { conditions: { lesionType: 'complexCyst', bosniak: 'I' }, recommendation: 'no further workup is needed. Bosniak I cysts are benign.' },
      { conditions: { lesionType: 'complexCyst', bosniak: 'II' }, recommendation: 'no further workup is needed. Bosniak II cysts are benign.' },
      { conditions: { lesionType: 'complexCyst', bosniak: 'IIF' }, recommendation: 'follow-up imaging is recommended. Bosniak IIF cysts have a small but real risk of malignancy (~5%). Follow-up CT or MRI at 6 months, then annually for 5 years.' },
      { conditions: { lesionType: 'complexCyst', bosniak: 'III' }, recommendation: 'surgical consultation or active surveillance is recommended. Bosniak III cysts are indeterminate with an approximate 50% malignancy rate. Partial nephrectomy or close imaging follow-up should be considered.' },
      { conditions: { lesionType: 'complexCyst', bosniak: 'IV' }, recommendation: 'surgical referral is recommended. Bosniak IV cysts have a high likelihood of malignancy (~90%) and typically require surgical excision.' },
      { conditions: { lesionType: 'solid', solidType: 'fat' }, recommendation: 'the presence of macroscopic fat is consistent with an angiomyolipoma (AML). If <4 cm, no follow-up is needed. If ≥4 cm, consider urology referral for surveillance or prophylactic treatment given the risk of hemorrhage.' },
      { conditions: { lesionType: 'solid', solidType: 'hyperattenuating' }, recommendation: 'this is likely a hemorrhagic or proteinaceous cyst. If homogeneous, non-enhancing, and ≥70 HU, no further workup is needed. If enhancement cannot be excluded, consider dedicated renal mass protocol CT or MRI.' },
      { conditions: { lesionType: 'solid', solidType: 'lowAtten' }, recommendation: 'this is likely a simple cyst incompletely characterized on this study. Ultrasound can be performed for confirmation if needed.' },
      { conditions: { lesionType: 'solid', solidType: 'enhancing', solidSize: 'leq1' }, recommendation: 'an enhancing renal mass ≤1 cm is too small to reliably characterize. Follow-up with renal mass protocol CT or MRI in 6–12 months is reasonable.' },
      { conditions: { lesionType: 'solid', solidType: 'enhancing', solidSize: '1to3' }, recommendation: 'an enhancing solid renal mass is suspicious for renal cell carcinoma. Urology referral is recommended for consideration of partial nephrectomy, biopsy, or active surveillance.' },
      { conditions: { lesionType: 'solid', solidType: 'enhancing', solidSize: 'gt3' }, recommendation: 'an enhancing solid renal mass >3 cm is highly suspicious for renal cell carcinoma. Urology referral for surgical planning is recommended.' },
    ],
  },

  // ──────────────────────────────────────────────
  // 3. LIVER
  // ──────────────────────────────────────────────
  {
    id: 'liver',
    name: 'Liver',
    citation: { authors: 'Gore et al.', journal: 'JACR', year: 2017 },
    steps: [
      {
        id: 'risk',
        question: 'What is the patient\'s liver disease risk?',
        options: [
          { label: 'Low risk (no cirrhosis or chronic liver disease)', value: 'low' },
          { label: 'High risk (cirrhosis, chronic hepatitis, or other chronic liver disease)', value: 'high' },
        ],
      },
      {
        id: 'lesionChar',
        question: 'What are the lesion characteristics?',
        options: [
          { label: 'Clearly a simple cyst (water density, no enhancement)', value: 'cyst' },
          { label: 'Clearly a hemangioma (peripheral nodular enhancement, centripetal fill)', value: 'hemangioma' },
          { label: 'Indeterminate', value: 'indeterminate' },
        ],
        conditionalOn: { stepId: 'risk', value: 'low' },
      },
      {
        id: 'lowRiskSize',
        question: 'What is the size of the indeterminate lesion?',
        options: [
          { label: '<0.5 cm', value: 'lt05' },
          { label: '0.5–1.5 cm', value: '05to15' },
          { label: '>1.5 cm', value: 'gt15' },
        ],
        conditionalOn: { stepId: 'lesionChar', value: 'indeterminate' },
      },
    ],
    recommendations: [
      { conditions: { risk: 'high' }, recommendation: 'in a patient with cirrhosis or chronic liver disease, the LI-RADS classification system should be applied. HCC surveillance with multiphase contrast-enhanced CT or MRI is recommended per AASLD guidelines.' },
      { conditions: { risk: 'low', lesionChar: 'cyst' }, recommendation: 'no further workup is needed. This is a benign hepatic cyst.' },
      { conditions: { risk: 'low', lesionChar: 'hemangioma' }, recommendation: 'no further workup is needed. Imaging features are diagnostic of a hepatic hemangioma.' },
      { conditions: { risk: 'low', lesionChar: 'indeterminate', lowRiskSize: 'lt05' }, recommendation: 'no further workup is needed. In a low-risk patient, lesions <0.5 cm are too small to characterize and are very unlikely to be clinically significant.' },
      { conditions: { risk: 'low', lesionChar: 'indeterminate', lowRiskSize: '05to15' }, recommendation: 'follow-up imaging can be considered. In a low-risk patient, lesions 0.5–1.5 cm may be followed with ultrasound, CT, or MRI in 6–12 months to confirm stability. Alternatively, multiphase CT or MRI can be performed for further characterization.' },
      { conditions: { risk: 'low', lesionChar: 'indeterminate', lowRiskSize: 'gt15' }, recommendation: 'further characterization with multiphase contrast-enhanced CT or MRI is recommended. In a low-risk patient, indeterminate lesions >1.5 cm warrant dedicated liver imaging to exclude malignancy.' },
    ],
  },

  // ──────────────────────────────────────────────
  // 4. PANCREATIC CYST
  // ──────────────────────────────────────────────
  {
    id: 'pancreaticCyst',
    name: 'Pancreatic Cyst',
    citation: { authors: 'Megibow et al.', journal: 'JACR', year: 2017 },
    steps: [
      {
        id: 'size',
        question: 'What is the size of the pancreatic cyst?',
        options: [
          { label: '<1.5 cm', value: 'lt15' },
          { label: '1.5–2.5 cm', value: '15to25' },
          { label: '>2.5 cm', value: 'gt25' },
        ],
      },
      {
        id: 'worrisome',
        question: 'Are any worrisome features present?',
        options: [
          { label: 'None', value: 'none' },
          { label: 'Mural nodule', value: 'muralNodule' },
          { label: 'Thick wall or thick septations', value: 'thickWall' },
          { label: 'Main pancreatic duct dilation ≥5 mm', value: 'ductDilation' },
        ],
        conditionalOn: { stepId: 'size', value: ['15to25', 'gt25'] },
      },
    ],
    recommendations: [
      { conditions: { size: 'lt15' }, recommendation: 'for a pancreatic cyst <1.5 cm without worrisome features, follow-up MRI (MRCP) in 2–3 years can be considered if the patient is a good surgical candidate. In elderly or high-risk surgical patients, no follow-up may be appropriate.' },
      { conditions: { size: '15to25', worrisome: 'none' }, recommendation: 'for a pancreatic cyst 1.5–2.5 cm without worrisome features, follow-up MRI (MRCP) in 1 year is recommended, then annually if stable.' },
      { conditions: { size: '15to25', worrisome: ['muralNodule', 'thickWall', 'ductDilation'] }, recommendation: 'for a pancreatic cyst 1.5–2.5 cm with worrisome features, EUS with possible FNA and surgical/gastroenterology consultation are recommended.' },
      { conditions: { size: 'gt25', worrisome: 'none' }, recommendation: 'for a pancreatic cyst >2.5 cm, closer follow-up with MRI (MRCP) in 6 months is recommended. EUS with FNA and surgical/gastroenterology consultation should be considered, particularly in good surgical candidates.' },
      { conditions: { size: 'gt25', worrisome: ['muralNodule', 'thickWall', 'ductDilation'] }, recommendation: 'for a pancreatic cyst >2.5 cm with worrisome features, EUS with FNA and surgical/gastroenterology consultation are strongly recommended.' },
    ],
  },

  // ──────────────────────────────────────────────
  // 5. THYROID
  // ──────────────────────────────────────────────
  {
    id: 'thyroid',
    name: 'Thyroid',
    citation: { authors: 'Hoang et al.', journal: 'JACR', year: 2015 },
    steps: [
      {
        id: 'age',
        question: 'What is the patient\'s age?',
        options: [
          { label: '<35 years', value: 'lt35' },
          { label: '≥35 years', value: 'gte35' },
        ],
      },
      {
        id: 'size',
        question: 'What is the nodule size?',
        options: [
          { label: '<1.0 cm', value: 'lt10' },
          { label: '1.0–1.5 cm', value: '10to15' },
          { label: '>1.5 cm', value: 'gt15' },
        ],
      },
      {
        id: 'suspicious',
        question: 'Are suspicious features present?',
        options: [
          { label: 'No suspicious features', value: 'no' },
          { label: 'Yes (calcifications, lymphadenopathy, extrathyroidal extension, or FDG-avid)', value: 'yes' },
        ],
      },
    ],
    recommendations: [
      // <1.0 cm, no suspicious features
      { conditions: { size: 'lt10', suspicious: 'no' }, recommendation: 'no further workup is recommended. Thyroid nodules <1.0 cm without suspicious features do not require follow-up imaging or biopsy.' },
      // <1.0 cm, suspicious features
      { conditions: { size: 'lt10', suspicious: 'yes' }, recommendation: 'dedicated thyroid ultrasound is recommended for further evaluation given the presence of suspicious features, despite the small size.' },
      // 1.0–1.5 cm, no suspicious features, age ≥35
      { conditions: { size: '10to15', suspicious: 'no', age: 'gte35' }, recommendation: 'dedicated thyroid ultrasound is recommended for further characterization of this 1.0–1.5 cm nodule.' },
      // 1.0–1.5 cm, no suspicious features, age <35
      { conditions: { size: '10to15', suspicious: 'no', age: 'lt35' }, recommendation: 'dedicated thyroid ultrasound is recommended for further characterization of this 1.0–1.5 cm nodule. In patients <35 years, a lower threshold for follow-up is appropriate given the higher relative risk of thyroid malignancy in younger patients.' },
      // 1.0–1.5 cm, suspicious
      { conditions: { size: '10to15', suspicious: 'yes' }, recommendation: 'dedicated thyroid ultrasound with consideration of ultrasound-guided FNA biopsy is recommended given the suspicious features.' },
      // >1.5 cm
      { conditions: { size: 'gt15', suspicious: 'no' }, recommendation: 'dedicated thyroid ultrasound is recommended for characterization. FNA biopsy should be considered for nodules >1.5 cm.' },
      { conditions: { size: 'gt15', suspicious: 'yes' }, recommendation: 'dedicated thyroid ultrasound with ultrasound-guided FNA biopsy is recommended given the size >1.5 cm and suspicious features.' },
    ],
  },

  // ──────────────────────────────────────────────
  // 6. ADNEXAL / OVARIAN
  // ──────────────────────────────────────────────
  {
    id: 'adnexal',
    name: 'Adnexal / Ovarian',
    citation: { authors: 'Khatri et al.', journal: 'JACR', year: 2020 },
    steps: [
      {
        id: 'menopausal',
        question: 'What is the patient\'s menopausal status?',
        options: [
          { label: 'Pre-menopausal', value: 'pre' },
          { label: 'Post-menopausal', value: 'post' },
        ],
      },
      {
        id: 'lesionType',
        question: 'What is the lesion type?',
        options: [
          { label: 'Simple cyst', value: 'simple' },
          { label: 'Hemorrhagic cyst', value: 'hemorrhagic' },
          { label: 'Complex cystic (septations, nodularity, or thick wall)', value: 'complex' },
          { label: 'Solid', value: 'solid' },
        ],
      },
      {
        id: 'simpleSize_pre',
        question: 'What is the size of the simple cyst?',
        options: [
          { label: '≤5 cm', value: 'leq5' },
          { label: '>5 cm', value: 'gt5' },
        ],
        conditionalOn: { stepId: 'lesionType', value: 'simple' },
      },
      {
        id: 'simpleSize_post',
        question: 'What is the size of the simple cyst?',
        options: [
          { label: '≤3 cm', value: 'leq3' },
          { label: '>3 cm', value: 'gt3' },
        ],
        conditionalOn: { stepId: 'lesionType', value: 'simple' },
      },
      {
        id: 'hemSize',
        question: 'What is the size of the hemorrhagic cyst?',
        options: [
          { label: '≤5 cm', value: 'leq5' },
          { label: '>5 cm', value: 'gt5' },
        ],
        conditionalOn: { stepId: 'lesionType', value: 'hemorrhagic' },
      },
    ],
    recommendations: [
      // Pre-menopausal simple cyst
      { conditions: { menopausal: 'pre', lesionType: 'simple', simpleSize_pre: 'leq5' }, recommendation: 'no follow-up is needed. Simple ovarian cysts ≤5 cm in pre-menopausal women are almost always physiologic.' },
      { conditions: { menopausal: 'pre', lesionType: 'simple', simpleSize_pre: 'gt5' }, recommendation: 'follow-up pelvic ultrasound in 6–12 weeks is recommended to assess for resolution of this likely physiologic cyst. If persistent, further evaluation may be warranted.' },
      // Post-menopausal simple cyst
      { conditions: { menopausal: 'post', lesionType: 'simple', simpleSize_post: 'leq3' }, recommendation: 'no follow-up is needed. Simple cysts ≤3 cm in post-menopausal women are benign and do not require surveillance.' },
      { conditions: { menopausal: 'post', lesionType: 'simple', simpleSize_post: 'gt3' }, recommendation: 'follow-up pelvic ultrasound is recommended for a simple cyst >3 cm in a post-menopausal patient.' },
      // Hemorrhagic cyst — pre-menopausal only typically
      { conditions: { menopausal: 'pre', lesionType: 'hemorrhagic', hemSize: 'leq5' }, recommendation: 'follow-up pelvic ultrasound in 6–12 weeks is recommended to confirm resolution. Hemorrhagic cysts ≤5 cm in pre-menopausal women are typically physiologic.' },
      { conditions: { menopausal: 'pre', lesionType: 'hemorrhagic', hemSize: 'gt5' }, recommendation: 'follow-up pelvic ultrasound in 6–12 weeks is recommended. If the lesion does not resolve or decrease in size, further evaluation with MRI or gynecologic referral is warranted.' },
      { conditions: { menopausal: 'post', lesionType: 'hemorrhagic' }, recommendation: 'pelvic ultrasound is recommended for further characterization. Hemorrhagic-appearing cysts in post-menopausal women are less likely to be physiologic and warrant further evaluation.' },
      // Complex
      { conditions: { lesionType: 'complex' }, recommendation: 'pelvic ultrasound is recommended for further characterization. If indeterminate on ultrasound, pelvic MRI or gynecologic referral should be considered.' },
      // Solid
      { conditions: { lesionType: 'solid' }, recommendation: 'pelvic ultrasound is recommended for further characterization. If confirmed solid, pelvic MRI and/or gynecologic referral is recommended to exclude malignancy.' },
    ],
  },

  // ──────────────────────────────────────────────
  // 7. SPLEEN
  // ──────────────────────────────────────────────
  {
    id: 'spleen',
    name: 'Spleen',
    citation: { authors: 'Heller et al.', journal: 'JACR', year: 2013 },
    steps: [
      {
        id: 'size',
        question: 'What is the size of the splenic lesion?',
        options: [
          { label: '<1 cm', value: 'lt1' },
          { label: '≥1 cm', value: 'gte1' },
        ],
      },
      {
        id: 'characteristics',
        question: 'What are the lesion characteristics?',
        options: [
          { label: 'Homogeneous low-density (likely cyst)', value: 'cyst' },
          { label: 'Solid or heterogeneous', value: 'solid' },
          { label: 'Multiple lesions', value: 'multiple' },
        ],
        conditionalOn: { stepId: 'size', value: 'gte1' },
      },
      {
        id: 'malignancy',
        question: 'Does the patient have a history of malignancy?',
        options: [
          { label: 'No known malignancy', value: 'no' },
          { label: 'History of malignancy', value: 'yes' },
        ],
        conditionalOn: { stepId: 'size', value: 'gte1' },
      },
    ],
    recommendations: [
      { conditions: { size: 'lt1' }, recommendation: 'no further workup is needed. Sub-centimeter splenic lesions are almost always benign (cyst or hemangioma) in the absence of known malignancy.' },
      { conditions: { size: 'gte1', characteristics: 'cyst', malignancy: 'no' }, recommendation: 'no further workup is needed. This is consistent with a benign splenic cyst.' },
      { conditions: { size: 'gte1', characteristics: 'cyst', malignancy: 'yes' }, recommendation: 'while this likely represents a benign cyst, follow-up imaging may be considered in the context of a known malignancy to confirm stability.' },
      { conditions: { size: 'gte1', characteristics: 'solid', malignancy: 'no' }, recommendation: 'further characterization with contrast-enhanced CT or MRI is recommended. Differential includes hemangioma, hamartoma, and less commonly lymphoma.' },
      { conditions: { size: 'gte1', characteristics: 'solid', malignancy: 'yes' }, recommendation: 'further characterization with contrast-enhanced CT or MRI is recommended. Metastatic disease should be included in the differential given the history of malignancy.' },
      { conditions: { size: 'gte1', characteristics: 'multiple', malignancy: 'no' }, recommendation: 'further characterization with contrast-enhanced CT or MRI is recommended. Multiple splenic lesions may represent hemangiomas, granulomatous disease, or lymphoma.' },
      { conditions: { size: 'gte1', characteristics: 'multiple', malignancy: 'yes' }, recommendation: 'further characterization with contrast-enhanced CT or MRI is recommended. Metastatic disease should be strongly considered given the history of malignancy and multiple lesions.' },
    ],
  },

  // ──────────────────────────────────────────────
  // 8. GALLBLADDER
  // ──────────────────────────────────────────────
  {
    id: 'gallbladder',
    name: 'Gallbladder',
    citation: { authors: 'Sebastian et al.', journal: 'JACR', year: 2013 },
    steps: [
      {
        id: 'findingType',
        question: 'What is the gallbladder finding?',
        options: [
          { label: 'Polyp', value: 'polyp' },
          { label: 'Wall thickening', value: 'wallThickening' },
          { label: 'Porcelain gallbladder (wall calcification)', value: 'porcelain' },
        ],
      },
      {
        id: 'polypSize',
        question: 'What is the polyp size?',
        options: [
          { label: '<6 mm', value: 'lt6' },
          { label: '6–9 mm', value: '6to9' },
          { label: '≥10 mm', value: 'gte10' },
        ],
        conditionalOn: { stepId: 'findingType', value: 'polyp' },
      },
      {
        id: 'wallType',
        question: 'Is the wall thickening focal or diffuse?',
        options: [
          { label: 'Diffuse (reactive context — hepatitis, CHF, hypoalbuminemia)', value: 'diffuse' },
          { label: 'Focal or asymmetric', value: 'focal' },
        ],
        conditionalOn: { stepId: 'findingType', value: 'wallThickening' },
      },
    ],
    recommendations: [
      { conditions: { findingType: 'polyp', polypSize: 'lt6' }, recommendation: 'no follow-up is needed for gallbladder polyps <6 mm. These are almost always cholesterol polyps.' },
      { conditions: { findingType: 'polyp', polypSize: '6to9' }, recommendation: 'follow-up ultrasound in 6 months is recommended, then annually for up to 5 years, to assess stability. Gallbladder polyps 6–9 mm have a small risk of neoplasia.' },
      { conditions: { findingType: 'polyp', polypSize: 'gte10' }, recommendation: 'cholecystectomy should be considered. Gallbladder polyps ≥10 mm have a significant risk of harboring malignancy.' },
      { conditions: { findingType: 'wallThickening', wallType: 'diffuse' }, recommendation: 'diffuse gallbladder wall thickening is most commonly reactive and secondary to hepatitis, congestive heart failure, or hypoalbuminemia. Clinical correlation is recommended. No further imaging is needed if an underlying cause is identified.' },
      { conditions: { findingType: 'wallThickening', wallType: 'focal' }, recommendation: 'focal or asymmetric gallbladder wall thickening is concerning for gallbladder carcinoma. Further evaluation with contrast-enhanced CT or MRI and surgical consultation is recommended.' },
      { conditions: { findingType: 'porcelain' }, recommendation: 'cholecystectomy should be considered. Porcelain gallbladder (mural calcification) has been historically associated with an increased risk of gallbladder carcinoma, though recent data suggest a lower risk than previously reported. Surgical consultation is recommended.' },
    ],
  },

  // ──────────────────────────────────────────────
  // 9. LYMPH NODES
  // ──────────────────────────────────────────────
  {
    id: 'lymphNodes',
    name: 'Lymph Nodes',
    citation: { authors: 'Berland et al.', journal: 'JACR', year: 2010 },
    steps: [
      {
        id: 'location',
        question: 'Where is the lymph node located?',
        options: [
          { label: 'Retroperitoneal', value: 'retroperitoneal' },
          { label: 'Mesenteric', value: 'mesenteric' },
          { label: 'Pelvic', value: 'pelvic' },
        ],
      },
      {
        id: 'shortAxis',
        question: 'What is the short-axis diameter?',
        options: [
          { label: '≤1 cm', value: 'leq1' },
          { label: '>1 cm', value: 'gt1' },
        ],
      },
      {
        id: 'number',
        question: 'How many enlarged nodes are present?',
        options: [
          { label: 'Solitary', value: 'solitary' },
          { label: 'Multiple enlarged', value: 'multiple' },
        ],
        conditionalOn: { stepId: 'shortAxis', value: 'gt1' },
      },
      {
        id: 'malignancyHx',
        question: 'Does the patient have a known malignancy?',
        options: [
          { label: 'No known malignancy', value: 'no' },
          { label: 'Known malignancy', value: 'yes' },
        ],
        conditionalOn: { stepId: 'shortAxis', value: 'gt1' },
      },
    ],
    recommendations: [
      { conditions: { shortAxis: 'leq1' }, recommendation: 'lymph nodes with a short axis ≤1 cm are within normal size limits. No follow-up is needed in the absence of other concerning findings.' },
      { conditions: { shortAxis: 'gt1', number: 'solitary', malignancyHx: 'no' }, recommendation: 'a solitary mildly enlarged lymph node in a patient without known malignancy may be reactive. Short-term follow-up imaging in 3 months can be considered to confirm stability.' },
      { conditions: { shortAxis: 'gt1', number: 'solitary', malignancyHx: 'yes' }, recommendation: 'in the setting of known malignancy, this enlarged lymph node is suspicious for metastatic disease. Correlation with staging and consideration of PET/CT or biopsy is recommended.' },
      { conditions: { shortAxis: 'gt1', number: 'multiple', malignancyHx: 'no' }, recommendation: 'multiple enlarged lymph nodes in a patient without known malignancy warrant further evaluation. Differential includes lymphoma, sarcoidosis, and infection. Consider hematology/oncology referral and possible biopsy.' },
      { conditions: { shortAxis: 'gt1', number: 'multiple', malignancyHx: 'yes' }, recommendation: 'multiple enlarged lymph nodes in the setting of known malignancy are highly suspicious for metastatic disease or progression. Correlation with staging and oncology is recommended.' },
    ],
  },

  // ──────────────────────────────────────────────
  // 10. VASCULAR
  // ──────────────────────────────────────────────
  {
    id: 'vascular',
    name: 'Vascular',
    citation: { authors: 'Defined in Berland et al.', journal: 'JACR', year: 2010 },
    steps: [
      {
        id: 'vessel',
        question: 'Which vessel is affected?',
        options: [
          { label: 'Abdominal aorta (AAA)', value: 'aorta' },
          { label: 'Iliac artery', value: 'iliac' },
          { label: 'Splenic artery', value: 'splenic' },
          { label: 'Renal artery', value: 'renal' },
        ],
      },
      {
        id: 'aaaSize',
        question: 'What is the maximal aortic diameter?',
        options: [
          { label: '3.0–4.4 cm', value: '3to44' },
          { label: '4.5–5.4 cm', value: '45to54' },
          { label: '≥5.5 cm', value: 'gte55' },
        ],
        conditionalOn: { stepId: 'vessel', value: 'aorta' },
      },
      {
        id: 'iliacSize',
        question: 'What is the maximal iliac artery diameter?',
        options: [
          { label: '1.5–3.0 cm', value: '15to30' },
          { label: '>3.0 cm', value: 'gt30' },
        ],
        conditionalOn: { stepId: 'vessel', value: 'iliac' },
      },
      {
        id: 'splenicSize',
        question: 'What is the splenic artery aneurysm size?',
        options: [
          { label: '<2 cm', value: 'lt2' },
          { label: '≥2 cm', value: 'gte2' },
        ],
        conditionalOn: { stepId: 'vessel', value: 'splenic' },
      },
      {
        id: 'renalSize',
        question: 'What is the renal artery aneurysm size?',
        options: [
          { label: '<2 cm', value: 'lt2' },
          { label: '≥2 cm', value: 'gte2' },
        ],
        conditionalOn: { stepId: 'vessel', value: 'renal' },
      },
    ],
    recommendations: [
      // AAA
      { conditions: { vessel: 'aorta', aaaSize: '3to44' }, recommendation: 'surveillance is recommended for a small abdominal aortic aneurysm (3.0–4.4 cm). Ultrasound follow-up every 12 months. Vascular surgery referral for risk factor management.' },
      { conditions: { vessel: 'aorta', aaaSize: '45to54' }, recommendation: 'surveillance with ultrasound every 6 months is recommended for an abdominal aortic aneurysm measuring 4.5–5.4 cm. Vascular surgery referral is recommended.' },
      { conditions: { vessel: 'aorta', aaaSize: 'gte55' }, recommendation: 'vascular surgery referral is recommended for an abdominal aortic aneurysm ≥5.5 cm given the high risk of rupture. Surgical repair should be considered.' },
      // Iliac
      { conditions: { vessel: 'iliac', iliacSize: '15to30' }, recommendation: 'surveillance with CT or ultrasound is recommended for an iliac artery aneurysm 1.5–3.0 cm. Follow-up annually. Vascular surgery referral may be considered.' },
      { conditions: { vessel: 'iliac', iliacSize: 'gt30' }, recommendation: 'vascular surgery referral is recommended for an iliac artery aneurysm >3.0 cm. Repair should be considered.' },
      // Splenic
      { conditions: { vessel: 'splenic', splenicSize: 'lt2' }, recommendation: 'surveillance with CT or ultrasound in 12 months is recommended for a splenic artery aneurysm <2 cm.' },
      { conditions: { vessel: 'splenic', splenicSize: 'gte2' }, recommendation: 'vascular surgery or interventional radiology referral is recommended for a splenic artery aneurysm ≥2 cm, particularly in women of childbearing age given the risk of rupture during pregnancy.' },
      // Renal
      { conditions: { vessel: 'renal', renalSize: 'lt2' }, recommendation: 'surveillance with CT or ultrasound in 12 months is recommended for a renal artery aneurysm <2 cm.' },
      { conditions: { vessel: 'renal', renalSize: 'gte2' }, recommendation: 'vascular surgery or interventional radiology referral is recommended for a renal artery aneurysm ≥2 cm.' },
    ],
  },
];
