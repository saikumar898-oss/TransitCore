import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { Alert, Modal } from '../feedback';
import { Button, Textarea } from '../ui';
import {
  adminService,
  type ImportCommitDTO,
  type ImportPreviewDTO,
} from '../../services/adminService';

export interface DataImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: 'users' | 'vehicles';
  onImported: () => void;
}

function parseCsvOrJson(raw: string): Record<string, unknown>[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.records)) return parsed.records;
    throw new Error('JSON must be an array of records.');
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one data row.');
  }

  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim());
    const row: Record<string, unknown> = {};
    headers.forEach((header, idx) => {
      const val = values[idx] ?? '';
      if (
        (header === 'totalSeats' || header === 'studentSeats' || header === 'facultySeats') &&
        val !== '' &&
        !Number.isNaN(Number(val))
      ) {
        row[header] = Number(val);
      } else {
        row[header] = val;
      }
    });
    return row;
  });
}

const SAMPLE_TEMPLATES: Record<'users' | 'vehicles', string> = {
  users:
    'institutionalId,displayName,role,passengerCategory,department,phone,password\n22A51A0501,Ramesh Naidu,student,student,CSE,9848011223,Aitam@2026',
  vehicles:
    'busNumber,registrationNumber,routeId,totalSeats,studentSeats,facultySeats\nBus 08,AP30TE0808,R001,70,60,10',
};

export const DataImportModal: React.FC<DataImportModalProps> = ({
  isOpen,
  onClose,
  entityType,
  onImported,
}) => {
  const [rawInput, setRawInput] = useState('');
  const [parsedRecords, setParsedRecords] = useState<Record<string, unknown>[]>([]);
  const [preview, setPreview] = useState<ImportPreviewDTO | null>(null);
  const [commitResult, setCommitResult] = useState<ImportCommitDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawInput(String(reader.result ?? ''));
      setPreview(null);
      setCommitResult(null);
      setError(null);
    };
    reader.readAsText(file);
  };

  const handlePreview = async () => {
    setError(null);
    setCommitResult(null);
    try {
      const records = parseCsvOrJson(rawInput);
      if (records.length === 0) {
        setError('Provide at least one record to preview.');
        return;
      }
      setBusy(true);
      const res = await adminService.previewImport(entityType, records);
      setParsedRecords(records);
      setPreview(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to preview import.');
    } finally {
      setBusy(false);
    }
  };

  const handleCommit = async () => {
    if (!preview || !preview.canCommit) return;
    setError(null);
    setBusy(true);
    try {
      const res = await adminService.commitImport(entityType, parsedRecords);
      setCommitResult(res);
      onImported();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import commit failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleClose = () => {
    setPreview(null);
    setCommitResult(null);
    setError(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={entityType === 'users' ? 'Import Institutional Users (CSV / JSON)' : 'Import Fleet Vehicles (CSV / JSON)'}
      maxWidth="640px"
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
          <Button variant="secondary" onClick={handleClose} disabled={busy}>
            Close
          </Button>
          <Button variant="outline" onClick={handlePreview} isLoading={busy && !preview}>
            Validate & Preview
          </Button>
          <Button
            variant="primary"
            onClick={handleCommit}
            isLoading={busy && Boolean(preview)}
            disabled={!preview || !preview.canCommit || preview.validCount === 0 || Boolean(commitResult)}
          >
            Commit Import
          </Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--tc-navy)',
              cursor: 'pointer',
            }}
          >
            <Upload size={15} />
            <span>Upload .csv or .json file</span>
            <input type="file" accept=".csv,.json" onChange={handleFileChange} style={{ display: 'none' }} />
          </label>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setRawInput(SAMPLE_TEMPLATES[entityType]);
              setPreview(null);
              setCommitResult(null);
              setError(null);
            }}
          >
            Load Sample Template
          </Button>
        </div>

        <Textarea
          label="CSV or JSON Records"
          rows={6}
          placeholder={SAMPLE_TEMPLATES[entityType]}
          value={rawInput}
          onChange={(e) => {
            setRawInput(e.target.value);
            setPreview(null);
            setCommitResult(null);
          }}
        />

        {error && <Alert variant="danger">{error}</Alert>}

        {preview && (
          <div
            style={{
              border: '1px solid var(--tc-border)',
              borderRadius: 'var(--tc-radius-md)',
              padding: 'var(--space-3)',
              backgroundColor: 'var(--tc-bg)',
            }}
          >
            <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '6px' }}>
              Preview Summary: {preview.validCount} valid / {preview.totalRows} total
            </div>
            {preview.duplicateIds.length > 0 && (
              <div style={{ color: 'var(--tc-danger)', fontSize: '12px', marginBottom: '4px' }}>
                Duplicate IDs: {preview.duplicateIds.join(', ')}
              </div>
            )}
            {preview.errors.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: 'var(--tc-danger)' }}>
                {preview.errors.slice(0, 5).map((e, i) => (
                  <li key={`${e.rowIndex}-${i}`}>
                    Row {e.rowIndex + 1} ({e.identifier}): {e.message}
                  </li>
                ))}
              </ul>
            )}
            {preview.canCommit && preview.errors.length === 0 && (
              <div style={{ color: 'var(--tc-success)', fontSize: '12px' }}>
                All rows passed validation and are ready to commit.
              </div>
            )}
          </div>
        )}

        {commitResult && (
          <Alert variant="success">
            Imported {commitResult.createdCount} record(s) successfully ({commitResult.skippedCount} skipped).
          </Alert>
        )}
      </div>
    </Modal>
  );
};
