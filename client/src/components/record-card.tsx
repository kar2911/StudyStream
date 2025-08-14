import { Record } from "@shared/schema";
import { Edit, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface RecordCardProps {
  record: Record;
  onEdit: (record: Record) => void;
  onDelete: (recordId: string) => void;
}

const categoryColors = {
  work: "bg-blue-100 text-blue-800",
  personal: "bg-green-100 text-green-800",
  meetings: "bg-orange-100 text-orange-800",
  ideas: "bg-purple-100 text-purple-800",
  other: "bg-gray-100 text-gray-800",
};

export function RecordCard({ record, onEdit, onDelete }: RecordCardProps) {
  const categoryColor = categoryColors[record.category as keyof typeof categoryColors] || categoryColors.other;

  const recordId = record._id.toString();
  
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 hover:shadow-md transition-shadow" data-testid={`card-record-${recordId}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-slate-900 mb-1" data-testid={`text-title-${recordId}`}>
            {record.title}
          </h3>
          <p className="text-sm text-slate-500" data-testid={`text-created-${recordId}`}>
            Created {formatDistanceToNow(new Date(record.createdAt), { addSuffix: true })}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onEdit(record)}
            className="p-2 text-slate-400 hover:text-primary hover:bg-primary-50 rounded transition-colors"
            data-testid={`button-edit-${recordId}`}
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => onDelete(recordId)}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
            data-testid={`button-delete-${recordId}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      <p className="text-slate-700 line-clamp-3" data-testid={`text-content-${recordId}`}>
        {record.content}
      </p>
      <div className="flex items-center justify-between mt-4">
        {record.category && (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryColor}`} data-testid={`text-category-${recordId}`}>
            {record.category.charAt(0).toUpperCase() + record.category.slice(1)}
          </span>
        )}
        <span className="text-sm text-slate-500" data-testid={`text-updated-${recordId}`}>
          Updated {formatDistanceToNow(new Date(record.updatedAt), { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}
