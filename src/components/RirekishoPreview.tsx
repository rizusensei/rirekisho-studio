import React from 'react';
import type { OutputMode, RirekishoData } from '../types/rirekisho';
import {
  calculateAge,
  deriveJapanTravelSummary,
  formatAdditionalInfo,
  formatFamilyOccupation,
  formatJpDate,
  formatJpYearMonth,
  formatSchoolTypeDisplay,
  formatVision,
  formatWorkLocation,
  getSheetLabels,
} from '../utils/calculations';

interface RirekishoPreviewProps {
  data: RirekishoData;
  outputMode: OutputMode;
}

// 14-column exact proportions summing to 100% (A..N), with M+N = 21% (~157px) matching 3:4 height (~209px) of R3..R10
const COL_WIDTHS = [
  '11.5%', // A
  '11%',   // B
  '7%',    // C
  '7.5%',  // D
  '5.5%',  // E
  '4.5%',  // F
  '7%',    // G
  '5%',    // H
  '3.5%',  // I
  '7.5%',  // J
  '5%',    // K
  '4%',    // L
  '10.5%', // M
  '10.5%', // N
];

const Multiline: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split('\n').map((line, i, arr) => (
      <React.Fragment key={i}>
        {line}
        {i < arr.length - 1 && <br />}
      </React.Fragment>
    ))}
  </>
);

