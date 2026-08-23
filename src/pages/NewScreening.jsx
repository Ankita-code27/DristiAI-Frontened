import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, Camera, ImagePlus, X } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import ErrorMessage from '../components/ErrorMessage';
import WizardSteps from '../components/screening/WizardSteps';
import QualityCheck from '../components/screening/QualityCheck';
import AIProcessing from '../components/screening/AIProcessing';
import { checkImageQuality, runScreening, getPatients } from '../api/client';
import { useScreeningFlow } from '../context/ScreeningFlowContext';
import { useConnectivity } from '../context/ConnectivityContext';

const STEPS = ['Patient', 'Fundus image', 'Image quality', 'AI screening'];

export default function NewScreening() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isDemo = searchParams.get('demo') === '1';
  const fileInputRef = useRef(null);
  const { update } = useScreeningFlow();
  const { isOnline, queueRecord } = useConnectivity();

  const [step, setStep] = useState(0);
  const [patientQuery, setPatientQuery] = useState('');
  const [patientResults, setPatientResults] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [screeningType, setScreeningType] = useState('Routine');
  const [eye, setEye] = useState('Right');

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploadPct, setUploadPct] = useState(null);

  const [qualityResult, setQualityResult] = useState(null);
  const [checkingQuality, setCheckingQuality] = useState(false);

  const [error, setError] = useState(null);

  useEffect(() => {
    if (isDemo) startDemo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Demo mode: auto-fill a sample patient + stock image ----------
  async function startDemo() {
    setError(null);
    const results = await getPatients('Sunita');
    const patient = results[0];
    setSelectedPatient(patient);
    setPatientQuery(patient.name);
    const resp = await fetch('https://picsum.photos/seed/demo-fundus/640/640');
    const blob = await resp.blob();
    const demoFile = new File([blob], 'demo-fundus.jpg', { type: 'image/jpeg' });
    handleFile(demoFile);
    setStep(1);
  }

  // ---------- Step 1: Patient ----------
  async function handlePatientSearch(q) {
    setPatientQuery(q);
    setSelectedPatient(null);
    if (q.trim().length < 2) return setPatientResults([]);
    setPatientResults((await getPatients(q)).slice(0, 5));
  }

  // ---------- Step 2: Fundus image ----------
  function handleFile(f) {
    if (!f) return;
    if (!f.type.startsWith('image/')) return setError('Please upload an image file (JPG or PNG).');
    if (f.size > 10 * 1024 * 1024) return setError('File is too large — please upload an image under 10 MB.');
    setError(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setUploadPct(0);
    const timer = setInterval(() => {
      setUploadPct((p) => {
        if (p >= 100) { clearInterval(timer); return 100; }
        return p + 20;
      });
    }, 90);
  }

  function removeFile() {
    setFile(null);
    setPreview(null);
    setUploadPct(null);
    setQualityResult(null);
  }

  // ---------- Step 3: Quality ----------
  async function runQualityCheck() {
    setCheckingQuality(true);
    setError(null);
    try {
      const result = await checkImageQuality(file);
      setQualityResult(result);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Could not assess image quality. Please try again.');
    } finally {
      setCheckingQuality(false);
    }
  }

  // ---------- Step 4: AI screening ----------
  async function handleScreeningComplete() {
    try {
      if (!isOnline) queueRecord();
      const result = await runScreening({ patientId: selectedPatient.id, imageFile: file, eye });
      update({
        screeningId: result.id,
        patient: selectedPatient,
        screeningType,
        imageQuality: qualityResult,
        ...result,
      });
      navigate(`/screening/results/${result.id}`, {
        state: { screening: { ...result, patientName: selectedPatient.name, eye } },
      });
    } catch (err) {
      setError(err.message || 'AI screening failed. Please try again.');
      setStep(2);
    }
  }

  const screeningPromiseRef = useRef(null);
  function beginAIStep() {
    setStep(3);
    screeningPromiseRef.current = handleScreeningComplete();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-ink-900">New screening</h2>
            {isDemo && (
              <span className="rounded-full bg-retina-100 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-retina-600">
                DEMO MODE
              </span>
            )}
          </div>
          <p className="text-sm text-ink-500 mt-0.5">AI-assisted diabetic retinopathy screening workflow.</p>
        </div>
        {!isDemo && step === 0 && (
          <Button variant="secondary" size="sm" onClick={startDemo}>Try demo screening</Button>
        )}
      </div>

      <WizardSteps steps={STEPS} currentIndex={step} />

      {error && <ErrorMessage message={error} />}

      {step === 0 && (
        <Card className="p-6 space-y-6">
          <div className="relative">
            <Input
              id="patient"
              label="Patient"
              placeholder="Search by name or patient ID"
              value={selectedPatient ? selectedPatient.name : patientQuery}
              onChange={(e) => handlePatientSearch(e.target.value)}
              hint={!selectedPatient ? 'Type at least 2 letters to search the patient roster.' : undefined}
            />
            {selectedPatient && (
              <button onClick={() => { setSelectedPatient(null); setPatientQuery(''); }} className="absolute right-3 top-9 text-ink-300 hover:text-ink-700" aria-label="Clear selected patient">
                <X className="size-4" />
              </button>
            )}
            {!selectedPatient && patientResults.length > 0 && (
              <ul className="absolute z-10 mt-1 w-full rounded-xl border border-ink-900/10 bg-white shadow-lg overflow-hidden">
                {patientResults.map((p) => (
                  <li key={p.id}>
                    <button onClick={() => { setSelectedPatient(p); setPatientResults([]); }} className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-ink-900/5 flex items-center justify-between">
                      <span className="font-medium text-ink-900">{p.name}</span>
                      <span className="text-xs text-ink-500">{p.id} · {p.age}y · {p.gender}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink-800">Screening type</span>
            <div className="flex gap-2">
              {['Routine', 'Follow-up'].map((t) => (
                <button key={t} onClick={() => setScreeningType(t)}
                  className={`flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors
                    ${screeningType === t ? 'border-teal-500 bg-teal-100/60 text-teal-600' : 'border-ink-900/10 text-ink-700 hover:bg-ink-900/5'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink-800">Eye</span>
            <div className="flex gap-2">
              {['Right', 'Left'].map((e) => (
                <button key={e} onClick={() => setEye(e)}
                  className={`flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors
                    ${eye === e ? 'border-teal-500 bg-teal-100/60 text-teal-600' : 'border-ink-900/10 text-ink-700 hover:bg-ink-900/5'}`}>
                  {e} eye
                </button>
              ))}
            </div>
          </div>

          <Button className="w-full" size="lg" disabled={!selectedPatient} onClick={() => setStep(1)}>
            Continue to image upload
          </Button>
        </Card>
      )}

      {step === 1 && (
        <Card className="p-6 space-y-6">
          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink-800">Fundus image</span>
            {preview ? (
              <div className="space-y-3">
                <div className="relative w-fit">
                  <img src={preview} alt="Uploaded fundus preview" className="size-40 rounded-full object-cover border-4 border-ink-900/10" />
                  {uploadPct !== null && uploadPct < 100 ? (
                    <div className="absolute inset-0 rounded-full bg-ink-950/50 flex items-center justify-center text-white text-xs font-semibold">
                      {uploadPct}%
                    </div>
                  ) : (
                    <button onClick={removeFile} className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full bg-ink-900 text-white hover:bg-ink-800" aria-label="Remove image">
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
                {uploadPct !== null && uploadPct < 100 && (
                  <div className="h-1.5 w-40 rounded-full bg-ink-900/10 overflow-hidden">
                    <div className="h-full bg-teal-500 transition-all" style={{ width: `${uploadPct}%` }} />
                  </div>
                )}
                {uploadPct === 100 && (
                  <p className="text-xs text-ink-500">{file.name} · {(file.size / 1024).toFixed(0)} KB</p>
                )}
              </div>
            ) : (
              <UploadZone onFile={handleFile} fileInputRef={fileInputRef} />
            )}
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setStep(0)}>Back</Button>
            <Button className="flex-1" disabled={!file || uploadPct < 100} loading={checkingQuality} onClick={runQualityCheck}>
              Run quality check
            </Button>
          </div>
        </Card>
      )}

      {step === 2 && qualityResult && (
        <div className="space-y-4">
          <QualityCheck
            result={qualityResult}
            onRetake={() => { removeFile(); setStep(1); }}
            onContinue={beginAIStep}
          />
          <Button variant="ghost" size="sm" onClick={() => setStep(1)}>Back to image</Button>
        </div>
      )}

      {step === 3 && (
        <Card className="p-8">
          <AIProcessing onDone={() => {}} />
        </Card>
      )}
    </div>
  );
}

function UploadZone({ onFile, fileInputRef }) {
  const [dragOver, setDragOver] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); onFile(e.dataTransfer.files[0]); }}
      className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors
        ${dragOver ? 'border-teal-500 bg-teal-100/40' : 'border-ink-900/15 hover:border-ink-900/25'}`}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-ink-900/[0.06] text-ink-500">
        <ImagePlus className="size-5" />
      </div>
      <div>
        <p className="text-sm font-medium text-ink-900">Drag and drop, or choose an option below</p>
        <p className="text-xs text-ink-500 mt-0.5">JPG or PNG, up to 10 MB</p>
      </div>
      <div className="flex gap-2 mt-1">
        <Button variant="secondary" size="sm" icon={Upload} onClick={() => fileInputRef.current?.click()}>Upload file</Button>
        <Button variant="secondary" size="sm" icon={Camera} onClick={() => fileInputRef.current?.click()}>Use camera</Button>
      </div>
      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onFile(e.target.files[0])} />
    </div>
  );
}
