import { GraduationCap, Languages, Terminal } from 'lucide-react';
import {
  DIGITAL_SKILLS,
  EDUCATION_ITEMS,
  LANGUAGES,
  SOFT_SKILLS,
} from '../data/riskChronicleData';

export function SkillsEducationSection() {
  return (
    <div className="space-y-6">
      {/* Istruzione e Formazione */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#0d5e57] dark:text-[#47cbbd]">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          <span>Istruzione e Formazione</span>
        </div>
        <div className="divide-y divide-[#b3620f]/18 border-y border-[#b3620f]/25 dark:divide-[#f2ba5c]/16 dark:border-[#f2ba5c]/22">
          {EDUCATION_ITEMS.map((edu) => (
            <div
              key={edu.id}
              className="flex items-start justify-between gap-4 py-3"
            >
              <div>
                <div className="font-mono-num text-[11px] text-[#664b2c] dark:text-[#d7be9a]">
                  {edu.date} · {edu.institution}
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#1e150c] dark:text-[#fbf2e3]">
                  {edu.degree}
                </div>
              </div>
              <div className="font-mono-num shrink-0 text-sm font-bold text-[#0d5e57] dark:text-[#47cbbd]">
                {edu.grade}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Competenze Digitali & Lingue */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#5e462a] dark:text-[#d7be9a]">
            <Terminal className="h-3.5 w-3.5 text-[#b3620f] dark:text-[#f2ba5c]" aria-hidden="true" />
            <span>Competenze Digitali</span>
          </div>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#342414] dark:text-[#eddcc2]">
            {DIGITAL_SKILLS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#b3620f] dark:bg-[#f2ba5c]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#5e462a] dark:text-[#d7be9a]">
            <Languages className="h-3.5 w-3.5 text-[#0d5e57] dark:text-[#47cbbd]" aria-hidden="true" />
            <span>Lingue</span>
          </div>
          <ul className="space-y-2 text-xs text-[#342414] dark:text-[#eddcc2]">
            {LANGUAGES.map((lang) => (
              <li key={lang.name} className="flex items-center justify-between border-b border-[#b3620f]/18 pb-1.5 dark:border-[#f2ba5c]/16">
                <strong className="font-semibold text-[#1e150c] dark:text-[#fbf2e3]">{lang.name}</strong>
                <span className="font-mono-num text-[#0d5e57] dark:text-[#47cbbd]">
                  {lang.level}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Competenze Organizzative e Gestionali */}
      <div>
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5e462a] dark:text-[#d7be9a]">
          Competenze Organizzative, Gestionali e Comunicative
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[#b3620f]/22 pt-2.5 text-xs font-medium text-[#342414] dark:border-[#f2ba5c]/20 dark:text-[#eddcc2]">
          {SOFT_SKILLS.map((skill) => (
            <span key={skill} className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 bg-[#0d5e57] dark:bg-[#47cbbd]" aria-hidden="true" />
              {skill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
