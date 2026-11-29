import { GraduationCap, Languages, Terminal } from 'lucide-react';
import {
  DIGITAL_SKILLS,
  EDUCATION_ITEMS,
  LANGUAGES,
  SOFT_SKILLS,
} from '../data/riskChronicleData';

export function SkillsEducationSection() {
  return (
    <div className="space-y-3.5 sm:space-y-6">
      {/* Education & Degrees */}
      <div>
        <div className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#0369a1] dark:text-[#38bdf8] sm:mb-2 sm:text-[11px]">
          <GraduationCap className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          <span>Academic Credentials</span>
        </div>
        <div className="divide-y divide-slate-900/14 border-y border-slate-900/18 dark:divide-slate-200/14 dark:border-slate-200/20">
          {EDUCATION_ITEMS.map((edu) => (
            <div
              key={edu.id}
              className="flex items-start justify-between gap-2.5 py-2 sm:gap-4 sm:py-3"
            >
              <div className="min-w-0">
                <div className="font-mono-num text-[10px] text-[#334155] dark:text-[#cbd5e1] sm:text-[11px]">
                  {edu.date} · {edu.institution}
                </div>
                <div className="mt-0.5 text-[13px] font-bold text-[#0f172a] dark:text-[#ffffff] sm:text-sm">
                  {edu.degree}
                </div>
              </div>
              <div className="font-mono-num shrink-0 text-[11px] font-bold text-[#b45309] dark:text-[#f5c451] sm:text-sm">
                {edu.grade}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Digital Skills & Languages */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
        <div>
          <div className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#334155] dark:text-[#cbd5e1] sm:mb-2 sm:text-[11px]">
            <Terminal className="h-3.5 w-3.5 text-[#b45309] dark:text-[#f5c451]" aria-hidden="true" />
            <span>Digital Skills</span>
          </div>
          <ul className="space-y-1 text-[11.5px] leading-snug text-[#0f172a] dark:text-[#f1f5f9] sm:space-y-1.5 sm:text-xs sm:leading-relaxed">
            {DIGITAL_SKILLS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b45309] dark:bg-[#f5c451]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#334155] dark:text-[#cbd5e1] sm:mb-2 sm:text-[11px]">
            <Languages className="h-3.5 w-3.5 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true" />
            <span>Languages</span>
          </div>
          <ul className="space-y-1.5 text-[11.5px] text-[#0f172a] dark:text-[#f1f5f9] sm:space-y-2 sm:text-xs">
            {LANGUAGES.map((lang) => (
              <li
                key={lang.name}
                className="flex items-center justify-between border-b border-slate-900/14 pb-1 dark:border-slate-200/14 sm:pb-1.5"
              >
                <strong className="font-semibold text-[#0f172a] dark:text-[#ffffff]">{lang.name}</strong>
                <span className="font-mono-num font-semibold text-[#0369a1] dark:text-[#38bdf8]">
                  {lang.level}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Organizational & Management Skills */}
      <div>
        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#334155] dark:text-[#cbd5e1] sm:mb-2 sm:text-[11px]">
          Organizational, Leadership &amp; Communication Skills
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 border-t border-slate-900/16 pt-2 text-[11.5px] font-medium text-[#0f172a] dark:border-slate-200/18 dark:text-[#f1f5f9] sm:gap-x-4 sm:gap-y-1.5 sm:pt-2.5 sm:text-xs">
          {SOFT_SKILLS.map((skill) => (
            <span key={skill} className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#047857] dark:bg-[#34d399]" aria-hidden="true" />
              {skill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
