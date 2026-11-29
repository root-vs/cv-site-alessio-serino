import { GraduationCap, Languages, Terminal } from 'lucide-react';
import {
  DIGITAL_SKILLS,
  EDUCATION_ITEMS,
  LANGUAGES,
  SOFT_SKILLS,
} from '../data/riskChronicleData';

export function SkillsEducationSection() {
  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Education & Degrees */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#0369a1] dark:text-[#38bdf8]">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          <span>Academic Credentials</span>
        </div>
        <div className="divide-y divide-slate-900/14 border-y border-slate-900/18 dark:divide-slate-200/14 dark:border-slate-200/20">
          {EDUCATION_ITEMS.map((edu) => (
            <div
              key={edu.id}
              className="flex items-start justify-between gap-4 py-3"
            >
              <div>
                <div className="font-mono-num text-[11px] text-[#334155] dark:text-[#cbd5e1]">
                  {edu.date} · {edu.institution}
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#0f172a] dark:text-[#ffffff]">
                  {edu.degree}
                </div>
              </div>
              <div className="font-mono-num shrink-0 text-sm font-bold text-[#b45309] dark:text-[#f5c451]">
                {edu.grade}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Digital Skills & Languages */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#334155] dark:text-[#cbd5e1]">
            <Terminal className="h-3.5 w-3.5 text-[#b45309] dark:text-[#f5c451]" aria-hidden="true" />
            <span>Digital Skills</span>
          </div>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#0f172a] dark:text-[#f1f5f9]">
            {DIGITAL_SKILLS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b45309] dark:bg-[#f5c451]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#334155] dark:text-[#cbd5e1]">
            <Languages className="h-3.5 w-3.5 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true" />
            <span>Languages</span>
          </div>
          <ul className="space-y-2 text-xs text-[#0f172a] dark:text-[#f1f5f9]">
            {LANGUAGES.map((lang) => (
              <li
                key={lang.name}
                className="flex items-center justify-between border-b border-slate-900/14 pb-1.5 dark:border-slate-200/14"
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
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#334155] dark:text-[#cbd5e1]">
          Organizational, Leadership &amp; Communication Skills
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-slate-900/16 pt-2.5 text-xs font-medium text-[#0f172a] dark:border-slate-200/18 dark:text-[#f1f5f9]">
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
