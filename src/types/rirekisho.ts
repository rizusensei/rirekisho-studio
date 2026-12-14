export type OutputMode = 'bilingual' | 'japanese';
export type UiLang = 'id' | 'ja';

export type Gender = '男性' | '女性';
export type DominantHand = '右' | '左';
export type MaritalStatus = '未婚' | '既婚';
export type YesNoJp = '有' | '無';
export type BloodType = 'A' | 'B' | 'O' | 'AB' | '不明';

export type SchoolType =
  | '小学校'
  | '中学校'
  | '高校'
  | '専門高校'
  | '短期大学'
  | '大学'
  | '大学院';

export type WorkCountry = 'JP' | 'ID' | 'OTHER';

export interface JapanTripEntry {
  id: string;
  startDate: string; // YYYY-MM or YYYY-MM-DD
  endDate: string;
  purpose: string; // e.g., 留学, 短期滞在, 技能実習, 特定技能1号
  prefecture: string;
}

export interface EducationEntry {
  id: string;
  startDate: string; // YYYY-MM or YYYY-MM-DD
  endDate: string;
  schoolName: string;
  schoolType: SchoolType;
  majorJp: string; // Required for 専門高校 / 短期大学 / 大学 / 大学院
}

export interface WorkHistoryEntry {
  id: string;
  startDate: string; // YYYY-MM or YYYY-MM-DD
  endDate: string;
  isCurrent: boolean;
  companyName: string;
  country: WorkCountry;
  prefecture: string; // Official 47 Todofuken when country === 'JP'
  localLocation: string; // City/Province or Country when ID / OTHER
  visaOrStatus: string; // Standardized visa (JP) or employment status (ID/OTHER)
  jobTitleJp: string; // 仕事
  jobDescriptionJp: string; // 仕事内容
}

export interface CertificateEntry {
  id: string;
  acquiredDate: string; // YYYY-MM-DD or YYYY-MM
  certNameJp: string; // Official Japanese certificate name
  shortCode: string; // Right column standardized code (e.g., JFT Basic A2, SSW PENGOLAHAN MAKANAN)
}

export interface FamilyMemberEntry {
  id: string;
  relation: string; // 父, 母, 夫, 妻, 兄, 姉, 弟, 妹, etc.
  name: string;
  age: string;
  isDeceased: boolean;
  occupationMode: 'standard' | 'overseas_jp' | 'overseas_other';
  occupationJp: string;
  overseasVisa: string;
  overseasField: string;
  overseasLocation: string;
}

export interface MedicalChecklist {
  hasChronicCondition: boolean;
  hasSurgeryHistory: boolean;
  takesRegularMedication: boolean;
  hasAllergy: boolean;
  hasTattoo: boolean;
  detailJp: string;
}

export interface RirekishoData {
  id: string;
  updatedAt: string;
  lpkSource: string;
  targetFieldId: string; // 16 SSW fields or Ginou Jisshuu
  candidateNo: string;
  createdDate: string; // YYYY-MM-DD
  furigana: string;
  fullName: string;
  photoDataUrl: string;
  birthDate: string; // YYYY-MM-DD
  gender: Gender;
  dominantHand: DominantHand;
  birthPlace: string;
  visionRight: string;
  visionLeft: string;
  visionCorrected: boolean;
  heightCm: string;
  weightKg: string;
  maritalStatus: MaritalStatus;
  smoking: YesNoJp;
  drinking: YesNoJp;
  bloodType: BloodType;
  address: string;
  hobby: string;
  autoSyncTravelFromWork: boolean;
  extraJapanTrips: JapanTripEntry[];
  manualSswRemainingOverride: string;
  education: EducationEntry[];
  workHistory: WorkHistoryEntry[];
  certificates: CertificateEntry[];
  family: FamilyMemberEntry[];
  goalInJapanJp: string;
  staffComment: string;
  medical: MedicalChecklist;
}

export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
  id: string;
  severity: ValidationSeverity;
  section:
    | 'profile'
    | 'travel'
    | 'education'
    | 'work'
    | 'certificates'
    | 'family'
    | 'goal'
    | 'additional';
  message: string;
  suggestion?: string;
  autoFixKey?: 'fix_japanese_punctuation' | 'sort_work_history' | 'uppercase_name';
}
