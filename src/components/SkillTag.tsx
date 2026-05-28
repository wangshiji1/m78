interface SkillTagProps {
  skill: string;
  matched?: boolean;
  onRemove?: () => void;
}

export default function SkillTag({ skill, matched = false, onRemove }: SkillTagProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
        matched
          ? 'bg-success-100 text-success-700 border border-success-200'
          : 'bg-primary-50 text-primary-700 border border-primary-100'
      }`}
    >
      {skill}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 hover:text-primary-900 transition-colors"
        >
          ×
        </button>
      )}
    </span>
  );
}