export const RirekishoPreview: React.FC<RirekishoPreviewProps> = ({
  data,
  outputMode,
}) => {
  const L = getSheetLabels(outputMode);
  const age = calculateAge(data.birthDate, data.createdDate);
  const travel = deriveJapanTravelSummary(data);
  const additionalInfo = formatAdditionalInfo(data.medical);

  const eduRows = data.education.length > 0 ? data.education : [];
  const workRows = data.workHistory.length > 0 ? data.workHistory : [];
  const certRows = data.certificates.length > 0 ? data.certificates : [];
  const famRows = data.family.length > 0 ? data.family : [];

  return (
    <div className="rirekisho-sheet w-full bg-white text-[10.5px]">
      <table className="rirekisho-table">
        <colgroup>
          {COL_WIDTHS.map((w, idx) => (
            <col key={idx} style={{ width: w }} />
          ))}
        </colgroup>
        <tbody>
          {/* ROW 1-2: Title, NO, 作成日 */}
          <tr>
            <td
              colSpan={10}
              rowSpan={2}
              className="text-center font-bold tracking-[0.35em] text-[22px] py-2 bg-white"
            >
              {L.title}
            </td>
            <td colSpan={2} className="text-center font-bold bg-white text-[10px]">
              {L.no}
            </td>
            <td colSpan={2} className="text-center font-bold bg-white text-[11px]">
              {data.candidateNo || '—'}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className="text-center font-bold bg-white text-[10px]">
              {L.createdDate}
            </td>
            <td colSpan={2} className="text-center font-semibold bg-white text-[10px]">
              {formatJpDate(data.createdDate) || '—'}
            </td>
          </tr>

          {/* ROW 3: ふりがな + Photo (M3:N10 spans 8 rows: R3..R10, exact 3:4 portrait ratio ~157x209px with zero gap) */}
          <tr className="h-[22px]">
            <td className="rirekisho-label-green text-[9px] !py-0.5 leading-tight">{L.furigana}</td>
            <td colSpan={11} className="text-center font-bold text-[11px] !py-0.5">
              {data.furigana || '—'}
            </td>
            <td
              colSpan={2}
              rowSpan={8}
              className="!p-0 text-center align-middle bg-white h-[1px]"
            >
              <div className="relative w-full h-full min-h-[206px] overflow-hidden bg-white">
                {data.photoDataUrl ? (
                  <img
                    src={data.photoDataUrl}
                    alt={data.fullName || 'Pas Foto'}
                    className="absolute inset-0 block h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center text-[9.5px] font-semibold text-slate-400">
                    <Multiline text={L.photoPlaceholder} />
                  </div>
                )}
              </div>
            </td>
          </tr>

          {/* ROW 4: 氏名 */}
          <tr className="h-[24px]">
            <td className="rirekisho-label-green text-[9px] !py-0.5 leading-tight">
              <Multiline text={L.name} />
            </td>
            <td colSpan={11} className="text-center font-bold text-[12px] tracking-wide !py-0.5">
              {data.fullName || '—'}
            </td>
          </tr>

          {/* ROW 5: DOB, Age, Gender, Dominant Hand */}
          <tr className="h-[28px]">
            <td className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.birthDate} />
            </td>
            <td colSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {formatJpDate(data.birthDate) || '—'}
            </td>
            <td className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.age} />
            </td>
            <td colSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {age !== null ? `${age}歳` : '—'}
            </td>
            <td className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.gender} />
            </td>
            <td colSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {data.gender}
            </td>
            <td className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.dominantHand} />
            </td>
            <td colSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {data.dominantHand}
            </td>
          </tr>

          {/* ROW 6-7: Birthplace, Vision (R/L), Height, Weight */}
          <tr className="h-[19px]">
            <td rowSpan={2} className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.birthPlace} />
            </td>
            <td colSpan={2} rowSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {data.birthPlace || '—'}
            </td>
            <td rowSpan={2} className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.vision} />
            </td>
            <td className="rirekisho-label-green text-[7.5px] !py-0.5 !px-0.5 whitespace-nowrap">
              {L.visionRight}
            </td>
            <td className="text-center font-semibold text-[9px] !py-0.5">
              {formatVision(data.visionRight, data.visionCorrected)}
            </td>
            <td rowSpan={2} className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.height} />
            </td>
            <td rowSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {data.heightCm || '—'}
            </td>
            <td rowSpan={2} className="text-center font-semibold text-[8.5px] !py-0.5">
              cm
            </td>
            <td rowSpan={2} className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.weight} />
            </td>
            <td rowSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {data.weightKg || '—'}
            </td>
            <td rowSpan={2} className="text-center font-semibold text-[8.5px] !py-0.5">
              kg
            </td>
          </tr>
          <tr className="h-[19px]">
            <td className="rirekisho-label-green text-[7.5px] !py-0.5 !px-0.5 whitespace-nowrap">
              {L.visionLeft}
            </td>
            <td className="text-center font-semibold text-[9px] !py-0.5">
              {formatVision(data.visionLeft, data.visionCorrected)}
            </td>
          </tr>

          {/* ROW 8: Marital, Smoking, Drinking, Blood Type */}
          <tr className="h-[28px]">
            <td className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.maritalStatus} />
            </td>
            <td colSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {data.maritalStatus}
            </td>
            <td className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.smoking} />
            </td>
            <td colSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {data.smoking}
            </td>
            <td className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.drinking} />
            </td>
            <td colSpan={2} className="text-center font-semibold text-[9.5px] !py-0.5">
              {data.drinking}
            </td>
            <td className="rirekisho-label-green text-[8px] !py-0.5 !px-0.5 leading-[1.15]">
              <Multiline text={L.bloodType} />
            </td>
            <td className="text-center font-semibold text-[9.5px] !py-0.5">
              {data.bloodType}
            </td>
            <td className="text-center font-semibold text-[8.5px] !py-0.5">
              {data.bloodType === '不明' ? '' : '型'}
            </td>
          </tr>

          {/* ROW 9-10: Address */}
          <tr className="h-[19px]">
            <td rowSpan={2} className="rirekisho-label-green text-[8px] !py-0.5 leading-[1.15]">
              <Multiline text={L.address} />
            </td>
            <td colSpan={11} rowSpan={2} className="text-left px-2 !py-0.5 text-[9.5px] font-medium leading-snug">
              {data.address || '—'}
            </td>
          </tr>
          <tr className="h-[19px]" />

          {/* ROW 11: Hobby */}
          <tr>
            <td className="rirekisho-label-green text-[9px]">
              <Multiline text={L.hobby} />
            </td>
            <td colSpan={13} className="text-left px-2 py-1.5 text-[10px]">
              {data.hobby || '—'}
            </td>
          </tr>

          {/* SECTION 2: Travel History & SSW Remaining Days */}
          <tr>
            <td colSpan={14} className="rirekisho-label-green text-[10px] py-1">
              <Multiline text={L.travelHeader} />
            </td>
          </tr>
          <tr>
            <td className="rirekisho-label-green text-[9px]">
              <Multiline text={L.travelPeriod} />
            </td>
            <td colSpan={5} className="text-center text-[9.5px] font-medium px-1.5">
              {travel.periodDisplay}
            </td>
            <td colSpan={2} className="rirekisho-label-green text-[9px]">
              <Multiline text={L.travelPurpose} />
            </td>
            <td colSpan={6} className="text-center text-[9.5px] font-medium px-1.5">
              {travel.purposeDisplay}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className="rirekisho-label-green text-[9px]">
              <Multiline text={L.sswRemaining} />
            </td>
            <td colSpan={12} className="text-center text-[10px] font-semibold px-2">
              {travel.ssw1RemainingDisplay}
            </td>
          </tr>

          {/* SECTION 3: Education (最終学歴) */}
          <tr>
            <td colSpan={14} className="rirekisho-label-green text-[10px] py-1">
              <Multiline text={L.eduHeader} />
            </td>
          </tr>
          <tr>
            <td className="rirekisho-label-green text-[9px]">
              <Multiline text={L.eduStart} />
            </td>
            <td className="rirekisho-label-green text-[9px]">
              <Multiline text={L.eduEnd} />
            </td>
            <td colSpan={8} className="rirekisho-label-green text-[9px]">
              <Multiline text={L.eduSchool} />
            </td>
            <td colSpan={4} className="rirekisho-label-green text-[9px]">
              <Multiline text={L.eduType} />
            </td>
          </tr>
          {eduRows.length === 0 ? (
            <tr>
              <td colSpan={14} className="text-center text-slate-400 py-2">
                —
              </td>
            </tr>
          ) : (
            eduRows.map((edu) => (
              <tr key={edu.id}>
                <td className="text-center text-[9.5px]">{formatJpYearMonth(edu.startDate)}</td>
                <td className="text-center text-[9.5px]">{formatJpYearMonth(edu.endDate)}</td>
                <td colSpan={8} className="text-left px-2 text-[10px] font-medium">
                  {edu.schoolName}
                </td>
                <td colSpan={4} className="text-center text-[9.5px] font-medium">
                  <Multiline text={formatSchoolTypeDisplay(edu.schoolType, edu.majorJp)} />
                </td>
              </tr>
            ))
          )}

          {/* SECTION 4: Work History (職歴) — Opsi B: 7 Explicit Columns across A..N */}
          <tr>
            <td colSpan={14} className="rirekisho-label-green text-[10px] py-1">
              <Multiline text={L.workHeader} />
            </td>
          </tr>
          <tr>
            <td className="rirekisho-label-green text-[8.5px]">
              <Multiline text={L.workStart} />
            </td>
            <td className="rirekisho-label-green text-[8.5px]">
              <Multiline text={L.workEnd} />
            </td>
            <td colSpan={2} className="rirekisho-label-green text-[8.5px]">
              <Multiline text={L.workCompany} />
            </td>
            <td colSpan={2} className="rirekisho-label-green text-[8.5px]">
              <Multiline text={L.workLocation} />
            </td>
            <td colSpan={2} className="rirekisho-label-green text-[8.5px]">
              <Multiline text={L.workVisa} />
            </td>
            <td colSpan={2} className="rirekisho-label-green text-[8.5px]">
              <Multiline text={L.workJob} />
            </td>
            <td colSpan={4} className="rirekisho-label-green text-[8.5px]">
              <Multiline text={L.workDesc} />
            </td>
          </tr>
          {workRows.length === 0 ? (
            <tr>
              <td colSpan={14} className="text-center text-slate-500 py-2 text-[10px]">
                {L.workEmpty}
              </td>
            </tr>
          ) : (
            workRows.map((w) => (
              <tr key={w.id}>
                <td className="text-center text-[9px]">{formatJpYearMonth(w.startDate)}</td>
                <td className="text-center text-[9px]">
                  {w.isCurrent ? '現在' : formatJpYearMonth(w.endDate)}
                </td>
                <td colSpan={2} className="text-left px-1.5 text-[9.5px] font-medium">
                  {w.companyName}
                </td>
                <td colSpan={2} className="text-center text-[9px] font-semibold">
                  {formatWorkLocation(w)}
                </td>
                <td colSpan={2} className="text-center text-[9px] font-semibold">
                  {w.visaOrStatus || '—'}
                </td>
                <td colSpan={2} className="text-center text-[9px]">
                  {w.jobTitleJp}
                </td>
                <td colSpan={4} className="text-left px-1.5 text-[9px]">
                  {w.jobDescriptionJp}
                </td>
              </tr>
            ))
          )}

          {/* SECTION 5: Certificates (資格・免許) */}
          <tr>
            <td colSpan={14} className="rirekisho-label-green text-[10px] py-1">
              <Multiline text={L.certHeader} />
            </td>
          </tr>
          <tr>
            <td colSpan={2} className="rirekisho-label-green text-[9px]">
              <Multiline text={L.certDate} />
            </td>
            <td colSpan={7} className="rirekisho-label-green text-[9px]">
              <Multiline text={L.certName} />
            </td>
            <td colSpan={5} className="rirekisho-label-green text-[9px]">
              <Multiline text={L.certCode} />
            </td>
          </tr>
          {certRows.length === 0 ? (
            <tr>
              <td colSpan={14} className="text-center text-slate-500 py-2 text-[10px]">
                {L.certEmpty}
              </td>
            </tr>
          ) : (
            certRows.map((c) => (
              <tr key={c.id}>
                <td colSpan={2} className="text-center text-[9.5px]">
                  {formatJpDate(c.acquiredDate)}
                </td>
                <td colSpan={7} className="text-left px-2 text-[9.5px] font-medium">
                  {c.certNameJp}
                </td>
                <td colSpan={5} className="text-center text-[9.5px] font-semibold">
                  {c.shortCode}
                </td>
              </tr>
            ))
          )}

          {/* SECTION 6: Family (家族構成) */}
          <tr>
            <td colSpan={14} className="rirekisho-label-green text-[10px] py-1">
              <Multiline text={L.familyHeader} />
            </td>
          </tr>
          <tr>
            <td className="rirekisho-label-green text-[9px]">
              <Multiline text={L.familyNo} />
            </td>
            <td className="rirekisho-label-green text-[9px]">
              <Multiline text={L.familyRelation} />
            </td>
            <td colSpan={4} className="rirekisho-label-green text-[9px]">
              <Multiline text={L.familyName} />
            </td>
            <td className="rirekisho-label-green text-[9px]">
              <Multiline text={L.familyAge} />
            </td>
            <td colSpan={7} className="rirekisho-label-green text-[9px]">
              <Multiline text={L.familyJob} />
            </td>
          </tr>
          {famRows.length === 0 ? (
            <tr>
              <td colSpan={14} className="text-center text-slate-400 py-2">
                —
              </td>
            </tr>
          ) : (
            famRows.map((fam, idx) => (
              <tr key={fam.id}>
                <td className="text-center text-[9.5px]">{idx + 1}</td>
                <td className="text-center text-[9.5px] font-medium">{fam.relation}</td>
                <td colSpan={4} className="text-left px-2 text-[9.5px] font-medium">
                  {fam.name}
                </td>
                <td className="text-center text-[9.5px]">
                  {fam.age ? `${fam.age}歳` : '—'}
                </td>
                <td colSpan={7} className="text-left px-2 text-[9.5px]">
                  {formatFamilyOccupation(fam)}
                </td>
              </tr>
            ))
          )}

          {/* SECTION 7: Goal in Japan (日本での目標) */}
          <tr>
            <td colSpan={14} className="rirekisho-label-green text-[10px] py-1">
              <Multiline text={L.goalHeader} />
            </td>
          </tr>
          <tr>
            <td colSpan={14} className="text-left px-2.5 py-2 text-[10px] leading-relaxed min-h-[48px]">
              {data.goalInJapanJp ? (
                <Multiline text={data.goalInJapanJp} />
              ) : (
                <span className="text-slate-400">—</span>
              )}
            </td>
          </tr>

          {/* SECTION 8: Staff Comment (コメント) */}
          <tr>
            <td colSpan={14} className="text-left px-2.5 py-2 text-[9.5px] bg-white align-top">
              <div className="font-bold text-slate-700">{L.commentHeader}</div>
              {data.staffComment ? (
                <div className="mt-1 text-slate-900">
                  <Multiline text={data.staffComment} />
                </div>
              ) : (
                <div className="h-5" />
              )}
            </td>
          </tr>

          {/* SECTION 9: Additional Info (追加情報 — Soft Blue #D9E2F3 matching sheet) */}
          <tr>
            <td colSpan={2} className="rirekisho-label-blue text-[9px] py-1.5">
              <Multiline text={L.additionalHeader} />
            </td>
            <td colSpan={12} className="text-left px-2.5 py-1.5 text-[10px] font-medium">
              {additionalInfo}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
